import { TOOL_RUNTIME_SCHEMAS } from '@/lib/mothership/generated/tool-schemas-v1'
import { toServerRegistryToolName } from '@/local-copilot/lib/tools/resolve-tool-name-alias'
import { LOCAL_USER_TABLE_OPERATIONS } from '@/local-copilot/lib/tools/user-table-operations'
import type { LocalCopilotToolDefinition } from '@/local-copilot/lib/types'

const DELEGATED_TOOL_DESCRIPTIONS: Record<string, string> = {
  run_workflow:
    'Executes a workflow; returns block outputs + executionId. Call get_workflow_run_options first when inputs are unknown. Start file[] inputs: workflow_input.files as [{ id: "<workspace-file-uuid>" }] (materialize uploads/ first) — never a bare path string.',
  run_workflow_until_block:
    'Runs a workflow until a specific block completes, then returns partial outputs.',
  run_block:
    'Runs a single block in isolation using a prior execution snapshot. REQUIRED: blockId. Prefer after run_workflow when debugging one block. Pass workflowId on home chat.',
  run_from_block:
    'Re-runs a workflow from a given block using a prior execution snapshot for upstream state. REQUIRED: startBlockId. Prefer after run_workflow when iterating mid-pipeline. Pass workflowId on home chat.',
  get_workflow_run_options:
    'Returns runnable triggers, input schemas, and mock payloads for a workflow before running it.',
  query_logs:
    'Lists or inspects workflow execution logs and block outputs. Use executionId from run_workflow.',
  get_workflow_data:
    'Loads workflow structure and metadata by workflowId (useful on home chat when no workflow is open).',
  list_integration_tools:
    'Lists available operations for a connected integration service (e.g. gmail, google_sheets, slack). Then call invoke_integration_tool with the exact tool id — do not call load_integration_tool.',
  read: 'Reads files/ or uploads/ by VFS path. Chat uploads: read("uploads/<name>"). Durable workspace text/HTML: read("files/<name>/content") — bare files/<name>.html is metadata. HTML/HTM /content is raw source (tags/classes/scripts intact) for patching. When not: do not invent bytes; prefer grep for targeted HTML edits before large offset paging.',
  glob: 'Finds workspace files by glob pattern (e.g. files/**/*.csv). When not: do not start an HTML fix with glob — use preferredPath / uploads / read / grep.',
  grep: 'Searches file contents under a path (HTML matches against raw source). When: HTML edit follow-ups — grep user tokens (label/heading/id/class) before large reads. When not: after empty matches on the preferred file, stop inventing patterns — read /content once then workspace_file patch; empty ≠ stripped markup.',
  create_file:
    'Creates a workspace file at fileName (e.g. files/Deck.pptx). Text/md/json/csv/html: pass full content (lean HTML only). Office pptx/docx/pdf: empty shell (no content) then workspace_file → edit_content. When not: never create_file images — use generate_image; never dump megabyte Arena/Figma HTML.',
  create_file_folder:
    'Optional folder stub. Prefer create_file with fileName like files/Apps/Page.html — folders are path prefixes and need no separate create.',
  workspace_file:
    'Declares an edit on an existing file. REQUIRED: operation, target={kind:"path", path:"files/..."}, title. Targeted HTML/text: operation=patch + search_replace (short live substring from read/grep). Does not write the body — call edit_content next round. When not: never operation=create / target.kind=new_file; never full update on large HTML (≥40KB).',
  download_to_workspace_file:
    'Downloads an http(s) URL into a workspace file. Pass url and path like files/Reports/data.csv. Private and link-local hosts are refused.',
  user_table:
    'Creates, reads, and updates workspace tables. Local ops include create, create_from_file, import_file, get, get_schema, rename, insert_row, batch_insert_rows, query_rows, update_row, add_column, delete. Table/column names must be snake_case identifiers (letters, digits, underscore) — put the human title in description. Prefer create_from_file / import_file with a files/…csv path for CSV loads (mode append|replace on import_file).',
  knowledge_base:
    'Manages knowledge bases (create/list/get/query/add_file/update/delete/connectors). add_file accepts files/ paths only — materialize uploads/ first; never a markdown transcript of a PDF. When not: do not VFS-read knowledgebases/connectors — use get_connector_schema.',
  open_resource:
    'Opens a workspace resource in the UI. REQUIRED: resources=[{type,id}] — for files you may pass path (e.g. files/Apps/Page.html) instead of id; Local resolves path→id. Use after create_file to show the new file.',
  materialize_file:
    'Copies uploads/... into durable files/... (same bytes/type). Required before function_execute, knowledge_base add_file, and durable HTML/office edits that must leave uploads/.',
  generate_image:
    'Generates an image from a text prompt (no workflow). Pass the full user request in prompt (keep variation counts). Optional outputs.files under files/.',
  search_online:
    'Live web search via Exa. Call FIRST for real-world factual/current questions — do not answer from memory. REQUIRED: query and toolTitle. Citation Q&A may use invoke_integration_tool exa_answer instead.',
  enrichment_run: 'Runs a one-off table enrichment lookup inline (no table/workflow required).',
  function_execute:
    'Runs Python or shell in the E2B sandbox (never javascript). Mount via inputs; save via outputs.files. Use capturedOutput for the user answer. When not: never for HTML inspect/rewrite or office PPTX/DOCX/PDF — use read/grep/workspace_file/edit_content.',
  manage_sandbox:
    'Creates, lists, edits, or deletes a persistent custom sandbox (add|edit|list|delete). Use add when function_execute needs a missing PyPI package or CLI; language=python. Pass the returned sandboxId to function_execute. Not for HTML or office file builds.',
  edit_content:
    'Writes the body after a prior-round workspace_file. REQUIRED: content. Office: JS with pre-initialized pptx/docx/pdf globals (no require/import). Never same batch as workspace_file.',
  deploy_chat:
    'Deploys or undeploys a workflow as a shareable chat interface. Performs the full workflow deploy plus chat surface setup. REQUIRED on deploy: workflowId, identifier (URL slug), title, versionName, versionDescription. Call get_block_outputs for outputConfigs (agent content path). Call diff_workflows(ref1: "live", ref2: "draft") when unsure what changed. Returns chatUrl on success — share that with the user.',
  get_block_outputs:
    'Lists block output paths for a workflow (use before deploy_chat outputConfigs to pick agent blockId + path, usually content).',
  diff_workflows:
    'Diffs draft vs live (or two versions) to summarize changes. Use before deploy_chat when versionDescription is required.',
  check_deployment_status: 'Returns whether a workflow is deployed and chat/API deployment status.',
  get_block_upstream_references:
    'Returns the exact output reference tags each block can use (e.g. <My Agent.content>). REQUIRED: blockIds (array of block UUIDs). Call before wiring inputs that consume upstream outputs.',
  rename_workflow: 'Renames a workflow. REQUIRED: workflowId and the new name.',
  move_workflow:
    'Moves workflows into a folder. REQUIRED: workflowIds (array). Omit folderId to move to the workspace root.',
  delete_workflow:
    'Permanently deletes workflows. REQUIRED: workflowIds (array). Destructive — only call when the user explicitly asked to delete, and name the workflows being deleted in your reply.',
  manage_folder:
    'Creates, renames, moves, or deletes workflow folders. Pass operation plus a VFS path (e.g. "workflows/Marketing") or folderId.',
  deploy_api:
    'Deploys or undeploys a workflow as an HTTP API endpoint. On deploy, versionName and versionDescription are REQUIRED (call diff_workflows(ref1: "live", ref2: "draft") when unsure what changed). Returns the endpoint and curl examples — share those with the user.',
  deploy_mcp:
    'Publishes a deployed workflow as a tool on a workspace MCP server. REQUIRED: serverId from list_workspace_mcp_servers (create one with create_workspace_mcp_server first when none exists).',
  redeploy:
    'Redeploys the current draft over an existing API deployment. REQUIRED: versionName and versionDescription.',
  load_deployment:
    'Loads a past deployment version (a version number or "live") into the draft workflow for inspection or rollback editing.',
  promote_to_live:
    'Promotes a numeric deployment version to live. REQUIRED: version as a number (find versions with get_deployment_log). Ask the user before promoting unless they explicitly requested it.',
  update_deployment_version:
    'Updates the name and/or description of an existing deployment version. REQUIRED: version (number, from get_deployment_log).',
  get_deployment_log:
    'Lists deployment versions for a workflow (version numbers, names, descriptions, timestamps). Use before promote_to_live or update_deployment_version.',
  list_workspace_mcp_servers: 'Lists workspace MCP servers (id, name, tools).',
  create_workspace_mcp_server:
    'Creates a workspace MCP server. REQUIRED: name. Optionally pass deployed workflowIds to publish as tools immediately.',
  update_workspace_mcp_server:
    'Updates a workspace MCP server name, description, or public visibility. REQUIRED: serverId.',
  delete_workspace_mcp_server:
    'Deletes a workspace MCP server. REQUIRED: serverId. Destructive — only call when the user explicitly asked.',
  manage_scheduled_task:
    'Creates, lists, gets, updates, or deletes scheduled tasks (recurring or one-time agent prompts). For create pass args {title, prompt, cron OR time, timezone?}; recurring -> cron, one-time -> time (ISO 8601).',
  complete_scheduled_task:
    'Marks an until_complete scheduled task as done so it stops firing. REQUIRED: jobId.',
  update_scheduled_task_history:
    'Records a concise summary of what a scheduled-task run accomplished. REQUIRED: jobId and summary.',
  get_scheduled_task_logs:
    'Fetches recent execution logs for a scheduled task. REQUIRED: jobId. Pass includeDetails: true for tool calls and outputs.',
  manage_credential:
    'Renames or deletes stored OAuth credentials (operation: rename | delete). Delete is destructive — only call when the user explicitly asked. Never exposes secret values.',
  oauth_get_auth_link:
    'Returns an OAuth connect link for a provider (e.g. google-email, slack) so the user can authorize it. Share the returned URL — never ask for an API key when an OAuth flow exists.',
  oauth_request_access:
    'Requests access to an OAuth provider connection owned by another workspace member.',
  generate_audio:
    'Generates speech (TTS), music, or sound effects from a text prompt — no workflow required. Uses hosted/workspace keys automatically. Save output with outputs.files under files/.',
  generate_video:
    'Generates a short video from a text prompt (and optional reference image) — no workflow required. Uses hosted/workspace keys automatically. Save output with outputs.files under files/.',
  ffmpeg:
    'Runs FFmpeg operations on workspace media files (trim, concat, convert, overlay_audio, mix_audio, scale_pad, extract_audio, thumbnail, probe, …). Mount inputs via inputs.files with exact VFS paths; save results with outputs.files.',
  delete_file:
    'Deletes workspace files by canonical VFS paths. REQUIRED: paths (array). Destructive — only call when the user explicitly asked.',
  rename_file:
    'Renames a workspace file in place. REQUIRED: path and newName (including extension). Use move_file to change folders.',
  move_file:
    'Moves workspace files into a folder. REQUIRED: paths (array). Omit destinationPath (or pass "files") for root.',
  list_file_folders:
    'Optional folder stub (often empty). When not: do not start HTML/office creates with folder listing — call create_file with files/<folder>/name.ext directly.',
  rename_file_folder:
    'Not available in Local Copilot yet — rename individual files with rename_file, or use the Files UI.',
  move_file_folder:
    'Not available in Local Copilot yet — move individual files with move_file, or use the Files UI.',
  delete_file_folder:
    'Not available in Local Copilot yet — delete individual files with delete_file when the user explicitly asked, or use the Files UI.',
  set_block_enabled:
    'Enables or disables a block in a workflow. REQUIRED: blockId and enabled (boolean). Pass workflowId on home chat.',
  set_global_workflow_variables:
    'Adds, edits, or deletes global workflow variables. Pass operations: [{ operation: add|edit|delete, name, type?, value? }].',
  get_deployed_workflow_state:
    'Returns the live/deployed workflow state (blocks, edges) for comparison with the draft.',
  list_workspaces: 'Lists workspaces the current user can access (id, name, permission).',
  manage_skill:
    'Adds, edits, lists, or deletes workspace agent skills (operation: add|edit|list|delete). After add/edit, users load them via load_user_skill.',
  manage_custom_tool:
    'Adds, edits, lists, or deletes custom code tools (operation: add|edit|list|delete). For add, pass OpenAI-style schema + JavaScript code body.',
  manage_mcp_connection:
    'Adds, edits, lists, or deletes MCP server connections used by agent blocks (operation: add|edit|list|delete). For add, pass config: { name, url, transport?, headers? }. Distinct from *_workspace_mcp_server deploy tools. Legacy name manage_mcp_tool is accepted.',
  generate_api_key:
    'Creates a workspace API key. REQUIRED: name (descriptive label). Returns the key once — share it carefully with the user.',
  restore_resource:
    'Restores an archived/deleted resource. REQUIRED: type (workflow|table|file|knowledgebase|folder|file_folder) and id.',
  get_platform_actions:
    'Lists available platform UI actions the agent can suggest or trigger (navigation and settings helpers).',
  user_memory:
    'Long-lived user preferences and facts across chats. Operations: add, search, delete, correct, list. Use add when the user says remember/prefer/always; search before assuming preferences; correct when they fix a remembered value. REQUIRED: operation. For add: key + value. For search: query. For delete/correct: key (correct also needs correct_value).',
}

