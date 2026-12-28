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
export const TABLE_BINDING_LINES = [
  '- Table blocks (MANDATORY when the graph uses Table / table_v2):',
  '  - Every Table block must have a real `tableId` via `tableSelector` or `manualTableId` before you finish.',
  '  - If no workspace table exists yet: call `user_table` (`create` or `create_from_file`) first, then `edit_workflow` to set that id on each Table block.',
  '  - Do not leave tableSelector empty and hope a run invents a binding — unbound tables fail create/query/update ops.',
  '  - Prefer a realistic create/insert sample when verifying graphs that write rows (match Start inputFormat / PRD).',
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
    '- Call get_workflow_run_options, then run_workflow ONCE with Start-shaped sample input (use the options / Start inputFormat; fill required fields with realistic samples from the PRD — prefer a realistic create/write action when the graph writes to tables). Use only safe invented settings such as tone, language, length, and date range. Never invent a link, pasted source, file, or marked identifier. If a required real value is missing, skip the run and say why.',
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

/** The fill pass may only configure blocks; anything that changes the compiled graph is blocked. */
export const FILL_DISABLED_TOOLS = [
  ...BUILD_DISABLED_TOOLS,
  'create_workflow',
  'propose_workflow_patch',
] as const

export interface FillPromptBlock {
  blockId: string
  name: string
  purpose: string
  tools: Array<{ type: string; title: string; toolId: string }>
}

export interface BuildFillPromptParams {
  agentName: string
  workflowId: string
  workflowName: string
  goals: string
  blocks: FillPromptBlock[]
  connectedCredentialsSummary: string
}

/**
 * The only Copilot pass on a compiled workflow before verify: set the tool parameters and
 * credentials the compiler cannot know. The graph itself is fixed, and anything the pass adds,
 * removes, or rewires is reverted afterwards.
 */
export function buildFillPrompt(params: BuildFillPromptParams): string {
  const blockLines = params.blocks.flatMap((block) => [
    `- Block "${block.name}" (id: ${block.blockId}): ${block.purpose}`,
    ...block.tools.map(
      (tool) => `  - tool ${tool.title} (type: ${tool.type}, toolId: ${tool.toolId})`
    ),
  ])
  return [
    `Configure the tools on the compiled Arena workflow "${params.workflowName}" for the agent "${params.agentName}" (workflowId: ${params.workflowId}).`,
    `Goal: ${params.goals}`,
    '\n--- Blocks to configure ---',
    ...blockLines,
    params.connectedCredentialsSummary
      ? `\n--- Connected User Credentials (use these exact credentialId values) ---\n${params.connectedCredentialsSummary}`
      : '',
    '\nInstructions:',
    '- The graph is already built from the agent spec. First call get_workflow_context, then call get_blocks_metadata for the tool types listed above.',
    "- For each listed tool, pick the operation that serves its block's purpose and set the parameters that must be fixed in advance (account, channel, table, sheet, model settings). Leave parameters the Agent should decide per run empty.",
    "- Set each tool's credential to the matching credentialId from Connected User Credentials.",
    '- Use edit_workflow only to edit the listed blocks. Do NOT add, delete, or connect blocks, and do NOT add or remove tools.',
    '- Do NOT change Agent messages or responseFormat, the Start inputs, the Response body, or a Workflow block target. The spec owns them and any change is reverted.',
    ...TABLE_BINDING_LINES,
    '- Call validate_workflow once, then stop. Do NOT call run_workflow in this turn.',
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
