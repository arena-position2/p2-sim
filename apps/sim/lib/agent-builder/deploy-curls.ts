/**
 * Joins the primary execute curl with every linked workflow curl so the UI
 * builder and the test document see every API this agent owns.
 */
export function joinDeployCurls(params: {
  curlCommand?: string | null
  linkedWorkflows?: Array<{
    workflowName?: string | null
    curlCommand?: string | null
  }> | null
}): string {
  const blocks: string[] = []
  const primary = params.curlCommand?.trim() ?? ''
  if (primary) blocks.push(primary)
  for (const linked of params.linkedWorkflows ?? []) {
    const curl = linked.curlCommand?.trim() ?? ''
    if (!curl) continue
    const name = linked.workflowName?.trim()
    blocks.push(name ? `# ${name}\n${curl}` : curl)
  }
  return blocks.join('\n\n')
}