/** Tools delegated to registered Mothership/copilot server handlers. */
export const MOTHERSHIP_DELEGATED_TOOL_NAMES = [
  'run_workflow',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
  'get_workflow_run_options',
  'query_logs',
  'get_workflow_data',
  'list_integration_tools',
  'read',
  'glob',
  'grep',
  'create_file',
  'create_file_folder',
  'workspace_file',
  'download_to_workspace_file',
  'user_table',
  'knowledge_base',
  'open_resource',
  'materialize_file',
  'generate_image',
  'search_online',
  'enrichment_run',
  'function_execute',
  'manage_sandbox',
  'edit_content',
  'deploy_chat',
  'get_block_outputs',
  'diff_workflows',
  'check_deployment_status',
  'get_block_upstream_references',
  'rename_workflow',
  'move_workflow',
  'delete_workflow',
  'manage_folder',
  'deploy_api',
  'deploy_mcp',
  'redeploy',
  'load_deployment',
  'promote_to_live',
  'update_deployment_version',
  'get_deployment_log',
  'list_workspace_mcp_servers',
  'create_workspace_mcp_server',
  'update_workspace_mcp_server',
  'delete_workspace_mcp_server',
  'manage_scheduled_task',
  'complete_scheduled_task',
  'update_scheduled_task_history',
  'get_scheduled_task_logs',
  'manage_credential',
  'oauth_get_auth_link',
  'oauth_request_access',
  'generate_audio',
  'generate_video',
  'ffmpeg',
  'delete_file',
  'rename_file',
  'move_file',
  'list_file_folders',
  'rename_file_folder',
  'move_file_folder',
  'delete_file_folder',
  'set_block_enabled',
  'set_global_workflow_variables',
  'get_deployed_workflow_state',
  'list_workspaces',
  'manage_skill',
  'manage_custom_tool',
  'manage_mcp_connection',
  'generate_api_key',
  'restore_resource',
  'get_platform_actions',
  'user_memory',
] as const

