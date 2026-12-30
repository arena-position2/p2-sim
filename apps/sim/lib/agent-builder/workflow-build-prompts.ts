/**
 * Prompt fragments for Agent Builder workflow build / populate / verify passes.
 * Kept outside the route so unit tests can assert mandatory instructions.
 */

/** Max edit_workflow fixes the verify pass may make after a failed run. */
export const MAX_VERIFY_FIX_EDITS = 2

/**
 * Tools disabled during graph build/populate (no run→fix thrash on an empty canvas).
 * Verify pass re-enables get_workflow_run_options + run_workflow only.
 */
export const BUILD_DISABLED_TOOLS = [
  'delete_workflow',
  'run_workflow',
  'get_workflow_run_options',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
] as const

/** During verify: allow a full run_workflow, but not partial/from-block thrash or delete. */
export const VERIFY_DISABLED_TOOLS = [
  'delete_workflow',
  'create_workflow',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
] as const

/**
 * After the graphs exist, Copilot plans inputs or fixes a named leftover.
 * The harness itself runs and judges every case. Run tools stay off so a
 * Copilot turn cannot invent a new suite or loop on reruns.
 */
export const TEST_HARNESS_DISABLED_TOOLS = [
  'create_workflow',
  'delete_workflow',
  'run_workflow',
  'get_workflow_run_options',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
] as const

/** Max graph-repair and leftover-fix rounds in one Test harness pass. */
export const MAX_TEST_HARNESS_FIX_ROUNDS = 6

/**
 * Agent Builder structured Response terminals must use Editor mode (dataMode: json).
 * Builder (structured) is the product default elsewhere; models emit JSON + <refs> more reliably here.
 */
export const RESPONSE_EDITOR_MODE_LINES = [
  '- Response Editor mode (MANDATORY for structured terminals):',
  '  - Set the Response block `dataMode` to `json` (UI label: Editor). Do NOT leave it on Builder/`structured`.',
  '  - Put the response object in the `data` subblock as a JSON object string (or object). Each upstream value is `<normalizedName.path>`: the block name is lowercased with spaces and dots removed, then the field. "My Agent" → `<myagent.content>`. Never a spaced title, never `<MyAgent.content>`, and never a UUID.',
  '  - Example: `{ "brand_name": "<agent.content>", "briefs": "<function.output.briefs>", "keyword": "<start.keyword>" }`.',
  '  - Prefer flat field names; put collections under rows/items/results/briefs when returning lists.',
  '  - An empty `data` body fails deploy soft-checks — always configure Editor JSON before finishing.',
] as const

/**
 * Table blocks fail at runtime when tableSelector / manualTableId is empty.
 * Models often add Table ops without creating or binding a workspace table.
 */
/**
 * Complex PRDs may need child workflows or separate execute APIs. One workflow
 * stays the default when a single Start contract covers every use case.
 */
export const MULTI_WORKFLOW_BUILD_LINES = [
  '- This turn is pinned to one workflowId. Build only the spec API that belongs on that canvas.',
  '- Every spec workflow name is its own execute API. The server already created each listed workflowId. Do not call create_workflow.',
  '- Populate the workflowId listed for that name. Do not fold list/get/send operations onto the primary canvas.',
  '- Link a child from the parent with the `workflow` block. A workflow the UI calls directly is its own execute API and does not have to be nested inside the primary graph.',
  '- Do not leave an extra workflow as a Start-only shell.',
  '- Give each extra workflow its own Start inputs from the spec section that describes it. Do not copy the primary Start fields onto a child that takes different inputs.',
  '- Reuse a listed workflowId even if you would have chosen a different name, such as Save turn and Save chat turn.',
] as const

export const TABLE_BINDING_LINES = [
  '- Table blocks (MANDATORY when the graph uses Table / table_v2):',
  "  - The server already created this agent's tables and bound every Table block. Keep those table ids.",
  '  - Do not create a second table for the same records. Do not leave tableSelector empty.',
  '  - Use the spec column names on insert and query payloads.',
  '  - Prefer a realistic create/insert sample when verifying graphs that write rows (match Start inputFormat / PRD).',
  '  - Table Order/Sort must be a JSON string such as [{"field":"turn_index","direction":"desc"}], or empty. Never write an object into Order.',
  '  - In Function code, use workflow refs as values: arr(<queryconversation.rows>). Never wrap a <block.field> ref in quotes.',
] as const

export type BuildVerifyPromptParams = {
  agentName: string
  workflowId: string
  goals: string
  prdContent: string | null
  prdToolsSection: string | null
  connectedCredentialsSummary: string
  specJson?: string
  /** Optional deploy/runtime error context when verifying after a Fix pass. */
  errorContext?: string
}

