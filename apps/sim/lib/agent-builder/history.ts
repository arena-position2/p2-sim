const MAX_TABLE_NAME_LENGTH = 128
const HISTORY_SUFFIX = '_history'

/** Name of the agent's History workflow; its API lists one user's history rows. */
const HISTORY_WORKFLOW_SUFFIX = 'History'

/** True when an endpoint name (a slug of its workflow name) is the agent's History API. */
export function isHistoryEndpointName(name: string): boolean {
  return /(^|-)history($|-)/i.test(name)
}

/**
 * The workspace table that stores every call the agent's workflows serve, one row per call, keyed
 * by the caller's email. Table names must match `^[A-Za-z_][A-Za-z0-9_]*$`.
 */
function agentHistoryTableName(agentName: string): string {
  const base =
    agentName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'agent'
  const start = /^[a-z_]/.test(base) ? base : `agent_${base}`
  return `${start.slice(0, MAX_TABLE_NAME_LENGTH - HISTORY_SUFFIX.length)}${HISTORY_SUFFIX}`
}

/** Build-prompt lines that split the PRD into per-operation workflows and wire per-user history. */
export function historyBuildInstructions(agentName: string): string[] {
  const table = agentHistoryTableName(agentName)
  const historyWorkflow = `${agentName} ${HISTORY_WORKFLOW_SUFFIX}`
  return [
    `- SPLIT INTO WORKFLOWS: give each distinct user operation in the PRD its own workflow and API (for example Create, Update, List, Get, Delete), at most 5 operation workflows. Build the first operation on the current workflowId; create each other one with create_workflow named "${agentName} <Operation>" (for example "${agentName} Update"). Each is a standalone API; do not chain them with the \`workflow\` block. If the PRD has only one operation, keep a single operation workflow.`,
    `- IDENTITY INPUTS: every workflow's Start trigger has a required string field named exactly "email" (the signed-in user) and a string field named exactly "conversationId" (the conversation the run belongs to). Every data row an operation creates or edits stores this email, and every read filters by it so a user only sees their own rows.`,
    `- HISTORY TABLE: all workflows share one workspace table named exactly "${table}". If it is listed under Workspace Tables, reuse it, and add any missing column below with user_table add_column. Otherwise create it once with user_table (operation create) with exactly these columns: email (string, required), conversation_id (string), workflow (string), action (string), request (json), response (json), status (string), created_at (date). Do not create any other history table.`,
    `- HISTORY WRITE: in every operation workflow, add a Table block (table_v2, operation insert_row, table "${table}") at the end of every branch (including validation errors). Row data: email = the Start email, conversation_id = the Start conversationId, workflow = this workflow's name, action = the operation, request = the whole Start input object, response = the workflow's final output object, status = "success" or "error", created_at = the current ISO timestamp (compute it in a Function block).`,
    `- HISTORY API: create one more workflow with create_workflow named exactly "${historyWorkflow}". Start fields: email (string, required), conversationId (string, optional), limit (number, optional, default 50). A Function block builds the filter: {"field":"email","op":"eq","value":<email>} when conversationId is empty, otherwise {"all":[{"field":"email","op":"eq","value":<email>},{"field":"conversation_id","op":"eq","value":<conversationId>}]}. A Table block (operation query_rows on "${table}", filter = that Function output, order [{"field":"created_at","direction":"desc"}], limit from the input) reads the rows, and the workflow returns {"success": true, "count": <number>, "items": [<rows with email, conversation_id, workflow, action, request, response, status, created_at>]}. This workflow never writes history.`,
  ]
}

/** Fix-prompt line that keeps the history wiring a build added. */
export function historyFixInstruction(agentName: string): string {
  return `- Keep the per-user history wiring: the required "email" and "conversationId" Start fields, rows filtered and stored by that email, and the Table insert_row into "${agentHistoryTableName(agentName)}" at the end of each branch. If this workflow is missing the history insert, add it (row: email, conversation_id, workflow, action, request, response, status, created_at). Do not remove any of it.`
}