export type MothershipDelegatedToolName = (typeof MOTHERSHIP_DELEGATED_TOOL_NAMES)[number]

export const WORKFLOW_SCOPED_DELEGATED_TOOLS = new Set<MothershipDelegatedToolName>([
  'run_workflow',
  'run_workflow_until_block',
  'run_block',
  'run_from_block',
  'get_workflow_run_options',
  'get_workflow_data',
  'deploy_chat',
  'get_block_outputs',
  'diff_workflows',
  'check_deployment_status',
  'get_block_upstream_references',
  'rename_workflow',
  'deploy_api',
  'deploy_mcp',
  'redeploy',
  'load_deployment',
  'promote_to_live',
  'update_deployment_version',
  'get_deployment_log',
  'set_block_enabled',
  'set_global_workflow_variables',
  'get_deployed_workflow_state',
])

export function isWorkflowScopedDelegatedTool(toolName: string): boolean {
  return WORKFLOW_SCOPED_DELEGATED_TOOLS.has(toolName as MothershipDelegatedToolName)
}

/**
 * Whether the tool's generated JSON schema lists `workflowId` as a parameter.
 * Used so Local Copilot only pins a resolved workflow id onto args when the
 * payload contract accepts it — `open_resource` and other strict schemas reject
 * unknown keys and fail with "Unrecognized key: workflowId".
 */
