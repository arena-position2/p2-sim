import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { compileAgentSpec, extractJsonObject } from '@/lib/agent-builder/agent-spec'
import { clarifyStateReady, specFromClarifyState } from '@/lib/agent-builder/clarify-state'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { buildPrdGenerationSystemPrompt } from '@/lib/agent-builder/prd-clarification-prompt'
import {
  confirmAgentSpec,
  loadAgentSpec,
  loadClarifyJson,
  saveAgentSpec,
} from '@/lib/agent-builder/spec-store'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import {
  generateAgentBuilderPrdContract,
  getAgentBuilderPrdContract,
  updateAgentBuilderPrdContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'
import { getMessages } from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderPrdAPI')

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

async function compileSpecFromModel(raw: string) {
  return compileAgentSpec(extractJsonObject(raw))
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderPrdContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (!agent.prdPath) {
      return NextResponse.json({
        prdPath: null,
        fileName: null,
        content: null,
        confirmed: false,
        fingerprint: null,
      })
    }

    const loaded = await loadAgentSpec({
      workspaceId,
      prdPath: agent.prdPath,
      agentName: agent.agentName,
      agentId,
    })
    if (!loaded) {
      await db
        .update(agentBuilder)
        .set({ staleFromStep: 'prd' })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      return NextResponse.json(
        { error: 'Regenerate the PRD so a compiled spec exists.' },
        { status: 409 }
      )
    }

    return NextResponse.json({
      prdPath: loaded.prdPath,
      fileName: loaded.prdPath.split('/').pop() ?? null,
      content: loaded.markdown,
      confirmed: loaded.stored.confirmed,
      fingerprint: loaded.stored.fingerprint,
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(generateAgentBuilderPrdContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, regenerate = false } = parsed.data.body
    const userId = session.user.id

    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const wantsStream = request.headers.get('accept')?.includes('text/event-stream') ?? false

    if (agent.prdPath && !regenerate) {
      const existing = await loadAgentSpec({
        workspaceId,
        prdPath: agent.prdPath,
        agentName: agent.agentName,
        agentId,
      })
      if (existing) {
        const existingPayload = {
          prdPath: existing.prdPath,
          fileId: existing.specPath,
          fileName: existing.prdPath.split('/').pop() ?? `${existing.prdPath}`,
          content: existing.markdown,
          status: agent.status ?? 'PRD_GENERATED',
          currentStage: agent.currentStage ?? 'PRD_GENERATED',
          confirmed: existing.stored.confirmed,
          fingerprint: existing.stored.fingerprint,
        }
        if (wantsStream) {
          const encoder = new TextEncoder()
          const doneStream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(formatSSE({ type: 'done', ...existingPayload })))
              controller.close()
            },
          })
          return new Response(doneStream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache, no-transform',
              Connection: 'keep-alive',
            },
          })
        }
        return NextResponse.json(existingPayload)
      }
    }

    const clarify = await loadClarifyJson(workspaceId, agentId, agent.agentName)
    if (!clarifyStateReady(clarify)) {
      return NextResponse.json(
        { error: 'Finish clarifying the outcome, use cases, inputs, outputs, and style first.' },
        { status: 409 }
      )
    }
    const fromClarify = specFromClarifyState(clarify)
    const historyRows = agent.conversationId ? await getMessages(agent.conversationId) : []
    const { config, provider } = getAgentBuilderProvider()

    const generateRawSpec = async (): Promise<string> => {
      const llmMessages: ChatMessage[] = [
        {
          role: 'system',
          content: buildPrdGenerationSystemPrompt({
            agentName: agent.agentName,
            goals: agent.goals,
          }),
        },
        ...historyRows
          .filter((row) => row.role === 'user' || row.role === 'assistant')
          .map((row) => {
            const content = row.content as LocalCopilotMessageContent
            return {
              role: row.role as 'user' | 'assistant',
              content: content.text ?? '',
            }
          }),
        {
          role: 'user',
          content: `Generate the complete Agent spec JSON for "${agent.agentName}" based on our conversation above.`,
        },
      ]
      let accumulated = ''
      for await (const chunk of provider.chatCompletionStream({
        model: config.model,
        messages: llmMessages,
        temperature: 0.2,
        maxTokens: 8192,
        thinkingLevel: 'medium',
      })) {
        if (chunk.type === 'text' && chunk.content) accumulated += chunk.content
      }
      return accumulated
    }

    const saveCompiled = async (raw: string) => {
      let compiled = await compileSpecFromModel(raw)
      if (!compiled.ok) {
        const retry = await generateRawSpec()
        compiled = await compileSpecFromModel(retry)
      }
      if (!compiled.ok) {
        throw new Error(compiled.errors.join(' '))
      }
      const saved = await saveAgentSpec({
        workspaceId,
        userId,
        agentName: agent.agentName,
        agentId,
        spec: compiled.spec,
        confirmed: false,
        existingPrdPath: agent.prdPath,
      })
      const downstream = hasBuiltArtifact(agent)
      await db
        .update(agentBuilder)
        .set({
          prdPath: saved.prdPath,
          status: 'PRD_GENERATED',
          currentStage: 'PRD_GENERATED',
          requiredTools: compiled.spec.tools,
          ...(downstream ? { staleFromStep: 'tools' as const } : { staleFromStep: null }),
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

      logger.info('Generated and stored Agent spec', {
        agentId,
        workspaceId,
        userId,
        prdPath: saved.prdPath,
      })

      return {
        prdPath: saved.prdPath,
        fileId: saved.specPath,
        fileName: saved.prdPath.split('/').pop() ?? saved.prdPath,
        content: saved.markdown,
        status: 'PRD_GENERATED',
        currentStage: 'PRD_GENERATED',
        confirmed: false,
        fingerprint: saved.stored.fingerprint,
      }
    }

    const runGenerate = async () => {
      if (fromClarify) {
        return saveCompiled(JSON.stringify(fromClarify))
      }
      return saveCompiled(await generateRawSpec())
    }

    if (wantsStream) {
      let streamClosed = false
      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder()
          const send = (payload: Record<string, unknown>) => {
            if (streamClosed) return
            try {
              controller.enqueue(encoder.encode(formatSSE(payload)))
            } catch {
              streamClosed = true
            }
          }
          try {
            send({ type: 'thinking', content: 'Compiling the Agent spec.' })
            const result = await runGenerate()
            send({ type: 'done', ...result })
          } catch (error) {
            logger.error('Failed to stream Agent PRD', {
              agentId,
              workspaceId,
              error: getErrorMessage(error),
            })
            send({
              type: 'error',
              message: getErrorMessage(error, 'Failed to generate PRD'),
            })
          } finally {
            if (!streamClosed) {
              try {
                controller.close()
              } catch {
                streamClosed = true
              }
            }
          }
        },
        cancel() {
          streamClosed = true
        },
      })
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      })
    }

    try {
      return NextResponse.json(await runGenerate())
    } catch (error) {
      logger.error('Failed to generate Agent PRD', {
        agentId,
        workspaceId,
        error: getErrorMessage(error),
      })
      return NextResponse.json(
        { error: getErrorMessage(error, 'Failed to generate PRD') },
        { status: 500 }
      )
    }
  }
)

