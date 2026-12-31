import { z } from 'zod'
import {
  REQUIREMENT_IDS,
  requirementExampleSchema,
  requirementsChecklistSchema,
} from '@/lib/agent-builder/requirements'
import { agentSpecSchema } from '@/lib/agent-builder/spec'
import { AGENT_BUILDER_STALE_STEPS } from '@/lib/agent-builder/stale-step'
import { workspaceIdSchema } from '@/lib/api/contracts/primitives'
import { defineRouteContract } from '@/lib/api/contracts/types'

const agentBuilderStaleStepSchema = z.enum(AGENT_BUILDER_STALE_STEPS)

const agentBuilderIdParamsSchema = z.object({
  agentId: z.string().min(1, 'Agent ID is required'),
})

const agentBuilderPayloadSchema = z.object({
  workspaceId: workspaceIdSchema,
  agentName: z
    .string()
    .trim()
    .min(1, 'Agent name is required')
    .max(200, 'Agent name must be 200 characters or fewer'),
  goals: z
    .string()
    .trim()
    .min(1, 'Goal description is required')
    .max(10_000, 'Goal description must be 10,000 characters or fewer'),
})

const listAgentBuildersQuerySchema = z.object({
  workspaceId: workspaceIdSchema,
})

const agentBuilderUiSpecSchema = z
  .object({
    root: z.string().min(1),
    elements: z.record(z.string(), z.unknown()),
    state: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough()

const agentBuilderUiResultSchema = z.object({
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
  generatedAt: z.string(),
  slots: z.record(z.string(), z.unknown()).optional(),
  version: z.number().int().optional(),
  specRevision: z.number().int().optional(),
  compilerVersion: z.number().int().optional(),
})

const agentBuilderRecordSchema = z.object({
  id: z.string(),
  agentName: z.string(),
  goals: z.string(),
  status: z.string(),
  currentStage: z.string(),
  conversationId: z.string().nullable().optional(),
  prdPath: z.string().nullable().optional(),
  workflowId: z.string().nullable().optional(),
  requiredTools: z.array(z.string()).nullable().optional(),
  deployResult: z
    .object({
      apiKeyId: z.string(),
      apiKeyName: z.string(),
      deploymentVersion: z.number().nullable(),
      curlCommand: z.string(),
      executeStatus: z.number(),
      responseFilePath: z.string(),
      responseFileName: z.string(),
      error: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  /**
   * One deployed endpoint per spec workflow, named by spec workflow id, main workflow first.
   * `curlCommand` is present only when the old browser run path is on.
   */
  appEndpoints: z
    .array(
      z.object({
        name: z.string(),
        stream: z.boolean(),
        includeSteps: z.boolean(),
        selectedOutputs: z.array(z.string()),
        sections: z.array(z.unknown()),
        curlCommand: z.string().optional(),
      })
    )
    .optional(),
  /** `server` runs through the signed-in route. `direct` is the old browser curl path. */
  appRunPath: z.enum(['server', 'direct']).optional(),
  uiResult: agentBuilderUiResultSchema.nullable().optional(),
  staleFromStep: agentBuilderStaleStepSchema.nullable().optional(),
  /** Last workflow build; `failed` also covers a build whose lease ran out. */
  buildStatus: z.enum(['building', 'succeeded', 'failed']).nullable().optional(),
  buildError: z.string().nullable().optional(),
  /** A background agent's schedule is live: its workflow has the Schedule and delivery blocks. */
  scheduleEnabled: z.boolean().optional(),
  /** A test run is saved, so the builder can reopen on the Test step. */
  hasTestResults: z.boolean().optional(),
  userId: z.string(),
  workspaceId: z.string(),
  createdBy: z.string(),
  createdTs: z.string(),
})

const agentBuilderSingleResponseSchema = z.object({
  agent: agentBuilderRecordSchema,
})

const listAgentBuildersResponseSchema = z.object({
  agents: z.array(agentBuilderRecordSchema),
})

const agentBuilderChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  text: z.string(),
  thinking: z.string().optional(),
  questions: z.array(z.string()).optional(),
  readyForPrd: z.boolean().optional(),
  createdAt: z.string(),
})

const agentBuilderChatBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  message: z.string().trim().max(10_000).optional(),
})