export function delegatedToolSchemaAcceptsWorkflowId(toolName: string): boolean {
  const schema = TOOL_RUNTIME_SCHEMAS[toServerRegistryToolName(toolName)]?.parameters as
    | { properties?: Record<string, unknown> }
    | undefined
  return Boolean(schema?.properties && 'workflowId' in schema.properties)
}

/**
 * Pins a resolved workflow id onto delegated tool args when the tool accepts
 * it; strips a stray `workflowId` when the schema does not (e.g. open_resource).
 * Workflow-scoped tools still require a workflow id — callers must handle the
 * missing-id error when this returns `{ pinned: false, required: true }`.
 */
export function applyWorkflowIdToDelegatedArgs(params: {
  toolName: string
  args: Record<string, unknown>
  workflowId: string | undefined
}): { args: Record<string, unknown>; required: boolean; pinned: boolean } {
  const required = isWorkflowScopedDelegatedTool(params.toolName)
  const accepts = required || delegatedToolSchemaAcceptsWorkflowId(params.toolName)
  const args = { ...params.args }

  if (accepts) {
    if (params.workflowId) {
      args.workflowId = params.workflowId
      return { args, required, pinned: true }
    }
    return { args, required, pinned: false }
  }

  const { workflowId: _ignored, ...stripped } = args
  return { args: stripped, required: false, pinned: false }
}

