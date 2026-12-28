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
 * After the graphs exist: Mothership run/edit/create/file/table tools stay on.
 * Partial run tools and delete stay off unless harness chat asked to remove a workflow.
 */
export const TEST_HARNESS_DISABLED_TOOLS = [
  'delete_workflow',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
] as const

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
  '- Build the primary workflow on the current workflowId. Keep one workflow when one Start contract and one terminal cover every PRD use case.',
  '- If the PRD needs more than one workflow (a reusable child graph, a different Start contract, or a separate execute API the UI must call), create each extra workflow with create_workflow under a different name, populate it, and pass that workflowId on every later edit, validate, and get_workflow_context for it.',
  '- Link a child from the parent with the `workflow` block. A workflow the UI calls directly is its own execute API and does not have to be nested inside the primary graph.',
  '- After create_workflow, populate that new workflow before creating the next one. Do not leave an extra workflow as a Start-only shell.',
  '- Give each extra workflow its own Start inputs from the PRD section that describes it. Do not copy the primary Start fields onto a child that takes different inputs.',
  '- Do not create a second workflow for a job this build already has. Reuse that workflowId even if you would have chosen a different name, such as Save turn and Save chat turn.',
] as const

export const TABLE_BINDING_LINES = [
  '- Table blocks (MANDATORY when the graph uses Table / table_v2):',
  '  - Every Table block must have a real `tableId` via `tableSelector` or `manualTableId` before you finish.',
  '  - If no workspace table exists yet: call `user_table` (`create` or `create_from_file`) first, then `edit_workflow` to set that id on each Table block.',
  '  - Do not leave tableSelector empty and hope a run invents a binding — unbound tables fail create/query/update ops.',
  '  - Prefer a realistic create/insert sample when verifying graphs that write rows (match Start inputFormat / PRD).',
  '  - Table Order/Sort must be a JSON string such as [{"field":"turnIndex","direction":"desc"}], or empty. Never write an object into Order.',
  '  - In Function code, use workflow refs as values: arr(<queryconversation.rows>). Never wrap a <block.field> ref in quotes.',
] as const

export type BuildVerifyPromptParams = {
  agentName: string
  workflowId: string
  goals: string
  prdContent: string | null
  prdToolsSection: string | null
  connectedCredentialsSummary: string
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
  savedCases?: Array<{ title: string; description: string; workflowId?: string; workflowName?: string }>
  leftoverFailures?: Array<{ title: string; expected: string; obtained: string }>
}

/**
 * Post-build suite: create dummy inputs, run every PRD case, compare expected
 * vs obtained, and keep fixing until happy paths match.
 */
