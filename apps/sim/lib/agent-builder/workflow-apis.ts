import {
  parseWorkflowCurls,
  splitCurlText,
  type WorkflowEndpoint,
  withBlankSampleInputs,
  withoutSelectedOutputs,
} from '@/lib/app-builder/curl'

export interface AgentWorkflowApi {
  /** Workflow name; the app calls the endpoint by its slug. */
  name: string
  curlCommand: string
  executeStatus: number | null
  responseBody: string
}

export interface AgentDeploySummary {
  curlCommand: string
  executeStatus?: number | null
  responseBody?: string
  linkedWorkflows?: Array<{
    workflowName: string
    curlCommand: string | null
    executeStatus: number | null
    responseBody?: string
  }>
}

/** Every deployed API of an agent: its main workflow first, then each linked workflow that deployed. */
export function agentWorkflowApis(
  agentName: string,
  deploy: AgentDeploySummary | null | undefined
): AgentWorkflowApi[] {
  if (!deploy?.curlCommand.trim()) return []
  const apis: AgentWorkflowApi[] = [
    {
      name: agentName.trim() || 'Agent',
      curlCommand: deploy.curlCommand.trim(),
      executeStatus: deploy.executeStatus ?? null,
      responseBody: deploy.responseBody ?? '',
    },
  ]
  for (const linked of deploy.linkedWorkflows ?? []) {
    if (!linked.curlCommand?.trim()) continue
    apis.push({
      name: linked.workflowName,
      curlCommand: linked.curlCommand.trim(),
      executeStatus: linked.executeStatus,
      responseBody: linked.responseBody ?? '',
    })
  }
  return apis
}

/**
 * One fenced bash block with a `# <workflow name>` line directly above each curl. `parseWorkflowCurls`
 * names each endpoint after that line, so the UI step, the generation route, and the app page all
 * see the same endpoint names.
 */
export function workflowApisCurlText(apis: AgentWorkflowApi[]): string {
  if (apis.length === 0) return ''
  const body = apis.flatMap((api, index) => [
    ...(index > 0 ? [''] : []),
    `# ${api.name}`,
    api.curlCommand,
  ])
  return ['```bash', ...body, '```'].join('\n')
}

/**
 * Workflow endpoints named in PRD or curl text. Code apps read the run's final output and send their
 * own input, so block selections and sample values are dropped. A curl repeated later in the text
 * (for example in the test-case document) keeps the first, labeled endpoint.
 */
export function endpointsFromText(text: string): WorkflowEndpoint[] {
  const { curls } = splitCurlText(text)
  if (!curls.trim()) return []
  const parsed = parseWorkflowCurls(curls)
  if (!parsed.ok) return []
  const seenUrls = new Set<string>()
  return parsed.endpoints.flatMap((endpoint) => {
    if (seenUrls.has(endpoint.url)) return []
    seenUrls.add(endpoint.url)
    return [withBlankSampleInputs(withoutSelectedOutputs(endpoint))]
  })
}
