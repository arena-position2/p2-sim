import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { agentBuilderAccess } from '@/lib/agent-builder/access'
import { currentRequirements } from '@/lib/agent-builder/application/requirements'
import { saveAgentSpec } from '@/lib/agent-builder/application/spec'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { buildPrdGenerationSystemPrompt } from '@/lib/agent-builder/prd-clarification-prompt'
import { toAgentSlug, writeAgentPrdFile } from '@/lib/agent-builder/prd-file'
import { type RequirementsChecklist, requirementGaps } from '@/lib/agent-builder/requirements'
import { extractAgentSpec } from '@/lib/agent-builder/spec-extraction'
import { agentUsesSpecPath } from '@/lib/agent-builder/spec-path'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import {
  generateAgentBuilderPrdContract,
  getAgentBuilderPrdContract,
  updateAgentBuilderPrdContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { getMessages } from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderPrdAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

function stripOuterMarkdownFence(raw: string): string {
  const trimmed = raw.trim()
  const match = /^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i.exec(trimmed)
  return match ? match[1].trim() : trimmed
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

    if (!(await agentBuilderAccess(session.user.id, workspaceId, 'read'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const prdPath = agent.prdPath ?? null
    if (!prdPath) {
      return NextResponse.json({
        prdPath: null,
        fileName: null,
        content: null,
      })
    }

    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop() ?? null
    if (!fileName) {
      return NextResponse.json({ prdPath, fileName: null, content: null })
    }

    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })

    if (!fileRecord) {
      return NextResponse.json({ prdPath, fileName, content: null })
    }

    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })

    return NextResponse.json({
      prdPath,
      fileName: fileRecord.name,
      content: buffer.toString('utf-8'),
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
    const { workspaceId, regenerate = false, acceptDefaults = false } = parsed.data.body
    const userId = session.user.id

    if (!(await agentBuilderAccess(userId, workspaceId, 'write'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const wantsStream = request.headers.get('accept')?.includes('text/event-stream') ?? false

    if (agent.prdPath && !regenerate) {
      const existingSegments = agent.prdPath.split('/').filter(Boolean)
      const existingFileName = existingSegments.pop() ?? null
      if (existingFileName) {
        const existingFolderId =
          existingSegments.length > 0
            ? await findWorkspaceFileFolderIdByPath(workspaceId, existingSegments)
            : null
        const existingFile = await getWorkspaceFileByName(workspaceId, existingFileName, {
          folderId: existingFolderId ?? null,
        })
        if (existingFile) {
          const existingBuffer = await fetchWorkspaceFileBuffer(existingFile, {
            maxBytes: MAX_PRD_BYTES,
          })
          const existingPayload = {
            prdPath: agent.prdPath,
            fileId: existingFile.id,
            fileName: existingFile.name,
            content: existingBuffer.toString('utf-8'),
            status: agent.status ?? 'PRD_GENERATED',
            currentStage: agent.currentStage ?? 'PRD_GENERATED',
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
    }

    const historyRows = agent.conversationId ? await getMessages(agent.conversationId) : []
    const conversation: ChatMessage[] = historyRows
      .filter((row) => row.role === 'user' || row.role === 'assistant')
      .map((row) => {
        const content = row.content as LocalCopilotMessageContent
        return {
          role: row.role as 'user' | 'assistant',
          content: content.text ?? '',
        }
      })
    const nextStatus = 'PRD_GENERATED'
    const nextStage = 'PRD_GENERATED'

    if (
      await agentUsesSpecPath({
        spec: agent.spec,
        prdPath: agent.prdPath,
        workspaceId,
        userId,
      })
    ) {
      let requirements: RequirementsChecklist
      try {
        requirements = await currentRequirements({
          workspaceId,
          agentId,
          agentName: agent.agentName,
          goals: agent.goals,
          stored: agent.requirements,
          conversation,
        })
      } catch (error) {
        logger.error('Failed to assess agent requirements', {
          agentId,
          workspaceId,
          error: getErrorMessage(error),
        })
        return NextResponse.json(
          { error: getErrorMessage(error, 'Could not check the requirements. Try again.') },
          { status: 500 }
        )
      }
      const missing = requirementGaps(requirements, { acceptDefaults, goals: agent.goals })
      if (missing.length > 0) {
        return NextResponse.json(
          { error: 'Some decisions are still open. Answer them in the chat first.', missing },
          { status: 409 }
        )
      }

      const generateFromSpec = async () => {
        const spec = await extractAgentSpec({
          agentName: agent.agentName,
          goals: agent.goals,
          conversation,
          requirements,
        })
        const saved = await saveAgentSpec({
          workspaceId,
          agentId,
          userId,
          spec,
          expectedRevision: null,
          source: 'generate',
        })
        await db
          .update(agentBuilder)
          .set({ status: nextStatus, currentStage: nextStage })
          .where(
            and(
              eq(agentBuilder.id, agentId),
              eq(agentBuilder.workspaceId, workspaceId),
              isNull(agentBuilder.deletedAt)
            )
          )
        return {
          prdPath: saved.prdPath,
          fileId: saved.fileId,
          fileName: saved.fileName,
          content: saved.prdMarkdown,
          status: nextStatus,
          currentStage: nextStage,
        }
      }

      if (!wantsStream) {
        try {
          return NextResponse.json(await generateFromSpec())
        } catch (error) {
          logger.error('Failed to generate agent spec', {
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

      const encoder = new TextEncoder()
      const specStream = new ReadableStream({
        async start(controller) {
          let payload: Record<string, unknown>
          try {
            payload = { type: 'done', ...(await generateFromSpec()) }
          } catch (error) {
            logger.error('Failed to generate agent spec', {
              agentId,
              workspaceId,
              error: getErrorMessage(error),
            })
            payload = { type: 'error', message: getErrorMessage(error, 'Failed to generate PRD') }
          }
          try {
            controller.enqueue(encoder.encode(formatSSE(payload)))
            controller.close()
          } catch {}
        },
      })
      return new Response(specStream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      })
    }

    const llmMessages: ChatMessage[] = [
      {
        role: 'system',
        content: buildPrdGenerationSystemPrompt({
          agentName: agent.agentName,
          goals: agent.goals,
        }),
      },
      ...conversation,
      {
        role: 'user',
        content: `Generate the complete Agent PRD in Markdown for "${agent.agentName}" based on our conversation above.`,
      },
    ]

    const { config, provider } = getAgentBuilderProvider()

    const savePrdAndReturnPayload = async (rawMarkdown: string) => {
      const prdMarkdown = stripOuterMarkdownFence(rawMarkdown)
      if (!prdMarkdown) {
        throw new Error('Model returned an empty PRD')
      }

      const downstream = hasBuiltArtifact(agent)
      const { prdPath, fileId, fileName } = await writeAgentPrdFile({
        workspaceId,
        userId,
        agentName: agent.agentName,
        prdPath: regenerate ? agent.prdPath : null,
        markdown: prdMarkdown,
      })

      await db
        .update(agentBuilder)
        .set({
          prdPath,
          status: nextStatus,
          currentStage: nextStage,
          ...(downstream
            ? { requiredTools: null, staleFromStep: 'tools' as const }
            : { staleFromStep: null }),
        })
        .where(
          and(
            eq(agentBuilder.id, agentId),
            eq(agentBuilder.workspaceId, workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )

      logger.info('Generated and stored Agent PRD', {
        agentId,
        workspaceId,
        userId,
        prdPath,
        fileId,
      })

      return {
        prdPath,
        fileId,
        fileName,
        content: prdMarkdown,
        status: nextStatus,
        currentStage: nextStage,
      }
    }

    if (wantsStream) {
      let streamClosed = false
      const stream = new ReadableStream({
        async start(controller) {
          const encoder = new TextEncoder()
          let accumulated = ''

          const send = (payload: Record<string, unknown>) => {
            if (streamClosed) return
            try {
              controller.enqueue(encoder.encode(formatSSE(payload)))
            } catch {
              streamClosed = true
            }
          }

          try {
            for await (const chunk of provider.chatCompletionStream({
              model: config.model,
              messages: llmMessages,
              temperature: 0.3,
              maxTokens: 8192,
              thinkingLevel: 'medium',
            })) {
              if (chunk.type === 'thinking' && chunk.content) {
                send({ type: 'thinking', content: chunk.content })
              } else if (chunk.type === 'text' && chunk.content) {
                accumulated += chunk.content
                send({ type: 'text', content: chunk.content })
              }
            }

            const result = await savePrdAndReturnPayload(accumulated)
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

    let accumulated = ''
    try {
      for await (const chunk of provider.chatCompletionStream({
        model: config.model,
        messages: llmMessages,
        temperature: 0.3,
        maxTokens: 8192,
        thinkingLevel: 'medium',
      })) {
        if (chunk.type === 'text' && chunk.content) {
          accumulated += chunk.content
        }
      }
      const result = await savePrdAndReturnPayload(accumulated)
      return NextResponse.json(result)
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
    const { workspaceId, content } = parsed.data.body
    const userId = session.user.id

    if (!(await agentBuilderAccess(userId, workspaceId, 'write'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (agent.spec) {
      return NextResponse.json(
        { error: 'This PRD is rendered from the agent spec. Edit the spec instead.' },
        { status: 409 }
      )
    }

    const agentSlug = toAgentSlug(agent.agentName)
    let prdPath = agent.prdPath ?? null
    let fileName: string

    if (prdPath) {
      const segments = prdPath.split('/').filter(Boolean)
      const targetName = segments.pop() ?? `${agentSlug}-prd.md`
      const folderId =
        segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
      const existingFile = await getWorkspaceFileByName(workspaceId, targetName, {
        folderId: folderId ?? null,
      })

      if (existingFile) {
        await updateWorkspaceFileContent(
          workspaceId,
          existingFile.id,
          userId,
          Buffer.from(content, 'utf-8'),
          'text/markdown',
          {
            version: { source: 'api', authorUserId: userId },
          }
        )
        fileName = existingFile.name
      } else {
        const folderSegments = segments.length > 0 ? segments : ['agent-builder', agentSlug]
        const { folderId: ensuredFolderId } = await ensureWorkspaceFileFolderPath({
          workspaceId,
          userId,
          pathSegments: folderSegments,
        })
        const uploaded = await uploadWorkspaceFile(
          workspaceId,
          userId,
          Buffer.from(content, 'utf-8'),
          targetName,
          'text/markdown',
          { folderId: ensuredFolderId, notifyWorkspaceChange: true }
        )
        prdPath = `${folderSegments.join('/')}/${uploaded.name}`
        fileName = uploaded.name
      }
    } else {
      const folderSegments = ['agent-builder', agentSlug]
      const targetName = `${agentSlug}-prd.md`
      const { folderId: ensuredFolderId } = await ensureWorkspaceFileFolderPath({
        workspaceId,
        userId,
        pathSegments: folderSegments,
      })
      const uploaded = await uploadWorkspaceFile(
        workspaceId,
        userId,
        Buffer.from(content, 'utf-8'),
        targetName,
        'text/markdown',
        { folderId: ensuredFolderId, notifyWorkspaceChange: true }
      )
      prdPath = `${folderSegments.join('/')}/${uploaded.name}`
      fileName = uploaded.name
    }

    // Clear cached required_tools so Step 3 re-extracts tools from the updated PRD
    await db
      .update(agentBuilder)
      .set({
        prdPath,
        requiredTools: null,
        ...(hasBuiltArtifact(agent)
          ? { staleFromStep: 'tools' as const }
          : { staleFromStep: null }),
      })
      .where(
        and(
          eq(agentBuilder.id, agentId),
          eq(agentBuilder.workspaceId, workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )

    logger.info('Updated Agent PRD content', { agentId, workspaceId, userId, prdPath })

    return NextResponse.json({
      prdPath,
      fileName,
      content,
    })
  }
)