const getAgentBuilderChatResponseSchema = z.object({
  conversationId: z.string().nullable(),
  currentStage: z.string(),
  messages: z.array(agentBuilderChatMessageSchema),
  readyForPrd: z.boolean(),
  /** The requirements checklist from the last clarify turn; null until one is assessed. */
  requirements: requirementsChecklistSchema.nullable().optional(),
  /** Set when the checklist could not be refreshed and the saved one is shown instead. */
  requirementsError: z.string().nullable().optional(),
})

const postAgentBuilderChatResponseSchema = z.object({
  conversationId: z.string(),
  currentStage: z.string(),
  assistantMessage: z.string(),
  questions: z.array(z.string()),
  readyForPrd: z.boolean(),
  messages: z.array(agentBuilderChatMessageSchema),
})

export type CreateAgentBuilderBody = z.input<typeof agentBuilderPayloadSchema>
export type UpdateAgentBuilderBody = z.input<typeof agentBuilderPayloadSchema>
export type AgentBuilderChatBody = z.input<typeof agentBuilderChatBodySchema>

export const listAgentBuildersContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder',
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: listAgentBuildersResponseSchema },
})

export const createAgentBuilderContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder',
  body: agentBuilderPayloadSchema,
  response: { mode: 'json', schema: agentBuilderSingleResponseSchema },
})

export const getAgentBuilderContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: agentBuilderSingleResponseSchema },
})

export const updateAgentBuilderContract = defineRouteContract({
  method: 'PATCH',
  path: '/api/agent-builder/[agentId]',
  params: agentBuilderIdParamsSchema,
  body: agentBuilderPayloadSchema,
  response: { mode: 'json', schema: agentBuilderSingleResponseSchema },
})

const deleteAgentBuilderResponseSchema = z.object({
  deleted: z.boolean(),
  id: z.string(),
})

export const deleteAgentBuilderContract = defineRouteContract({
  method: 'DELETE',
  path: '/api/agent-builder/[agentId]',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: deleteAgentBuilderResponseSchema },
})

export const getAgentBuilderChatContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/chat',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderChatResponseSchema },
})

export const postAgentBuilderChatContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/chat',
  params: agentBuilderIdParamsSchema,
  body: agentBuilderChatBodySchema,
  response: { mode: 'json', schema: postAgentBuilderChatResponseSchema },
})

const saveAgentBuilderRequirementExamplesBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  examples: z.array(requirementExampleSchema).min(2).max(3),
})

const saveAgentBuilderRequirementExamplesResponseSchema = z.object({
  requirements: requirementsChecklistSchema,
  readyForPrd: z.boolean(),
  recap: z.string(),
})

export const saveAgentBuilderRequirementExamplesContract = defineRouteContract({
  method: 'PUT',
  path: '/api/agent-builder/[agentId]/requirements',
  params: agentBuilderIdParamsSchema,
  body: saveAgentBuilderRequirementExamplesBodySchema,
  response: { mode: 'json', schema: saveAgentBuilderRequirementExamplesResponseSchema },
})

const generateAgentBuilderRequirementExamplesBodySchema = z.object({
  workspaceId: workspaceIdSchema,
})

const generateAgentBuilderRequirementExamplesResponseSchema = z.object({
  examples: z.array(requirementExampleSchema).min(2).max(3),
})

export const generateAgentBuilderRequirementExamplesContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/requirements/examples',
  params: agentBuilderIdParamsSchema,
  body: generateAgentBuilderRequirementExamplesBodySchema,
  response: { mode: 'json', schema: generateAgentBuilderRequirementExamplesResponseSchema },
})

const generateAgentBuilderPrdBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  /** Skip the saved-PRD shortcut and write a new PRD from the current goal and conversation. */
  regenerate: z.boolean().optional(),
  /** Use the proposed default for each open item that may be defaulted. */
  acceptDefaults: z.boolean().optional(),
})

/** The 409 body when the conversation has not settled every required decision yet. */
export const agentBuilderRequirementsGapSchema = z.object({
  error: z.string(),
  missing: z.array(
    z.object({
      id: z.enum(REQUIREMENT_IDS),
      label: z.string(),
      proposedDefault: z.string().optional(),
    })
  ),
})

const getAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string().nullable(),
  fileName: z.string().nullable(),
  content: z.string().nullable(),
})

const generateAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string(),
  fileId: z.string(),
  fileName: z.string(),
  content: z.string(),
  status: z.string(),
  currentStage: z.string(),
})

export const getAgentBuilderPrdContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/prd',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderPrdResponseSchema },
})

export const generateAgentBuilderPrdContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/prd',
  params: agentBuilderIdParamsSchema,
  body: generateAgentBuilderPrdBodySchema,
  response: { mode: 'json', schema: generateAgentBuilderPrdResponseSchema },
})

const updateAgentBuilderPrdBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  content: z.string().min(1, 'PRD content cannot be empty'),
})

const updateAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string(),
  fileName: z.string(),
  content: z.string(),
})

export const updateAgentBuilderPrdContract = defineRouteContract({
  method: 'PATCH',
  path: '/api/agent-builder/[agentId]/prd',
  params: agentBuilderIdParamsSchema,
  body: updateAgentBuilderPrdBodySchema,
  response: { mode: 'json', schema: updateAgentBuilderPrdResponseSchema },
})

const createAgentBuilderWorkflowBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  fix: z.boolean().optional(),
  /** Edit the saved workflow in place so it matches the current PRD. */
  updateFromPrd: z.boolean().optional(),
  errorContext: z.string().max(10_000).optional(),
  prdContent: z.string().max(2_000_000).optional(),
})

const createAgentBuilderWorkflowResponseSchema = z.object({
  workflowId: z.string(),
  workflowName: z.string(),
  status: z.string(),
  currentStage: z.string(),
  summary: z.string(),
})

export const createAgentBuilderWorkflowContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/workflow',
  params: agentBuilderIdParamsSchema,
  body: createAgentBuilderWorkflowBodySchema,
  response: { mode: 'json', schema: createAgentBuilderWorkflowResponseSchema },
})

const agentBuilderToolItemSchema = z.object({
  id: z.string(),
  blockType: z.string(),
  name: z.string(),
  description: z.string(),
  authType: z.enum(['oauth', 'service_account', 'api_key', 'none']),
  providerId: z.string().optional(),
  connected: z.boolean(),
  /** Accounts the user can pick when more than one matches this tool. */
  accounts: z.array(z.object({ id: z.string(), displayName: z.string() })).optional(),
  chosenAccountId: z.string().nullable().optional(),
})

const agentBuilderRequiredApiSchema = z.object({
  name: z.string(),
  method: z.string(),
  endpoint: z.string(),
  authType: z.string(),
  description: z.string(),
})

const getAgentBuilderToolsResponseSchema = z.object({
  workflowId: z.string().nullable(),
  tools: z.array(agentBuilderToolItemSchema),
  requiredApis: z.array(agentBuilderRequiredApiSchema),
  allConnected: z.boolean(),
  staleFromStep: agentBuilderStaleStepSchema.nullable(),
})

const deployAndTestAgentBuilderBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  /**
   * When true, redeploy and re-execute even if a successful result is already
   * saved, then overwrite `deployResult` in the database.
   */
  regenerate: z.boolean().optional(),
})

const agentBuilderLinkedWorkflowResultSchema = z.object({
  workflowId: z.string(),
  workflowName: z.string(),
  error: z.string().nullable(),
  apiKeyId: z.string().nullable(),
  apiKeyName: z.string().nullable(),
  deploymentVersion: z.number().nullable(),
  curlCommand: z.string().nullable(),
  executeStatus: z.number().nullable(),
  responseFilePath: z.string().nullable(),
  responseFileName: z.string().nullable(),
  responseBody: z.string(),
  /** Where the run's output breaks the spec's declared output; empty when it matches. */
  outputIssues: z.array(z.string()).optional(),
})

const deployAndTestAgentBuilderResponseSchema = z.object({
  workflowId: z.string(),
  deploymentVersion: z.number().nullable(),
  apiKeyId: z.string(),
  apiKeyName: z.string(),
  curlCommand: z.string(),
  executeStatus: z.number(),
  responseFilePath: z.string(),
  responseFileName: z.string(),
  responseBody: z.string(),
  /** Why the main workflow did not deploy or run; the linked results are still reported. */
  error: z.string().nullable().optional(),
  /** Why the deploy sample was skipped, such as a missing real value. */
  skipReason: z.string().nullable().optional(),
  /** Where the run's output breaks the spec's declared output; empty when it matches. */
  outputIssues: z.array(z.string()).optional(),
  linkedWorkflows: z.array(agentBuilderLinkedWorkflowResultSchema),
  status: z.string(),
  currentStage: z.string(),
})

