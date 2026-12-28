import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { type NextRequest, NextResponse } from 'next/server'
import { responseExamplesMarkdown } from '@/lib/agent-builder/ui-codegen/examples'
import {
  DEFAULT_GEMINI_UI_MODEL,
  resolveUiAgentModel,
  resolveUiAgentProvider,
} from '@/lib/agent-builder/ui-codegen/provider'
import { generateUiCode } from '@/lib/agent-builder/ui-codegen/run'
import { findAgentUi, saveAgentCodeUi } from '@/lib/agent-builder/ui-codegen/store'
import { buildUiTask } from '@/lib/agent-builder/ui-codegen/task'
import { endpointsFromText } from '@/lib/agent-builder/workflow-apis'
import { generateAgentBuilderUiCodeContract } from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import {
  describeEndpoint,
  parseWorkflowCurls,
  redactSecrets,
  replaceSimEmailInText,
  splitCurlText,
  textHasWorkflowApi,
} from '@/lib/app-builder/curl'
import { DEFAULT_MODEL } from '@/lib/app-builder/defaults'
import { getSession } from '@/lib/auth'
import { getRotatingApiKey } from '@/lib/core/config/api-keys'
import { env } from '@/lib/core/config/env'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderUiCodeAPI')

export const maxDuration = 900

/**
 * Builds the agent's UI with Gemini CLI or Claude Code and saves the bundle as a `code` UI.
 * Prefers the selected CLI in an E2B sandbox. If neither CLI can run there, Claude Code runs on this
 * instance. Endpoints reach the agent only as descriptors, and the PRD text is redacted, so no workflow
 * API key enters the sandbox. The sandbox is killed when the client disconnects.
 */
export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const userId = session.user.id

    const parsed = await parseRequest(generateAgentBuilderUiCodeContract, request, context)
    if (!parsed.success) return parsed.response

    const { agentId } = parsed.data.params
    const {
      workspaceId,
      prompt,
      prdText: prdSource,
      instructions,
      provider: requestedProvider,
    } = parsed.data.body
    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const agent = await findAgentUi(agentId, workspaceId)
    if (!agent) return NextResponse.json({ error: 'Agent not found' }, { status: 404 })

    let anthropicApiKey = ''
    try {
      anthropicApiKey = getRotatingApiKey('anthropic')
    } catch {}
    let geminiApiKey = ''
    try {
      geminiApiKey = getRotatingApiKey('gemini')
    } catch {}
    const e2bApiKey = env.E2B_API_KEY ?? ''
    if (!geminiApiKey && !anthropicApiKey) {
      return NextResponse.json(
        {
          error:
            'No Gemini or Anthropic API key is configured (set GEMINI_API_KEY_1.._3 or ANTHROPIC_API_KEY_1.._3).',
        },
        { status: 400 }
      )
    }
    if (!e2bApiKey && !anthropicApiKey) {
      return NextResponse.json(
        {
          error:
            'E2B_API_KEY is not set, and the local Claude fallback needs an Anthropic API key.',
        },
        { status: 400 }
      )
    }
    const provider = resolveUiAgentProvider(requestedProvider, env.UI_AGENT_PROVIDER)
    const claudeModel = env.UI_AGENT_MODEL?.trim() || DEFAULT_MODEL
    const geminiModel = env.UI_AGENT_GEMINI_MODEL?.trim() || DEFAULT_GEMINI_UI_MODEL

    const actorEmail = session.user.email?.trim() ?? ''
    if (textHasWorkflowApi(prdSource) && !actorEmail) {
      return NextResponse.json(
        { error: 'A signed-in email is required to call a workflow API.' },
        { status: 400 }
      )
    }
    const prdText = replaceSimEmailInText(prdSource, actorEmail)
    const { curls } = splitCurlText(prdText)
    const endpointsResult = curls ? parseWorkflowCurls(curls) : { ok: true as const, endpoints: [] }
    if (!endpointsResult.ok) {
      return NextResponse.json({ error: endpointsResult.error }, { status: 400 })
    }
    const previousFiles =
      instructions && agent.uiResult?.kind === 'code' ? agent.uiResult.files : undefined
    const task = buildUiTask({
      appPrompt: redactSecrets(prompt),
      prdText: redactSecrets(prdText),
      instructions: instructions ? redactSecrets(instructions) : undefined,
      hasExistingApp: Boolean(previousFiles?.length),
      endpoints: endpointsFromText(prdText).map((endpoint) =>
        describeEndpoint(endpoint, actorEmail)
      ),
      responseExamples: redactSecrets(
        responseExamplesMarkdown(agent.testCasesResult?.testCases ?? [])
      ),
    })

    const encoder = new TextEncoder()
    const abort = new AbortController()
    request.signal.addEventListener('abort', () => abort.abort(), { once: true })

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: Record<string, unknown>) => {
          if (abort.signal.aborted) return
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
        }
        try {
          const output = await generateUiCode(
            {
              anthropicApiKey,
              geminiApiKey,
              e2bApiKey,
              provider,
              model: resolveUiAgentModel(provider, claudeModel, geminiModel),
              claudeModel,
              geminiModel,
              task,
              previousFiles,
              templateId: env.E2B_UI_AGENT_TEMPLATE_ID,
              signal: abort.signal,
            },
            (text) => send({ type: 'progress', text })
          )
          const uiResult = {
            kind: 'code' as const,
            html: output.html,
            files: output.files,
            prompt: instructions ? `${prompt}\n\nLatest edit:\n${instructions}` : prompt,
            generatedAt: new Date().toISOString(),
          }
          const saved = await saveAgentCodeUi(agentId, workspaceId, uiResult)
          if (!saved) throw new Error('Agent not found')
          logger.info('Saved agent builder code UI', { agentId, workspaceId, userId })
          send({ type: 'done', result: saved })
        } catch (error) {
          send({ type: 'error', message: getErrorMessage(error) })
        } finally {
          try {
            controller.close()
          } catch {}
        }
      },
      cancel() {
        abort.abort()
      },
    })

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    })
  }
)