export function isMothershipDelegatedTool(
  toolName: string
): toolName is MothershipDelegatedToolName {
  return (MOTHERSHIP_DELEGATED_TOOL_NAMES as readonly string[]).includes(toolName)
}

/**
 * Builds LLM tool definitions from generated schemas only — does not import
 * server tool handlers or register-handlers (those load on first execution).
 */
/**
 * Patches Cloud `manage_knowledge_base` parameters so Local Copilot advertises
 * list / delete / get_connector_schema and points connector config at the tool
 * instead of the unsupported `knowledgebases/connectors/*.json` VFS path.
 */
/**
 * Narrows Cloud `user_table` parameters to the Local-supported operation set
 * so the model does not pick import_file / create_from_file from the shared enum.
 */
export function patchUserTableToolParameters(
  baseParameters: Record<string, unknown>
): Record<string, unknown> {
  const existingProperties = (baseParameters.properties as Record<string, unknown>) ?? {}
  const operationProp = (existingProperties.operation as Record<string, unknown> | undefined) ?? {
    type: 'string',
  }
  const argsProp = (existingProperties.args as Record<string, unknown> | undefined) ?? {
    type: 'object',
  }
  const argsProperties = (argsProp.properties as Record<string, unknown> | undefined) ?? {}
  const nameProp = (argsProperties.name as Record<string, unknown> | undefined) ?? {
    type: 'string',
  }

  return {
    ...baseParameters,
    properties: {
      ...existingProperties,
      operation: {
        ...operationProp,
        type: 'string',
        description:
          'Local Copilot table operation. Use create_from_file / import_file with args.filePath under files/… for CSV/TSV loads. Use list (optional args.search) to find an existing table and its tbl_… id.',
        enum: [...LOCAL_USER_TABLE_OPERATIONS],
      },
      args: {
        ...argsProp,
        type: 'object',
        properties: {
          ...argsProperties,
          name: {
            ...nameProp,
            type: 'string',
            description:
              'Table name for create/rename: snake_case identifier matching ^[A-Za-z_][A-Za-z0-9_]*$ (e.g. casa_onboarding_questionnaire). Put the human title in description — spaces are not allowed in name.',
          },
        },
      },
    },
  }
}