const getAgentBuilderToolsQuerySchema = z.object({
  workspaceId: workspaceIdSchema,
  /**
   * When `true`, re-extract required tools from the current PRD and overwrite
   * the saved `requiredTools` list. Use after PRD edits that add or drop tools.
   * When omitted or `false`, return the saved list with fresh connection status.
   */
  refresh: z.enum(['true', 'false']).optional(),
})

export const getAgentBuilderToolsContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/tools',
  params: agentBuilderIdParamsSchema,
  query: getAgentBuilderToolsQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderToolsResponseSchema },
})

const saveAgentBuilderToolSecretBodySchema = z
  .object({
    workspaceId: workspaceIdSchema,
    blockType: z.string().trim().min(1),
    apiKey: z.string().trim().min(1, 'API key is required').optional(),
    credentialId: z.string().trim().min(1).optional(),
  })
  .refine((body) => Boolean(body.apiKey) !== Boolean(body.credentialId), {
    message: 'Send either an API key or an account.',
  })

const saveAgentBuilderToolSecretResponseSchema = z.object({
  blockType: z.string(),
  connected: z.literal(true),
})

export const saveAgentBuilderToolSecretContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/tools',
  params: agentBuilderIdParamsSchema,
  body: saveAgentBuilderToolSecretBodySchema,
  response: { mode: 'json', schema: saveAgentBuilderToolSecretResponseSchema },
})

const getDeployAndTestAgentBuilderResponseSchema = z.object({
  result: deployAndTestAgentBuilderResponseSchema.nullable(),
})

export const getDeployAndTestAgentBuilderContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/deploy-and-test',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getDeployAndTestAgentBuilderResponseSchema },
})

export const deployAndTestAgentBuilderContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/deploy-and-test',
  params: agentBuilderIdParamsSchema,
  body: deployAndTestAgentBuilderBodySchema,
  response: { mode: 'json', schema: deployAndTestAgentBuilderResponseSchema },
})

const setAgentBuilderScheduleBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  enabled: z.boolean(),
})

const setAgentBuilderScheduleResponseSchema = z.object({
  enabled: z.boolean(),
  /** When the agent runs, in plain language. */
  schedule: z.string(),
  deploymentVersion: z.number().nullable(),
})

const getAgentBuilderScheduleResponseSchema = z.object({
  enabled: z.boolean(),
  schedule: z.string(),
  delivery: z.string().nullable(),
  failureDelivery: z.string().nullable(),
  nextRunAt: z.string().nullable(),
  runs: z.array(
    z.object({
      executionId: z.string(),
      status: z.string(),
      trigger: z.string(),
      startedAt: z.string(),
      durationMs: z.number().nullable(),
    })
  ),
  latestResult: z.unknown().nullable(),
})

export const getAgentBuilderScheduleContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/schedule',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderScheduleResponseSchema },
})

export const setAgentBuilderScheduleContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/schedule',
  params: agentBuilderIdParamsSchema,
  body: setAgentBuilderScheduleBodySchema,
  response: { mode: 'json', schema: setAgentBuilderScheduleResponseSchema },
})

const generateAgentBuilderTestCasesBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  /** Later stages with tools the user confirmed for this run. */
  confirmStageIds: z.array(z.string()).max(6).optional(),
  /** Values for later-stage inputs, keyed by stage id. */
  stageInputs: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
})

const agentBuilderTestCaseItemSchema = z.object({
  index: z.number(),
  title: z.string(),
  description: z.string(),
  inputPayload: z.string(),
  statusCode: z.number(),
  outputBody: z.string(),
  inputFilePath: z.string(),
  outputFilePath: z.string(),
  /** Set for spec examples: pass when the output matches the schema and the expectation. */
  verdict: z.enum(['pass', 'fail', 'not-judged']).optional(),
  reason: z.string().optional(),
  failureKind: z.enum(['http', 'schema', 'expectation']).optional(),
  /** Position in `spec.examples` of the example this case ran. Absent for a pre-spec agent. */
  exampleIndex: z.number().int().min(0).optional(),
  source: z.enum(['example', 'generated']).optional(),
  /** `needs-input`: not run, because an input needs pasted text, a real link, or a file from the user. */
  status: z.enum(['ran', 'needs-input']).optional(),
  missingInputs: z.array(z.string()).optional(),
  heldReason: z.string().optional(),
})