export const PATCH = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(updateAgentBuilderPrdContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, content, confirm } = parsed.data.body
    const userId = session.user.id

    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    try {
      if (confirm === true) {
        const confirmed = await confirmAgentSpec({
          workspaceId,
          userId,
          agentName: agent.agentName,
          agentId,
          prdPath: agent.prdPath ?? null,
        })
        return NextResponse.json({
          prdPath: confirmed.prdPath,
          fileName: confirmed.prdPath.split('/').pop() ?? confirmed.prdPath,
          content: confirmed.markdown,
          confirmed: true,
          fingerprint: confirmed.stored.fingerprint,
        })
      }

      if (!content) {
        return NextResponse.json({ error: 'PRD content cannot be empty' }, { status: 400 })
      }

      const compiled = compileAgentSpec(extractJsonObject(content))
      if (!compiled.ok) {
        return NextResponse.json(
          { error: compiled.errors.join(' ') || 'PRD edits must compile as a spec.' },
          { status: 400 }
        )
      }

      const saved = await saveAgentSpec({
        workspaceId,
        userId,
        agentName: agent.agentName,
        agentId,
        spec: compiled.spec,
        confirmed: false,
        existingPrdPath: agent.prdPath,
      })

      await db
        .update(agentBuilder)
        .set({
          prdPath: saved.prdPath,
          requiredTools: compiled.spec.tools,
          ...(hasBuiltArtifact(agent)
            ? { staleFromStep: 'tools' as const }
            : { staleFromStep: null }),
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

      return NextResponse.json({
        prdPath: saved.prdPath,
        fileName: saved.prdPath.split('/').pop() ?? saved.prdPath,
        content: saved.markdown,
        confirmed: false,
        fingerprint: saved.stored.fingerprint,
      })
    } catch (error) {
      return NextResponse.json(
        { error: getErrorMessage(error, 'Failed to update PRD') },
        { status: 400 }
      )
    }
  }
)