/** Single Copilot turn: run once, fix at most MAX_VERIFY_FIX_EDITS times, re-run after each fix, then stop. */
export function buildVerifyPrompt(params: BuildVerifyPromptParams): string {
  return [
    `Verify and harden the Arena workflow for "${params.agentName}" (workflowId: ${params.workflowId}).`,
    `Goal: ${params.goals}`,
    params.errorContext
      ? `\n--- Prior runtime / deploy errors (fix these first if still present) ---\n${params.errorContext}`
      : '',
    params.prdToolsSection
      ? `\n--- Required Tools & Integrations from PRD ---\n${params.prdToolsSection}`
      : '',
    params.connectedCredentialsSummary
      ? `\n--- Connected User Credentials ---\n${params.connectedCredentialsSummary}`
      : '',
    params.specJson ? `\n--- Agent spec JSON ---\n${params.specJson}` : '',
    params.prdContent ? `\n--- Agent PRD ---\n${params.prdContent}` : '',
    '\nVerify Instructions (BOUNDED — do not thrash):',
    '- Call get_workflow_run_options, then run_workflow ONCE with Start-shaped sample input (use the options / Start inputFormat; fill required fields with realistic samples from the PRD — prefer a realistic create/write action when the graph writes to tables).',
    `- If the run fails: call edit_workflow to fix the concrete error (broken edges, bad variable refs, unbound Table tableId, missing credentials, empty Response body, wrong terminal). At most ${MAX_VERIFY_FIX_EDITS} edit_workflow fix rounds.`,
    "- After run_workflow, read the terminal output and each upstream block output. Before accepting an empty list or a blank field, name the upstream block that should have filled it and whether that block's own output was empty or full. If the upstream block has the data and the terminal does not, that is a bug: edit_workflow to map it, then run_workflow again. If that upstream block also returned nothing and it did not error, on a real sample from the PRD, the empty result is valid: say which block and stop. Do not keep editing once the output makes sense. Stay within the edit and run caps.",
    '- After each fix, run_workflow again once. Do not exceed 2 successful re-runs after the first attempt.',
    '- Then STOP calling tools even if the last run still failed. Do not open a long debug loop.',
    '- Do NOT call run_workflow_until_block, run_block, or run_from_block.',
    '- Do NOT create or delete workflows.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
    '- Terminal policy still applies: structured Section 3 → Response sink with Editor JSON; text → Agent sink.',
  ]
    .filter(Boolean)
    .join('\n')
}