export function buildTestHarnessPrompt(params: TestHarnessPromptParams): string {
  return [
    `Test the Arena workflow for "${params.agentName}" (workflowId: ${params.workflowId}) against its PRD.`,
    `Goal: ${params.goals}`,
    params.prdToolsSection
      ? `\n--- Required Tools & Integrations from PRD ---\n${params.prdToolsSection}`
      : '',
    params.connectedCredentialsSummary
      ? `\n--- Connected User Credentials ---\n${params.connectedCredentialsSummary}`
      : '',
    params.prdContent ? `\n--- Agent PRD ---\n${params.prdContent}` : '',
    params.curlCommand ? `\n--- Deployed execute curl ---\n${params.curlCommand}` : '',
    params.linkedWorkflows && params.linkedWorkflows.length > 0
      ? `\n--- Linked workflows ---\n${params.linkedWorkflows
          .map((workflow) => `- ${workflow.name}: ${workflow.id}`)
          .join('\n')}`
      : '',
    params.savedCases && params.savedCases.length > 0
      ? `\n--- Saved test cases to rerun ---\n${params.savedCases
          .map(
            (item, index) =>
              `${index + 1}. ${item.title}: ${item.description}${item.workflowId ? ` (workflowId: ${item.workflowId})` : item.workflowName ? ` (${item.workflowName})` : ''}`
          )
          .join('\n')}`
      : '',
    params.leftoverFailures && params.leftoverFailures.length > 0
      ? `\n--- Cases that still fail ---\n${params.leftoverFailures
          .map((item) => `- ${item.title}: expected ${item.expected}; obtained ${item.obtained}`)
          .join('\n')}`
      : '',
    '\nTest harness instructions:',
    '- Behave like Mothership: run every case, fix a concrete workflow error, and rerun that same case. After every PRD use case has been attempted, stop calling tools even if a case still fails.',
    '- If an owned workflow still has only a Start block, call edit_workflow on that workflowId and populate it from the PRD before running its cases.',
    '- If the PRD needs a workflow that does not exist yet, call create_workflow, populate it, and use that workflowId on later edits and runs.',
    '- Read the PRD and call get_workflow_run_options plus get_workflow_context on the primary workflow and on every linked workflow. List every user-facing use case the PRD describes, including operations that live on a linked workflow.',
    params.savedCases && params.savedCases.length > 0
      ? '- Run every saved test case listed above. Do not drop a saved case. You may add a missing PRD use case if one is absent from that list.'
      : '- Run one case for every PRD use case, plus one intentional invalid case when the PRD has a failure path. Do not drop a use case to keep the suite small. Run each case on the workflow that owns that use case.',
    '- Create every dummy input the case needs before run_workflow. Do not leave links, record ids, or session files empty when that case uses them. Pass every Start field. Optional file fields that this case does not use must be [] rather than omitted.',
    '- Dummy files: create_file for CSV, text, JSON, markdown, and office shells; generate_image for images; function_execute when a small PDF or generated rows are required. create_file returns data.id. Pass workflow_input.files as [{ id: "<that workspace-file-uuid>" }]. Never pass an empty files array on a happy-path file case.',
    '- Use a real public https URL when a case needs a link. Do not use example.com, localhost, or a made-up host.',
    '- Order cases so create and list run before update, read, and delete. Run every workflow that writes a record before a workflow that reads that record. Reuse live ids from earlier run_workflow results, including conversationId. Do not invent a UUID.',
    '- If a History workflow exists, run a writer first, then History with the same conversationId. Empty items after a successful write is a failure: inspect the run, fix the workflow, and rerun.',
    '- A deploy sample may have used dummy Start values and failed because the record did not exist yet. That sample is not the test result. Create or write first, then pass the ids from those responses into the reader workflows.',
    '- Chat-style fields such as conversationId, history, message, and session_files are yours to fill. First turns use a new conversation id and empty history. A follow-up turn reuses that conversation id and the prior turns. Do not open a new thread to rerun a first-turn case that already ran unless you just edited the workflow.',
    params.deployed
      ? '- Call run_workflow once per case with a complete Start-shaped workflow_input and useDeployedState true. Pass workflowId when the case belongs to a linked workflow.'
      : '- Call run_workflow once per case with a complete Start-shaped workflow_input. The workflow is not deployed yet, so run the saved draft. Pass workflowId when the case belongs to a linked workflow.',
    '- After each run, compare the expected status and result with the obtained HTTP status and body. A happy path expects 2xx and the PRD result. An invalid case expects a non-2xx status or the named error.',
    '- If a happy-path case fails because the workflow is wrong, inspect the run, call edit_workflow to fix the concrete error, then rerun that same case once. Then continue the remaining cases.',
    "- After run_workflow, read the terminal output and each upstream block output. Before accepting an empty list or a blank field, name the upstream block that should have filled it and whether that block's own output was empty or full. If the upstream block has the data and the terminal does not, that is a bug: edit_workflow to map it, then rerun that case. If that upstream block also returned nothing and it did not error, on a real sample from the PRD, the empty result is valid: say which block and continue.",
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
    '- Title a case with the word "invalid" only when the PRD says that execute call itself should fail. If the PRD says the chat should reply that a file could not be read, that case is a happy path: a workflow crash is a bug, so edit_workflow and rerun it.',
    '- If a case needs a connected account this workspace does not have, record it as blocked and continue.',
    '- Do NOT call run_workflow_until_block, run_block, or run_from_block. Do NOT delete a workflow.',
    '- Do not call get_workflow_run_options, load_copilot_artifact, or query_logs between cases unless the last run failed and you need that result to edit the workflow.',
    '- When every PRD use case has been attempted, stop calling tools and end with this JSON only. Include every executed case, including cases that still fail:',
    'TEST_CASES_JSON',
    '[{"title":"string","description":"string","run":1,"workflowId":"string","expectedStatus":"2xx","expectedResult":"string"}]',
    '- `run` is the 1-based run_workflow call that belongs to that case. Use the latest rerun when a case was fixed.',
    '- `workflowId` is the workflow that case ran. Use the primary workflowId when the case ran there.',
    '- `expectedStatus` is `2xx` for a happy path and `non-2xx` for an invalid case.',
    '- `expectedResult` is the PRD or case expectation, such as a saved row, a list containing the created id, or the named error.',
  ]
    .filter(Boolean)
    .join('\n')
}

/** Shared Response Editor + terminal lines for build / fix / populate prompts. */
export function responseAndTerminalInstructionLines(kind: 'build' | 'fix' | 'populate'): string[] {
  const shared = [
    '- Terminal output policy (MANDATORY for JSON Render):',
    '  - Section 3 **text** (chat/prose/summary string) → execute terminal is an **Agent** block. Bindable field is typically `content`.',
    '  - Section 3 **structured** JSON (named fields / rows|items|results|briefs for cards/tables) → execute terminal MUST be a **Response** block whose body is that object. Deploy rejects Agent-only or Function-only sinks.',
    '  - LLM + structured: wire **Agent → Response**. Map Agent output into Response fields — do not leave JSON in Agent `content` as the API, and do not end on Function.',
    '  - Function may appear mid-graph; for structured PRDs always continue Function → Response. Slack/email alone is not enough.',
    ...TABLE_BINDING_LINES,
    ...RESPONSE_EDITOR_MODE_LINES,
  ]
  if (kind === 'fix') {
    return [
      '- Terminal output policy (MANDATORY): Section 3 text outputs → execute sink is an Agent block. Section 3 structured JSON (named fields / rows|items|results|briefs) → execute sink MUST be a Response block. Deploy rejects Agent-only or Function-only sinks for structured PRDs.',
      '- When the PRD needs LLM reasoning AND structured UI data: wire Agent → Response. Map/parse Agent fields into the Response body — never leave Agent as the sink with JSON in `content`, and never end on a Function block.',
      '- Function blocks may appear mid-graph for transforms, but Function → Response for structured outputs. Slack/email alone is not enough.',
      ...TABLE_BINDING_LINES,
      ...RESPONSE_EDITOR_MODE_LINES,
    ]
  }
  if (kind === 'populate') {
    return [
      '- Terminal policy: Section 3 text → terminal Agent; Section 3 structured → terminal Response in Editor mode (`dataMode: json`). Agent → Response when LLM is needed. Never end on Function for structured output. Slack/email alone is not enough.',
      ...TABLE_BINDING_LINES,
      ...RESPONSE_EDITOR_MODE_LINES,
    ]
  }
  return shared
}