export function patchKnowledgeBaseToolParameters(
  baseParameters: Record<string, unknown>
): Record<string, unknown> {
  const existingProperties = (baseParameters.properties as Record<string, unknown>) ?? {}
  const operationProp = (existingProperties.operation as Record<string, unknown> | undefined) ?? {
    type: 'string',
  }
  const existingEnum = Array.isArray(operationProp.enum)
    ? operationProp.enum.filter((value): value is string => typeof value === 'string')
    : []
  const operationEnum = [
    ...new Set([
      ...existingEnum,
      'list',
      'delete',
      'get_connector_schema',
      'create',
      'get',
      'query',
      'add_file',
      'update',
      'add_connector',
      'update_connector',
      'delete_connector',
      'sync_connector',
    ]),
  ]

  const knowledgeBaseIdProp = (existingProperties.knowledgeBaseId as
    | Record<string, unknown>
    | undefined) ?? { type: 'string' }
  const connectorTypeProp = (existingProperties.connectorType as
    | Record<string, unknown>
    | undefined) ?? { type: 'string' }
  const sourceConfigProp = (existingProperties.sourceConfig as
    | Record<string, unknown>
    | undefined) ?? { type: 'object' }

  return {
    ...baseParameters,
    properties: {
      ...existingProperties,
      operation: {
        ...operationProp,
        type: 'string',
        description:
          'Operation to perform. Use list to recover knowledge base ids by name; get_connector_schema before add_connector; delete only on explicit user request.',
        enum: operationEnum,
      },
      knowledgeBaseId: {
        ...knowledgeBaseIdProp,
        type: 'string',
        description:
          'Knowledge base ID (required for get, query, add_file, update, delete, add_connector, list_tags, …). After create, reuse data.id — or call list / search if it was cleared from context.',
      },
      knowledgeBaseIds: {
        type: 'array',
        description: 'Knowledge base IDs for batch delete.',
        items: { type: 'string' },
      },
      query: {
        type: 'string',
        description:
          'Natural-language question for query. Send this with knowledgeBaseId (the id returned as data.id from create).',
      },
      topK: {
        type: 'number',
        description: 'How many query chunks to return (1-100, default 5).',
      },
      search: {
        type: 'string',
        description: 'Optional name filter for list (case-insensitive substring).',
      },
      limit: {
        type: 'number',
        description: 'Max rows for list (default 50).',
      },
      connectorType: {
        ...connectorTypeProp,
        type: 'string',
        description:
          "Connector type from the registry (e.g. 'google_drive', 'notion', 'confluence'). Required for get_connector_schema and add_connector. Call get_connector_schema first — do not read knowledgebases/connectors via VFS.",
      },
      sourceConfig: {
        ...sourceConfigProp,
        type: 'object',
        description:
          'Connector-specific configuration matching configFields from get_connector_schema (e.g. google_drive folderId).',
      },
      filePaths: {
        ...((existingProperties.filePaths as Record<string, unknown> | undefined) ?? {
          type: 'array',
        }),
        type: 'array',
        description:
          'Canonical files/ paths to ingest as themselves for add_file, e.g. ["files/Docs/handbook.pdf"]. Not uploads/ paths. Do not substitute a markdown extract of a PDF or DOCX.',
        items: { type: 'string' },
      },
    },
  }
}