export type TestHarnessPromptParams = {
  agentName: string
  workflowId: string
  goals: string
  prdContent: string | null
  prdToolsSection: string | null
  connectedCredentialsSummary: string
  curlCommand: string
  deployed: boolean
  linkedWorkflows?: Array<{ id: string; name: string }>
  savedCases?: Array<{
    title: string
    description: string
    workflowId?: string
    workflowName?: string
    input?: Record<string, unknown>
    expectedStatus?: '2xx' | 'non-2xx'
    expectedResult?: string
  }>
  leftoverFailures?: Array<{ title: string; expected: string; obtained: string }>
  graphIssues?: Array<{ workflowId: string; name: string; issues: string[] }>
  specJson?: string
  retry?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** Exact Start and output names from the confirmed spec. */
export function specApiContractLines(specJson: string | undefined, specName?: string): string[] {
  if (!specJson) return []
  try {
    const parsed: unknown = JSON.parse(specJson)
    if (!isRecord(parsed) || !Array.isArray(parsed.workflows)) return []
    const workflows = parsed.workflows.flatMap((entry) => {
      if (!isRecord(entry) || typeof entry.name !== 'string') return []
      if (specName && entry.name !== specName) return []
      const startInputs = Array.isArray(entry.startInputs) ? entry.startInputs : []
      const outputSchema = Array.isArray(entry.outputSchema) ? entry.outputSchema : []
      const start = startInputs
        .flatMap((field) => {
          if (!isRecord(field) || typeof field.name !== 'string') return []
          const type = typeof field.type === 'string' ? field.type : 'string'
          const required = field.required === true ? 'required' : 'optional'
          return [`${field.name} (${type}, ${required})`]
        })
        .join(', ')
      const outputs =
        entry.outputKind === 'text'
          ? typeof entry.replyPath === 'string'
            ? entry.replyPath
            : 'content'
          : outputSchema
              .flatMap((field) =>
                isRecord(field) && typeof field.name === 'string' ? [field.name] : []
              )
              .join(', ')
      return [`- ${entry.name}: Start ${start || '(none)'}; output keys ${outputs || '(none)'}`]
    })
    if (workflows.length === 0) return []
    return [
      '\n--- Spec contract (authoritative field names) ---',
      ...workflows,
      '- Use these Start names and output keys exactly. Do not rename threadId to thread_id.',
      '- If Start is (none), leave Start empty. Do not add undeclared Start fields. Do not read a Start field the spec does not declare, except reserved input, conversationId, and files.',
      '- If a graph issue says a Start field is not on Start, stop reading that field. Do not put it back on Start. Freeze restores Start from the spec after every edit.',
      '- Map every listed output key onto the Response Editor JSON. A table id such as conversationId is not a substitute for a spec key such as thread_id.',
    ]
  } catch {
    return []
  }
}

function harnessContextLines(params: TestHarnessPromptParams): string[] {
  return [
    `Goal: ${params.goals}`,
    params.prdToolsSection
      ? `\n--- Required Tools & Integrations from PRD ---\n${params.prdToolsSection}`
      : '',
    params.connectedCredentialsSummary
      ? `\n--- Connected User Credentials ---\n${params.connectedCredentialsSummary}`
      : '',
    ...specApiContractLines(params.specJson),
    params.specJson ? `\n--- Agent spec JSON ---\n${params.specJson}` : '',
    params.prdContent ? `\n--- Agent PRD ---\n${params.prdContent}` : '',
    params.curlCommand ? `\n--- Deployed execute curl ---\n${params.curlCommand}` : '',
    params.linkedWorkflows && params.linkedWorkflows.length > 0
      ? `\n--- Linked workflows ---\n${params.linkedWorkflows
          .map((workflow) => `- ${workflow.name}: ${workflow.id}`)
          .join('\n')}`
      : '',
  ]
}

/**
 * Copilot may repair a graph before the server-compiled spec suite runs.
 */
export function buildTestHarnessPrompt(params: TestHarnessPromptParams): string {
  return [
    `Prepare the Arena workflows for "${params.agentName}" (workflowId: ${params.workflowId}) so the server can run the spec suite.`,
    ...harnessContextLines(params),
    '\nPlan instructions:',
    '- Read the spec and call get_workflow_context on the primary workflow and on every linked workflow.',
    '- Edit only the owned workflowIds listed above. The server already created a workflow for every spec API.',
    '- Do NOT invent a suite. The server compiles cases and dummy inputs from the confirmed spec.',
    '- Do NOT call run_workflow, run_workflow_until_block, run_block, or run_from_block. The harness runs the suite after this turn.',
    '- Do NOT delete a workflow. Do not edit a workflow in this turn unless a required extra workflow is still a Start-only shell.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
  ]
    .filter(Boolean)
    .join('\n')
}

/** Copilot repairs a graph that cannot run the suite yet. */
export function buildHarnessRepairPrompt(params: TestHarnessPromptParams): string {
  return [
    `Repair the Arena workflows for "${params.agentName}" (workflowId: ${params.workflowId}) so the harness can run them.`,
    ...harnessContextLines(params),
    params.graphIssues && params.graphIssues.length > 0
      ? `\n--- Graph issues ---\n${params.graphIssues
          .map(
            (item) =>
              `- ${item.name} (${item.workflowId}): ${item.issues.join(' ') || 'The graph is still a Start-only shell.'}`
          )
          .join('\n')}`
      : '',
    params.retry
      ? '\nThe previous repair turn did not change the graph. Edit the named issues now.'
      : '',
    '\nRepair instructions:',
    '- Call get_workflow_context on every workflow named above. Populate a Start-only shell from the PRD. Fix a terminal that does not match Section 3.',
    '- Use the spec Start names exactly in every `<start.field>` reference. Do not rename threadId to thread_id. Do not read a Start field the spec does not declare.',
    '- Pass the workflowId of the graph you are editing on every edit_workflow and get_workflow_context call.',
    '- After editing, call validate_workflow once per edited workflow. Then stop.',
    '- Do NOT call run_workflow. The harness runs the suite after this turn.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
  ]
    .filter(Boolean)
    .join('\n')
}

/** Copilot fixes only the leftover cases the server already ran and judged. */
export function buildHarnessFixPrompt(params: TestHarnessPromptParams): string {
  return [
    `Fix the Arena workflow for "${params.agentName}" (workflowId: ${params.workflowId}) so the leftover test cases match the spec.`,
    params.leftoverFailures && params.leftoverFailures.length > 0
      ? `\n--- Cases that still fail ---\n${params.leftoverFailures
          .map((item) => `- ${item.title}: expected ${item.expected}; obtained ${item.obtained}`)
          .join('\n')}`
      : '',
    ...specApiContractLines(params.specJson),
    params.specJson ? `\n--- Agent spec JSON ---\n${params.specJson}` : '',
    params.linkedWorkflows && params.linkedWorkflows.length > 0
      ? `\n--- Linked workflows ---\n${params.linkedWorkflows
          .map((workflow) => `- ${workflow.name}: ${workflow.id}`)
          .join('\n')}`
      : '',
    params.retry
      ? '\nThe previous fix turn did not change the graph. Edit the leftover error now.'
      : '',
    '\nFix instructions:',
    '- Inspect only workflowId on this turn. Call get_workflow_context, then edit_workflow to fix the leftover error: a Start-only shell, a bad terminal mapping, an unbound table, a broken edge, or a missing field on the execute body.',
    '- Map spec output keys onto the Response Editor JSON. Persist and list the records the spec APIs read. Do not chase other workspace workflows.',
    '- Use the spec Start names exactly in every `<start.field>` reference. Do not rename threadId to thread_id. Do not read a Start field the spec does not declare.',
    '- A table insert or update acknowledgement is not the product result when the spec asks for a reply, a saved record, or named output fields. Map the upstream block that already has that data into the terminal.',
    '- Before accepting an empty list or a blank field, name the upstream block that should have filled it. If that upstream block has the data and the terminal does not, map it. If that upstream block also returned nothing and it did not error, on a real sample from the spec, say which block and stop editing that case.',
    '- Pass the workflowId of the graph you are editing. Edit only owned workflowIds. The server already created a workflow for every spec API.',
    '- Do NOT call run_workflow. The harness reruns the same cases after this turn.',
    '- After the concrete fixes, stop calling tools. Do not invent a new suite.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
  ]
    .filter(Boolean)
    .join('\n')
}

/** Shared Response Editor + terminal lines for build / fix / populate prompts. */
export function responseAndTerminalInstructionLines(kind: 'build' | 'fix' | 'populate'): string[] {
  const shared = [
    '- Terminal output policy (MANDATORY for JSON Render):',
    '  - Section 3 **text** (chat/prose/summary string) → execute terminal is an **Agent** block. Bindable field is typically `content`. The execute API streams that Agent reply. Do not wrap a text reply in a Response.',
    '  - Section 3 **structured** JSON (named fields / rows|items|results|briefs for cards/tables) → execute terminal MUST be a **Response** block whose body is that object. JSON Render still streams that execute with \`includeSteps\` when the graph has an Agent or more than one visible block, and the UI binds \`/run/steps\`. Deploy rejects Agent-only or Function-only sinks.',
    '  - Build each spec workflow to that workflow\`s \`responseStyle\`. \`sync\` is an instant structured read or write with no Agent unless the spec needs one. \`stream\` is Agent text. \`stream_thinking\` needs an Agent that can emit thinking. \`stream_steps\` needs named intermediate blocks before the terminal. \`async\` is the same graph, polled after deploy. If the spec sets \`requireToolCalls\`, Test requires tool-call frames on the happy path.',
    '  - LLM + structured: wire **Agent → Response**. Map Agent output into Response fields — do not leave JSON in Agent `content` as the API, and do not end on Function.',
    '  - Function may appear mid-graph; for structured PRDs always continue Function → Response. Slack/email alone is not enough.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
  ]
  if (kind === 'fix') {
    return [
      '- Terminal output policy (MANDATORY): Section 3 text outputs → execute sink is an Agent block. Do not wrap a text reply in a Response. Section 3 structured JSON (named fields / rows|items|results|briefs) → execute sink MUST be a Response block. Deploy rejects Agent-only or Function-only sinks for structured PRDs.',
      '- Build each workflow to its spec responseStyle: sync for instant structured list/get/save, stream for Agent text, stream_steps with intermediate blocks, stream_thinking with an Agent, async as a pollable job graph. JSON Render streams execute with includeSteps when the graph has an Agent or more than one visible block.',
      '- When the PRD needs LLM reasoning AND structured UI data: wire Agent → Response. Map/parse Agent fields into the Response body — never leave Agent as the sink with JSON in `content`, and never end on a Function block.',
      '- Function blocks may appear mid-graph for transforms, but Function → Response for structured outputs. Slack/email alone is not enough.',
      ...TABLE_BINDING_LINES,
      ...RESPONSE_EDITOR_MODE_LINES,
    ]
  }
  if (kind === 'populate') {
    return [
      '- Terminal policy: Section 3 text → terminal Agent, with no wrapping Response; Section 3 structured → terminal Response in Editor mode (`dataMode: json`). Agent → Response when LLM is needed. Never end on Function for structured output. Slack/email alone is not enough.',
      '- Build this spec API to its responseStyle: sync stays a short structured graph, stream_steps keeps named intermediate blocks, stream_thinking uses an Agent, async stays a normal graph for job polling. JSON Render streams execute with includeSteps when the graph has an Agent or more than one visible block.',
      '- Use the spec Start names exactly in every `<start.field>` reference. If Start is empty, do not add fields such as title. Generate missing values inside the graph.',
      '- Map every spec output key onto the Response Editor JSON.',
      ...TABLE_BINDING_LINES,
      ...RESPONSE_EDITOR_MODE_LINES,
    ]
  }
  return shared
}
