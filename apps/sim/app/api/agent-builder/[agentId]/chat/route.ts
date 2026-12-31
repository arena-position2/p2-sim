import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq, isNull } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { agentBuilderAccess } from '@/lib/agent-builder/access'
import {
  currentRequirements,
  storeRequirements,
} from '@/lib/agent-builder/application/requirements'
import { readStoredSpec, saveAgentSpec } from '@/lib/agent-builder/application/spec'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  buildPrdClarificationSystemPrompt,
  buildPrdRefinementSystemPrompt,
  extractReadyForPrd,
  extractUpdatedPrd,
} from '@/lib/agent-builder/prd-clarification-prompt'
import {
  checklistExamplesComplete,
  mergeAssessedRequirements,
  REQUIREMENT_LABELS,
  type RequirementsChecklist,
  readRequirements,
  recapRequirementExamples,
  requiredRequirementIds,
  requirementGaps,
} from '@/lib/agent-builder/requirements'
import { assessRequirements } from '@/lib/agent-builder/requirements-assessment'
import {
  buildSpecRefinementSystemPrompt,
  extractUpdatedSpec,
  restoreConfirmedExamples,
} from '@/lib/agent-builder/spec-extraction'
import { agentUsesSpecPath } from '@/lib/agent-builder/spec-path'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import {
  getAgentBuilderChatContract,
  postAgentBuilderChatContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
} from '@/lib/uploads/contexts/workspace/file-manager'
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

    const specFlow = await agentUsesSpecPath({
      spec: agent.spec,
      prdPath: agent.prdPath,
      workspaceId,
      userId: session.user.id,
    })
    const rows = agent.conversationId ? await getMessages(agent.conversationId) : []
    const messages = serializeMessages(rows)
    let requirements = readRequirements(agent.requirements)
    let requirementsError: string | null = null
    if (specFlow && requirements) {
      try {
        requirements = await currentRequirements({
          workspaceId,
          agentId,
          agentName: agent.agentName,
          goals: agent.goals,
          stored: agent.requirements,
          conversation: messages.map((message) => ({
            role: message.role,
            content: message.text,
          })),
        })
      } catch (error) {
        requirementsError =
          'Could not refresh the requirements checklist. The last saved checklist is shown.'
        logger.warn('Could not reassess agent requirements on clarify read', {
          agentId,
          error: getErrorMessage(error),
        })
      }
    }
    const readyFromChecklist = requirements
      ? requirementGaps(requirements, { acceptDefaults: false, goals: agent.goals }).length === 0
      : null

    if (!agent.conversationId) {
      return NextResponse.json({
        conversationId: null,
        currentStage: agent.currentStage ?? 'STAGE_1_COMPLETED',
        messages: [],
        readyForPrd: readyFromChecklist ?? false,
        requirements,
        requirementsError,
      })
    }

    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')

    return NextResponse.json({
      conversationId: agent.conversationId,
      currentStage: agent.currentStage ?? 'STAGE_1_COMPLETED',
      messages,
      readyForPrd: readyFromChecklist ?? Boolean(lastAssistant?.readyForPrd),
      requirements,
      requirementsError,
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
        .where(
          and(
            eq(agentBuilder.id, agentId),
            eq(agentBuilder.workspaceId, workspaceId),
            isNull(agentBuilder.deletedAt)
          )
        )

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

    const currentSpec = readStoredSpec(agentId, agent.spec)

    let currentPrdContent: string | null = null
    let prdFileRecord: Awaited<ReturnType<typeof getWorkspaceFileByName>> | null = null
    if (agent.prdPath && !currentSpec) {
      try {
        const segments = agent.prdPath.split('/').filter(Boolean)
        const fileName = segments.pop()
        if (fileName) {
          const folderId =
            segments.length > 0
              ? await findWorkspaceFileFolderIdByPath(workspaceId, segments)
              : null
          prdFileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
            folderId: folderId ?? null,
          })
          if (prdFileRecord) {
            const buffer = await fetchWorkspaceFileBuffer(prdFileRecord, {
              maxBytes: 2 * 1024 * 1024,
            })
            currentPrdContent = buffer.toString('utf-8')
          }
        }
      } catch (error) {
        logger.warn('Could not load existing PRD for chat refinement', {
          agentId,
          prdPath: agent.prdPath,
          error: getErrorMessage(error),
        })
      }
    }

    const isRefiningPrd = Boolean(currentPrdContent) || Boolean(currentSpec)
    const specFlow =
      !isRefiningPrd &&
      (await agentUsesSpecPath({
        spec: agent.spec,
        prdPath: agent.prdPath,
        workspaceId,
        userId,
      }))
    const storedRequirements = readRequirements(agent.requirements)
    const openItems = storedRequirements
      ? requirementGaps(storedRequirements, { acceptDefaults: false, goals: agent.goals })
      : requiredRequirementIds(null).map((id) => ({ id, label: REQUIREMENT_LABELS[id] }))
    const systemPrompt = currentSpec
      ? buildSpecRefinementSystemPrompt({
          agentName: agent.agentName,
          goals: agent.goals,
          spec: currentSpec,
        })
      : currentPrdContent
        ? buildPrdRefinementSystemPrompt({
            agentName: agent.agentName,
            goals: agent.goals,
            currentPrd: currentPrdContent,
          })
        : buildPrdClarificationSystemPrompt({
            agentName: agent.agentName,
            goals: agent.goals,
            specFlow,
            openItems,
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
          let requirements: RequirementsChecklist | undefined
          let examplesRecap: string | undefined
          let updatedPrd: { prdPath: string; fileName: string; content: string } | undefined

          if (currentSpec) {
            const extracted = extractUpdatedSpec(accumulated)
            cleanText = extracted.cleanText
            if (extracted.issues) {
              logger.warn('Refined agent spec failed validation', {
                agentId,
                issueCount: extracted.issues.length,
              })
              cleanText = `${cleanText}\n\nI could not apply that change because the updated spec was invalid, so nothing was saved. Try rephrasing the change.`
            } else if (extracted.spec) {
              try {
                const saved = await saveAgentSpec({
                  workspaceId,
                  agentId,
                  userId,
                  spec: restoreConfirmedExamples(extracted.spec, currentSpec),
                  expectedRevision: agent.specRevision,
                  source: 'edit',
                })
                updatedPrd = {
                  prdPath: saved.prdPath,
                  fileName: saved.fileName,
                  content: saved.prdMarkdown,
                }
              } catch (error) {
                if (!(error instanceof OrchestrationError) || error.code !== 'conflict') throw error
                cleanText = `${cleanText}\n\nThe spec was edited while I was working on this, so nothing was saved. Ask again to apply the change to the latest spec.`
              }
            }
          } else if (isRefiningPrd) {
            const extracted = extractUpdatedPrd(accumulated)
            cleanText = extracted.cleanText
            if (extracted.updatedPrdContent && prdFileRecord && agent.prdPath) {
              await updateWorkspaceFileContent(
                workspaceId,
                prdFileRecord.id,
                userId,
                Buffer.from(extracted.updatedPrdContent, 'utf-8'),
                'text/markdown',
                {
                  version: { source: 'api', authorUserId: userId },
                }
              )
              await db
                .update(agentBuilder)
                .set({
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
              updatedPrd = {
                prdPath: agent.prdPath,
                fileName: prdFileRecord.name,
                content: extracted.updatedPrdContent,
              }
            }
          } else if (specFlow) {
            cleanText = extractReadyForPrd(accumulated).cleanText
            try {
              const [latest] = await db
                .select({ requirements: agentBuilder.requirements })
                .from(agentBuilder)
                .where(
                  and(
                    eq(agentBuilder.id, agentId),
                    eq(agentBuilder.workspaceId, workspaceId),
                    isNull(agentBuilder.deletedAt)
                  )
                )
                .limit(1)
              const previous = readRequirements(latest?.requirements) ?? storedRequirements
              const previouslyComplete = previous
                ? checklistExamplesComplete(previous, agent.goals)
                : false
              requirements = mergeAssessedRequirements(
                previous,
                await assessRequirements({
                  agentName: agent.agentName,
                  goals: agent.goals,
                  conversation: [
                    ...llmMessages.slice(1),
                    { role: 'assistant', content: cleanText },
                  ],
                }),
                agent.goals
              )
              await storeRequirements({ workspaceId, agentId }, requirements)
              readyForPrd =
                requirementGaps(requirements, { acceptDefaults: false, goals: agent.goals })
                  .length === 0
              if (
                !previouslyComplete &&
                requirements.examples &&
                checklistExamplesComplete(requirements, agent.goals)
              ) {
                examplesRecap = recapRequirementExamples(requirements.examples)
              }
            } catch (error) {
              logger.warn('Could not assess agent requirements after a clarify turn', {
                agentId,
                error: getErrorMessage(error),
              })
              readyForPrd = false
            }
          } else {
            const extracted = extractReadyForPrd(accumulated)
            cleanText = extracted.cleanText
            readyForPrd = extracted.readyForPrd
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
          if (examplesRecap) {
            await appendMessage({
              conversationId: activeConversationId,
              role: 'assistant',
              content: { text: examplesRecap },
            })
          }
          completed = true

          send({
            type: 'done',
            conversationId: activeConversationId,
            currentStage: activeStage,
            text: cleanText,
            thinking: cleanThinking,
            readyForPrd,
            ...(requirements ? { requirements } : {}),
            ...(examplesRecap ? { recap: examplesRecap } : {}),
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
            const { cleanText } = extractReadyForPrd(accumulated)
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