export function buildMothershipDelegatedToolDefinitions(): LocalCopilotToolDefinition[] {
  return MOTHERSHIP_DELEGATED_TOOL_NAMES.map((name) => {
    // Arena leaf names (create_file) share Cloud JSON schemas (create_empty_file).
    const schema = TOOL_RUNTIME_SCHEMAS[toServerRegistryToolName(name)]?.parameters
    const baseParameters = (schema ?? {
      type: 'object',
      properties: {},
      additionalProperties: false,
    }) as Record<string, unknown>

    let parameters = baseParameters

    // Cloud dropped `deploy_mcp` from generated schemas; Arena still advertises it.
    if (name === 'deploy_mcp') {
      parameters = {
        type: 'object',
        additionalProperties: false,
        properties: {
          serverId: {
            type: 'string',
            description:
              'Required: server ID from list_workspace_mcp_servers (create one with create_workspace_mcp_server first when none exists).',
          },
          workflowId: {
            type: 'string',
            description: 'Workflow ID to publish (defaults to the current workflow in context).',
          },
          action: {
            type: 'string',
            enum: ['deploy', 'undeploy'],
            description:
              'Whether to publish or unpublish the workflow as an MCP tool. Default: deploy.',
          },
          toolName: {
            type: 'string',
            description: 'Optional MCP tool name override (defaults to the workflow name).',
          },
          toolDescription: {
            type: 'string',
            description: 'Optional MCP tool description override.',
          },
          parameterDescriptions: {
            type: 'array',
            description:
              'Optional per-parameter description overlays as [{ name, description }] for the published tool schema.',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
        required: ['serverId'],
      }
    }

    // Cloud catalog omits list/delete/get_connector_schema from the operation enum
    // even though the server handler supports them — advertise the full Arena surface.
    if (name === 'knowledge_base' && baseParameters.type === 'object') {
      parameters = patchKnowledgeBaseToolParameters(baseParameters)
    }

    if (name === 'download_to_workspace_file') {
      parameters = {
        type: 'object',
        additionalProperties: false,
        properties: {
          url: {
            type: 'string',
            description: 'http(s) URL to download. Private and link-local hosts are refused.',
          },
          path: {
            type: 'string',
            description:
              'Workspace destination, e.g. files/Reports/data.csv. Omit to use files/<filename from the URL>.',
          },
          fileName: {
            type: 'string',
            description: 'File name used when path is omitted or is a files/ folder.',
          },
        },
        required: ['url'],
      }
    }
    // Cloud advertises import_file / create_from_file; Local does not implement them yet.
    // Narrow Cloud's full operation enum to the Local-supported set (incl. CSV import).
    if (name === 'user_table' && baseParameters.type === 'object') {
      parameters = patchUserTableToolParameters(baseParameters)
    }

    if (name === 'create_file' && baseParameters.type === 'object') {
      const existingProperties = (baseParameters.properties as Record<string, unknown>) ?? {}
      const fileNameProp = existingProperties.fileName as Record<string, unknown> | undefined
      const properties = {
        ...existingProperties,
        fileName: {
          ...(fileNameProp ?? { type: 'string' }),
          description:
            'Preferred workspace VFS path or filename (e.g. "files/Deck.pptx"). Use this for new files instead of nested outputs.',
        },
        content: {
          type: 'string',
          description:
            'Full file body for text files (.md, .txt, .json, .csv, .html). Required when creating markdown or text content. Omit for pptx/docx/pdf empty shells.',
        },
      }
      parameters = { ...baseParameters, properties }
    }

    if (
      (name === 'function_execute' || name === 'manage_sandbox') &&
      baseParameters.type === 'object'
    ) {
      const existingProperties = (baseParameters.properties as Record<string, unknown>) ?? {}
      const languageProp = existingProperties.language as Record<string, unknown> | undefined
      if (languageProp) {
        const isManageSandbox = name === 'manage_sandbox'
        parameters = {
          ...parameters,
          properties: {
            ...existingProperties,
            language: {
              ...languageProp,
              description: isManageSandbox
                ? 'Dependency language. Arena Copilot Mothership template supports python (PyPI) only.'
                : 'Execution language. Arena Copilot Mothership template supports python and shell (not javascript).',
              enum: isManageSandbox ? ['python'] : ['python', 'shell'],
            },
          },
        }
      }
    }

    return {
      name,
      description: DELEGATED_TOOL_DESCRIPTIONS[name] ?? name,
      parameters,
    }
  })
}
