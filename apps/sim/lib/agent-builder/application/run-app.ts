import { resolvePrincipalSubjectUserId } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, user } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq, isNull } from 'drizzle-orm'
import { mergeAppRunBody } from '@/lib/agent-builder/app-endpoints'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { agentNotFound } from '@/lib/agent-builder/application/spec'
import { parseWorkflowCurls, splitCurlText } from '@/lib/app-builder/curl'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import {
  AGENT_STREAM_PROTOCOL_HEADER_LABEL,
  AGENT_STREAM_PROTOCOL_V1,
} from '@/lib/workflows/streaming/agent-stream-protocol'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'

const logger = createLogger('AgentBuilderRunApp')

interface RunAgentAppInput {
  workspaceId: string
  agentId: string
  endpoint?: string
  body: Record<string, unknown>
}

export interface RunAgentAppResult {
  status: number
  contentType: string
  body: BodyInit
}

// Fetch joins two keys that differ only by case, which makes X-Sim-Email fail validation.
function withHeader(
  headers: Record<string, string>,
  name: string,
  value: string
): Record<string, string> {
  const next: Record<string, string> = {}
  const wanted = name.toLowerCase()
  for (const [key, existing] of Object.entries(headers)) {
    if (key.toLowerCase() !== wanted) next[key] = existing
  }
  next[name] = value
  return next
}

function storedCurl(
  row: typeof agentBuilder.$inferSelect,
  endpoint: string | undefined
): string | null {
  const deploy = row.deployResult
  if (!deploy) return null
  if (!endpoint || endpoint === row.workflowId) return deploy.curlCommand
  const idsBySpec = row.specWorkflowIds
  const workflowId = idsBySpec?.[endpoint] ?? endpoint
  if (workflowId === row.workflowId) return deploy.curlCommand
  const linked = deploy.linkedWorkflows?.find((item) => item.workflowId === workflowId)
  return linked?.curlCommand ?? null
}

/**
 * Runs the agent's deployed workflow on the server. The browser never receives
 * the workspace API key.
 */
export const runAgentApp = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.runApp,
  resolveContext: ({ input }: { input: RunAgentAppInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context, principal, request }): Promise<RunAgentAppResult> {
    const userId = resolvePrincipalSubjectUserId(principal)
    if (!userId) throw new OrchestrationError('forbidden', 'A signed-in user must run the app')

    const [row] = await db
      .select()
      .from(agentBuilder)
      .where(
        and(
          eq(agentBuilder.id, input.agentId),
          eq(agentBuilder.workspaceId, context.workspaceId),
          isNull(agentBuilder.deletedAt)
        )
      )
      .limit(1)
    if (!row) throw agentNotFound()

    const curlCommand = storedCurl(row, input.endpoint)
    if (!curlCommand) {
      throw new OrchestrationError('validation', 'Deploy the agent before running its app.')
    }
    const parsed = parseWorkflowCurls(splitCurlText(curlCommand).curls)
    if (!parsed.ok || parsed.endpoints.length === 0) {
      throw new OrchestrationError('internal', 'The deployed run command could not be read.')
    }
    const endpoint = parsed.endpoints[0]
    if (!endpoint) {
      throw new OrchestrationError('internal', 'The deployed run command could not be read.')
    }

    const [actor] = await db
      .select({ email: user.email })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1)

    const executeUrl = endpoint.url.replace(/^https?:\/\/[^/]+/, getInternalApiBaseUrl())
    const body = mergeAppRunBody(endpoint.body, input.body)
    let headers = withHeader({ ...endpoint.headers }, 'Content-Type', 'application/json')
    if (actor?.email) headers = withHeader(headers, 'X-Sim-Email', actor.email)
    if (request?.headers.get('X-Execution-Mode') === 'async') {
      headers = withHeader(headers, 'X-Execution-Mode', 'async')
    }
    // Execute rejects includeThinking/includeToolCalls unless the caller declares agent-events-v1.
    if (
      body.stream === true ||
      body.includeThinking === true ||
      body.includeToolCalls === true ||
      request?.headers.get(AGENT_STREAM_PROTOCOL_HEADER_LABEL)
    ) {
      headers = withHeader(headers, AGENT_STREAM_PROTOCOL_HEADER_LABEL, AGENT_STREAM_PROTOCOL_V1)
    }

    try {
      // boundary-raw-fetch: the app run forwards the stored execute command from the server
      const response = await fetch(executeUrl, {
        method: endpoint.method,
        headers,
        body: JSON.stringify(body),
      })
      const contentType = response.headers.get('content-type') ?? 'application/json'
      if (contentType.includes('text/event-stream') && response.body) {
        return { status: response.status, contentType, body: response.body }
      }
      const text = await response.text()
      return { status: response.status, contentType, body: text }
    } catch (error) {
      logger.error('Agent app run failed', {
        agentId: input.agentId,
        error: getErrorMessage(error),
      })
      throw new OrchestrationError('internal', 'The agent run failed.')
    }
  },
})
