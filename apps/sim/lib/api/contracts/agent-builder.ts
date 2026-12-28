import { z } from 'zod'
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

const agentBuilderUiHarnessCaseSchema = z.object({
  title: z.string(),
  invalid: z.boolean(),
  passed: z.boolean(),
  apiFailed: z.boolean(),
  issues: z.array(z.string()),
})

const agentBuilderUiResultSchema = z.object({
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
  generatedAt: z.string(),
  harnessResults: z.array(agentBuilderUiHarnessCaseSchema).optional(),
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
  workflowIds: z.array(z.string()).nullable().optional(),
  workflows: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
      })
    )
    .optional(),
  needsWorkflowRepair: z.boolean().optional(),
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
      linkedWorkflows: z
        .array(
          z.object({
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
          })
        )
        .optional(),
    })
    .nullable()
    .optional(),
  uiResult: agentBuilderUiResultSchema.nullable().optional(),
  staleFromStep: agentBuilderStaleStepSchema.nullable().optional(),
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

const generateAgentBuilderPrdBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  /** Skip the saved-PRD shortcut and write a new PRD from the current goal and conversation. */
  regenerate: z.boolean().optional(),
})

const getAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string().nullable(),
  fileName: z.string().nullable(),
  content: z.string().nullable(),
  confirmed: z.boolean().optional(),
  fingerprint: z.string().nullable().optional(),
})

const generateAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string(),
  fileId: z.string(),
  fileName: z.string(),
  content: z.string(),
  status: z.string(),
  currentStage: z.string(),
  confirmed: z.boolean().optional(),
  fingerprint: z.string().optional(),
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

const updateAgentBuilderPrdBodySchema = z
  .object({
    workspaceId: workspaceIdSchema,
    content: z.string().min(1, 'PRD content cannot be empty').optional(),
    confirm: z.boolean().optional(),
  })
  .refine((body) => body.confirm === true || Boolean(body.content), {
    message: 'PRD content or confirm is required',
  })

const updateAgentBuilderPrdResponseSchema = z.object({
  prdPath: z.string(),
  fileName: z.string(),
  content: z.string(),
  confirmed: z.boolean().optional(),
  fingerprint: z.string().optional(),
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

const saveAgentBuilderToolSecretBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  blockType: z.string().trim().min(1),
  apiKey: z.string().trim().min(1, 'API key is required'),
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

const generateAgentBuilderTestCasesBodySchema = z.object({
  workspaceId: workspaceIdSchema,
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
  workflowId: z.string().optional(),
  workflowName: z.string().optional(),
  status: z.enum(['ran', 'needs-input']).optional(),
  missingInputs: z
    .array(
      z.union([
        z.string(),
        z.object({
          name: z.string(),
          kind: z.enum(['url', 'files']),
        }),
      ])
    )
    .optional(),
  lockedInputs: z.array(z.string()).optional(),
  passed: z.boolean().optional(),
  error: z.string().nullable().optional(),
  fixAttempted: z.boolean().optional(),
  expectedFailure: z.boolean().optional(),
  expectedStatus: z.enum(['2xx', 'non-2xx']).optional(),
  expectedResult: z.string().optional(),
})

const agentBuilderHarnessReportSchema = z.object({
  passed: z.number(),
  failed: z.number(),
  capReached: z.boolean(),
  fixRounds: z.number(),
  leftover: z.array(
    z.object({
      index: z.number(),
      title: z.string(),
      error: z.string().nullable(),
    })
  ),
})

const agentBuilderStartFieldSchema = z.object({
  name: z.string(),
  type: z.enum(['string', 'number', 'boolean', 'object', 'array', 'file[]']),
  description: z.string(),
  required: z.boolean().optional(),
})

const generateAgentBuilderTestCasesResponseSchema = z.object({
  docFilePath: z.string(),
  docFileName: z.string(),
  docContent: z.string(),
  testCases: z.array(agentBuilderTestCaseItemSchema),
  startFields: z.array(agentBuilderStartFieldSchema).optional(),
  harness: agentBuilderHarnessReportSchema.optional(),
  prdFingerprint: z.string().optional(),
})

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

const agentBuilderHarnessMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  text: z.string(),
  createdAt: z.string(),
})

const getAgentBuilderHarnessResponseSchema = z.object({
  conversationId: z.string().nullable(),
  messages: z.array(agentBuilderHarnessMessageSchema),
})

const postAgentBuilderHarnessBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  message: z.string().trim().min(1).max(10_000),
})

const postAgentBuilderHarnessResponseSchema = z.object({
  conversationId: z.string(),
  messages: z.array(agentBuilderHarnessMessageSchema),
  reply: z.string(),
  needsRedeploy: z.boolean(),
  testCasesResult: generateAgentBuilderTestCasesResponseSchema.nullable(),
})

export const getAgentBuilderHarnessContract = defineRouteContract({
  method: 'GET',
  path: '/api/agent-builder/[agentId]/harness',
  params: agentBuilderIdParamsSchema,
  query: listAgentBuildersQuerySchema,
  response: { mode: 'json', schema: getAgentBuilderHarnessResponseSchema },
})

export const postAgentBuilderHarnessContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/harness',
  params: agentBuilderIdParamsSchema,
  body: postAgentBuilderHarnessBodySchema,
  response: { mode: 'json', schema: postAgentBuilderHarnessResponseSchema },
})

const saveAgentBuilderUiBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
  harnessResults: z.array(agentBuilderUiHarnessCaseSchema).optional(),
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
