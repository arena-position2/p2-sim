import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { compileAgentSpec, extractJsonObject } from '@/lib/agent-builder/agent-spec'
import {
  clarifyConversationReady,
  extractClarifyState,
  mergeClarifyState,
} from '@/lib/agent-builder/clarify-state'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  buildPrdClarificationSystemPrompt,
  buildPrdRefinementSystemPrompt,
  extractReadyForPrd,
  extractUpdatedPrd,
} from '@/lib/agent-builder/prd-clarification-prompt'
import {
  loadAgentSpec,
  loadClarifyJson,
  saveAgentSpec,
  saveClarifyJson,
} from '@/lib/agent-builder/spec-store'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import {
  getAgentBuilderChatContract,
  postAgentBuilderChatContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'
import {
  appendMessage,
  createConversation,
  getMessages,
} from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderChatAPI')

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

function serializeMessages(rows: Awaited<ReturnType<typeof getMessages>>) {
  return rows
    .filter((row) => row.role === 'user' || row.role === 'assistant')
    .map((row) => {
      const content = row.content as LocalCopilotMessageContent
      return {
        id: row.id,
        role: row.role as 'user' | 'assistant',
        text: content.text ?? '',
        thinking: content.thinking,
        questions: content.questions,
        readyForPrd: content.readyForPrd,
        createdAt: row.createdAt.toISOString(),
      }
    })
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderChatContract, request, context)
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

    if (!agent.conversationId) {
      return NextResponse.json({
        conversationId: null,
        currentStage: agent.currentStage ?? 'STAGE_1_COMPLETED',
        messages: [],
        readyForPrd: false,
      })
    }

    const rows = await getMessages(agent.conversationId)
    const messages = serializeMessages(rows)
    const clarify = await loadClarifyJson(workspaceId, agentId, agent.agentName)
    const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant')

    return NextResponse.json({
      conversationId: agent.conversationId,
      currentStage: agent.currentStage ?? 'STAGE_1_COMPLETED',
      messages,
      readyForPrd: clarifyConversationReady(clarify, lastAssistant?.text ?? ''),
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(postAgentBuilderChatContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, message } = parsed.data.body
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

    const { config, provider } = getAgentBuilderProvider()

    let conversationId = agent.conversationId
    let currentStage = agent.currentStage ?? 'STAGE_1_COMPLETED'

    if (!conversationId) {
      conversationId = await createConversation({
        userId,
        workspaceId,
        title: `Agent Builder: ${agent.agentName}`,
        model: config.model,
        provider: config.provider,
      })
      currentStage = 'CONVERSATION_STARTED'

      await db
        .update(agentBuilder)
        .set({
          conversationId,
          currentStage,
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

      logger.info('Started agent builder conversation', {
        agentId,
        conversationId,
        workspaceId,
        userId,
      })
    }

    const userText =
      message && message.length > 0
        ? message
        : `I want to build an agent named "${agent.agentName}". Goal: ${agent.goals}`

    await appendMessage({
      conversationId,
      role: 'user',
      content: { text: userText },
    })

    const historyRows = await getMessages(conversationId)

    let currentPrdContent: string | null = null
    if (agent.prdPath) {
      try {
        const loaded = await loadAgentSpec({
          workspaceId,
          prdPath: agent.prdPath,
          agentName: agent.agentName,
          agentId,
        })
        currentPrdContent = loaded?.markdown ?? null
      } catch (error) {
        logger.warn('Could not load existing PRD for chat refinement', {
          agentId,
          prdPath: agent.prdPath,
          error: getErrorMessage(error),
        })
      }
    }

    const isRefiningPrd = Boolean(currentPrdContent)
    const systemPrompt = currentPrdContent
      ? buildPrdRefinementSystemPrompt({
          agentName: agent.agentName,
          goals: agent.goals,
          currentPrd: currentPrdContent,
        })
      : buildPrdClarificationSystemPrompt({
          agentName: agent.agentName,
          goals: agent.goals,
        })

    const llmMessages: ChatMessage[] = [
      {
        role: 'system',
        content: systemPrompt,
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
    ]

    const activeConversationId = conversationId
    const activeStage = currentStage
    let streamClosed = false

    // The model call is intentionally not tied to `request.signal`. If the browser
    // navigates away or refreshes mid-reply, generation still finishes and the reply
    // is saved, so the conversation is complete the next time the agent is opened.
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        let accumulated = ''
        let accumulatedThinking = ''
        let completed = false

        const send = (payload: Record<string, unknown>) => {
          if (streamClosed) return
          try {
            controller.enqueue(encoder.encode(formatSSE(payload)))
          } catch {
            streamClosed = true
          }
        }

        try {
          send({
            type: 'meta',
            conversationId: activeConversationId,
            currentStage: activeStage,
            userMessage: userText,
          })

          for await (const chunk of provider.chatCompletionStream({
            model: config.model,
            messages: llmMessages,
            temperature: 0.4,
            maxTokens: isRefiningPrd ? 8192 : 4096,
            thinkingLevel: 'high',
          })) {
            if (chunk.type === 'thinking' && chunk.content) {
              accumulatedThinking += chunk.content
              send({ type: 'thinking', content: chunk.content })
            } else if (chunk.type === 'text' && chunk.content) {
              accumulated += chunk.content
              send({ type: 'text', content: chunk.content })
            }
          }

          let cleanText: string
          let readyForPrd = isRefiningPrd
          let updatedPrd: { prdPath: string; fileName: string; content: string } | undefined

          if (isRefiningPrd) {
            const extracted = extractUpdatedPrd(accumulated)
            cleanText = extracted.cleanText
            if (extracted.updatedPrdContent) {
              const compiled = compileAgentSpec(extractJsonObject(extracted.updatedPrdContent))
              if (!compiled.ok) {
                throw new Error(compiled.errors.join(' ') || 'Updated spec did not compile.')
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
              updatedPrd = {
                prdPath: saved.prdPath,
                fileName: saved.prdPath.split('/').pop() ?? saved.prdPath,
                content: saved.markdown,
              }
            }
          } else {
            const extractedState = extractClarifyState(accumulated)
            const extracted = extractReadyForPrd(extractedState.cleanText)
            cleanText = extracted.cleanText
            const previous = await loadClarifyJson(workspaceId, agentId, agent.agentName)
            const merged = mergeClarifyState(previous, extractedState.state)
            if (extractedState.state) {
              await saveClarifyJson({
                workspaceId,
                userId,
                agentId,
                value: merged,
              })
            }
            readyForPrd = clarifyConversationReady(merged, cleanText)
          }

          const cleanThinking = accumulatedThinking.trim() || undefined
          await appendMessage({
            conversationId: activeConversationId,
            role: 'assistant',
            content: {
              text: cleanText,
              ...(cleanThinking ? { thinking: cleanThinking } : {}),
              readyForPrd,
            },
          })
          completed = true

          send({
            type: 'done',
            conversationId: activeConversationId,
            currentStage: activeStage,
            text: cleanText,
            thinking: cleanThinking,
            readyForPrd,
            ...(updatedPrd ? { updatedPrd } : {}),
          })
        } catch (error) {
          logger.error('Agent builder chat stream error', { error: getErrorMessage(error) })
          send({
            type: 'error',
            message: getErrorMessage(error, 'Failed to stream response'),
          })
        } finally {
          if (!completed && accumulated.trim().length > 0) {
            const { cleanText } = extractReadyForPrd(extractClarifyState(accumulated).cleanText)
            const cleanThinking = accumulatedThinking.trim() || undefined
            await appendMessage({
              conversationId: activeConversationId,
              role: 'assistant',
              content: {
                text: cleanText,
                ...(cleanThinking ? { thinking: cleanThinking } : {}),
                readyForPrd: false,
              },
            }).catch((error: unknown) => {
              logger.error('Failed to persist partial agent builder reply', {
                error: getErrorMessage(error),
              })
            })
          }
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
)
