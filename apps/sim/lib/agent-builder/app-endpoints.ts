import type { agentBuilder } from '@sim/db/schema'
import { asRecord, parseWorkflowCurls, splitCurlText } from '@/lib/app-builder/curl'

type AgentBuilderRow = typeof agentBuilder.$inferSelect

/** One deployed workflow the published app can run, without the stored curl. */
interface AppEndpointView {
  name: string
  stream: boolean
  includeSteps: boolean
  selectedOutputs: string[]
  sections: unknown[]
  /** Present only when the old browser run path is on. */
  curlCommand?: string
}

function curlByWorkflowId(row: AgentBuilderRow): Map<string, string> {
  const deploy = row.deployResult
  const curls = new Map<string, string>()
  if (!deploy) return curls
  if (row.workflowId && deploy.curlCommand) curls.set(row.workflowId, deploy.curlCommand)
  for (const linked of deploy.linkedWorkflows ?? []) {
    if (linked.curlCommand) curls.set(linked.workflowId, linked.curlCommand)
  }
  return curls
}

function namedWorkflows(row: AgentBuilderRow): Array<{ name: string; workflowId: string }> {
  const idsBySpec = row.specWorkflowIds
  if (idsBySpec) {
    return Object.entries(idsBySpec)
      .sort(([, a], [, b]) => Number(b === row.workflowId) - Number(a === row.workflowId))
      .map(([name, workflowId]) => ({ name, workflowId }))
  }
  return row.workflowId ? [{ name: row.workflowId, workflowId: row.workflowId }] : []
}

function endpointView(name: string, curlCommand: string, includeCurl: boolean): AppEndpointView {
  const parsed = parseWorkflowCurls(splitCurlText(curlCommand).curls)
  const endpoint = parsed.ok ? parsed.endpoints[0] : undefined
  const body = endpoint?.body ?? {}
  const selectedOutputs = Array.isArray(body.selectedOutputs)
    ? body.selectedOutputs.filter((item): item is string => typeof item === 'string')
    : []
  return {
    name,
    stream: body.stream === true,
    includeSteps: body.includeSteps === true,
    selectedOutputs,
    sections: Array.isArray(body.sections) ? body.sections : [],
    ...(includeCurl ? { curlCommand } : {}),
  }
}

/**
 * Deployed endpoints for the published app. The default view has no curl and no API key.
 * The old browser run path asks for the stored curl, including the key.
 */
export function listAppEndpoints(
  row: AgentBuilderRow,
  options: { includeCurl: boolean }
): AppEndpointView[] {
  const curls = curlByWorkflowId(row)
  return namedWorkflows(row).flatMap(({ name, workflowId }) => {
    const curlCommand = curls.get(workflowId)
    return curlCommand ? [endpointView(name, curlCommand, options.includeCurl)] : []
  })
}

/** Body the server forwards: stored execute fields, then the caller's input. */
export function mergeAppRunBody(
  storedBody: Record<string, unknown>,
  clientBody: Record<string, unknown>
): Record<string, unknown> {
  const storedInput = asRecord(storedBody.input)
  const clientInput =
    clientBody.input !== undefined &&
    typeof clientBody.input === 'object' &&
    clientBody.input !== null
      ? asRecord(clientBody.input)
      : clientBody
  return {
    ...storedBody,
    ...clientBody,
    input: { ...storedInput, ...clientInput },
  }
}