const agentBuilderLaterStageSchema = z.object({
  stageId: z.string(),
  title: z.string(),
  inputPayload: z.string(),
  statusCode: z.number(),
  outputBody: z.string(),
  inputFilePath: z.string(),
  outputFilePath: z.string(),
  verdict: z.enum(['pass', 'fail', 'not-judged']).optional(),
  reason: z.string().optional(),
  failureKind: z.enum(['http', 'schema', 'expectation']).optional(),
  status: z.enum(['ran', 'needs-input', 'needs-confirm']).optional(),
  missingInputs: z.array(z.string()).optional(),
  heldReason: z.string().optional(),
  workflowId: z.string().optional(),
})

const generateAgentBuilderTestCasesResponseSchema = z.object({
  docFilePath: z.string(),
  docFileName: z.string(),
  docContent: z.string(),
  /** Workspace Files folder for files the user gives test cases. */
  inputFolderId: z.string().optional(),
  testCases: z.array(agentBuilderTestCaseItemSchema),
  laterStages: z.array(agentBuilderLaterStageSchema).optional(),
  stageInputs: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
  confirmedStageIds: z.array(z.string()).optional(),
  /** Outcome of the capped repair pass after unexpected failures. */
  repair: z
    .object({
      attempted: z.boolean(),
      skippedReason: z.string().nullable(),
      editCount: z.number().int().min(0),
      runCount: z.number().int().min(0),
      abortedReason: z.string().nullable(),
      redeployed: z.boolean(),
      leftoverFailures: z.number().int().min(0),
    })
    .optional(),
})

export type AgentBuilderTestCasesResult = z.infer<
  typeof generateAgentBuilderTestCasesResponseSchema
>
export type AgentBuilderTestCase = AgentBuilderTestCasesResult['testCases'][number]
export type AgentBuilderLaterStage = NonNullable<AgentBuilderTestCasesResult['laterStages']>[number]

const getAgentBuilderTestCasesResponseSchema = z.object({
  result: generateAgentBuilderTestCasesResponseSchema.nullable(),
})

export const getAgentBuilderTestCasesContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/test-cases',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderTestCasesResponseSchema },
})

export const generateAgentBuilderTestCasesContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/test-cases',
  params: agentBuilderIdParamsSchema,
  body: generateAgentBuilderTestCasesBodySchema,
  response: { mode: 'json', schema: generateAgentBuilderTestCasesResponseSchema },
})

const updateAgentBuilderTestCaseBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  exampleIndex: z.number().int().min(0).max(9),
  input: z.record(z.string(), z.unknown()),
  expectation: z.string().trim().min(1).max(4_000),
  /** The spec revision the Test step loaded. A stale revision is refused with 409. */
  expectedRevision: z.number().int().min(0),
  confirmStageIds: z.array(z.string()).max(6).optional(),
  stageInputs: z.record(z.string(), z.record(z.string(), z.unknown())).optional(),
})

const updateAgentBuilderTestCaseResponseSchema = z.object({
  result: generateAgentBuilderTestCasesResponseSchema.nullable(),
  revision: z.number().int().min(0),
  /** Links that did not answer; when any are listed nothing was saved or run. */
  linkIssues: z.array(z.object({ field: z.string(), message: z.string() })),
})

export type UpdateAgentBuilderTestCaseBody = z.input<typeof updateAgentBuilderTestCaseBodySchema>

export const updateAgentBuilderTestCaseContract = defineRouteContract({
  method: 'PATCH',
  path: '/api/agent-builder/[agentId]/test-cases',
  params: agentBuilderIdParamsSchema,
  body: updateAgentBuilderTestCaseBodySchema,
  response: { mode: 'json', schema: updateAgentBuilderTestCaseResponseSchema },
})

const agentBuilderSpecResponseSchema = z.object({
  spec: agentSpecSchema.nullable(),
  revision: z.number().int().min(0),
  prdMarkdown: z.string().nullable(),
  staleFromStep: agentBuilderStaleStepSchema.nullable(),
})

const updateAgentBuilderSpecBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  spec: agentSpecSchema,
  /** The revision the editor loaded. A stale revision is refused with 409. */
  expectedRevision: z.number().int().min(0),
})

export const getAgentBuilderSpecContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/spec',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: agentBuilderSpecResponseSchema },
})

export const updateAgentBuilderSpecContract = defineRouteContract({
  method: 'PUT',
  path: '/api/agent-builder/[agentId]/spec',
  params: agentBuilderIdParamsSchema,
  body: updateAgentBuilderSpecBodySchema,
  response: { mode: 'json', schema: agentBuilderSpecResponseSchema },
})

const saveAgentBuilderUiBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
})

const getAgentBuilderUiResponseSchema = z.object({
  result: agentBuilderUiResultSchema.nullable(),
})

export type AgentBuilderUiResult = z.infer<typeof agentBuilderUiResultSchema>
export type SaveAgentBuilderUiBody = z.input<typeof saveAgentBuilderUiBodySchema>

export const getAgentBuilderUiContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/ui',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderUiResponseSchema },
})

export const saveAgentBuilderUiContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/ui',
  params: agentBuilderIdParamsSchema,
  body: saveAgentBuilderUiBodySchema,
  response: { mode: 'json', schema: getAgentBuilderUiResponseSchema },
})

/** How far a UI revision reaches: colors, copy and shown fields, result layout, or the agent's data. */
const AGENT_UI_REVISION_TIERS = ['theme', 'slots', 'layout', 'template', 'data', 'none'] as const
export type AgentUiRevisionTier = (typeof AGENT_UI_REVISION_TIERS)[number]

const compileAgentBuilderUiBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  /** Ask for fresh copy instead of keeping the saved titles and labels. */
  refillCopy: z.boolean().default(false),
})

export const runAgentBuilderAppContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/run',
  params: agentBuilderIdParamsSchema,
  query: z.object({
    workspaceId: workspaceIdSchema,
    endpoint: z.string().optional(),
  }),
  body: z.record(z.string(), z.unknown()),
  response: { mode: 'binary' },
})

const agentBuilderChatHistorySchema = z.object({
  conversations: z.array(z.unknown()),
  messages: z.array(z.unknown()),
})

export const getAgentBuilderChatHistoryContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/chat-history',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: agentBuilderChatHistorySchema },
})

export const saveAgentBuilderChatHistoryContract = defineRouteContract({
  method: 'PUT',
  path: '/api/agent-builder/[agentId]/chat-history',
  params: agentBuilderIdParamsSchema,
  body: z.object({
    workspaceId: workspaceIdSchema,
    conversations: z.array(z.unknown()).max(200),
    messages: z.array(z.unknown()).max(2_000),
  }),
  response: { mode: 'json', schema: agentBuilderChatHistorySchema },
})

export const compileAgentBuilderUiContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/ui/compile',
  params: agentBuilderIdParamsSchema,
  body: compileAgentBuilderUiBodySchema,
  response: {
    mode: 'json',
    schema: z.object({ result: agentBuilderUiResultSchema }),
  },
})

const agentBuilderUiChatTurnSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2_000),
})

const reviseAgentBuilderUiBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  message: z.string().trim().min(1, 'Describe the change').max(2_000),
  history: z.array(agentBuilderUiChatTurnSchema).max(8).default([]),
  /** The UI version on screen. A revision against an older version is refused with 409. */
  baseVersion: z.number().int().min(1),
})

const reviseAgentBuilderUiResponseSchema = z.object({
  result: agentBuilderUiResultSchema.nullable(),
  tier: z.enum(AGENT_UI_REVISION_TIERS),
  reply: z.string(),
  changedSlots: z.array(z.string()),
  droppedSlots: z.array(z.string()),
  issues: z.array(z.string()),
  proposal: z.object({ spec: agentSpecSchema, summary: z.string() }).nullable(),
})

export const reviseAgentBuilderUiContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/ui/revise',
  params: agentBuilderIdParamsSchema,
  body: reviseAgentBuilderUiBodySchema,
  response: { mode: 'json', schema: reviseAgentBuilderUiResponseSchema },
})

const agentBuilderUiVersionSchema = z.object({
  version: z.number().int(),
  tier: z.string(),
  layout: z.string().nullable(),
  request: z.string().nullable(),
  reply: z.string().nullable(),
  specRevision: z.number().int().nullable(),
  createdAt: z.string(),
})

export type AgentBuilderUiVersion = z.infer<typeof agentBuilderUiVersionSchema>

export const listAgentBuilderUiVersionsContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/ui/versions',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: {
    mode: 'json',
    schema: z.object({ versions: z.array(agentBuilderUiVersionSchema) }),
  },
})

export const restoreAgentBuilderUiVersionContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/ui/versions',
  params: agentBuilderIdParamsSchema,
  body: z.object({ workspaceId: workspaceIdSchema, version: z.number().int().min(1) }),
  response: {
    mode: 'json',
    schema: z.object({ result: agentBuilderUiResultSchema }),
  },
})
