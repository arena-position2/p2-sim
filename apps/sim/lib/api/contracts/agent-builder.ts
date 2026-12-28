import { z } from 'zod'
import { workspaceIdSchema } from '@/lib/api/contracts/primitives'
import { defineRouteContract } from '@/lib/api/contracts/types'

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

const agentBuilderUiSpecResultSchema = z.object({
  kind: z.literal('spec').optional(),
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
  generatedAt: z.string(),
})

const agentBuilderUiCodeResultSchema = z.object({
  kind: z.literal('code'),
  html: z.string(),
  files: z.array(z.object({ path: z.string(), content: z.string() })),
  prompt: z.string().optional(),
  generatedAt: z.string(),
})

const agentBuilderUiResultSchema = z.union([
  agentBuilderUiCodeResultSchema,
  agentBuilderUiSpecResultSchema,
])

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
    })
    .nullable()
    .optional(),
  uiResult: agentBuilderUiResultSchema.nullable().optional(),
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
  authType: z.enum(['oauth', 'api_key', 'none']),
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
})

const generateAgentBuilderTestCasesResponseSchema = z.object({
  docFilePath: z.string(),
  docFileName: z.string(),
  docContent: z.string(),
  testCases: z.array(agentBuilderTestCaseItemSchema),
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

const saveAgentBuilderUiBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  spec: agentBuilderUiSpecSchema,
  theme: z.record(z.string(), z.string()).optional(),
  prompt: z.string().optional(),
})

const getAgentBuilderUiResponseSchema = z.object({
  result: agentBuilderUiResultSchema.nullable(),
})

const generateAgentBuilderUiCodeBodySchema = z.object({
  workspaceId: workspaceIdSchema,
  prompt: z.string().trim().min(1).max(10_000),
  prdText: z.string().max(400_000),
  instructions: z.string().trim().max(10_000).optional(),
  provider: z.enum(['gemini', 'claude']).optional(),
})

export type AgentBuilderUiResult = z.infer<typeof agentBuilderUiResultSchema>
export type AgentBuilderUiCodeResult = z.infer<typeof agentBuilderUiCodeResultSchema>
export type SaveAgentBuilderUiBody = z.input<typeof saveAgentBuilderUiBodySchema>
export type GenerateAgentBuilderUiCodeBody = z.input<typeof generateAgentBuilderUiCodeBodySchema>

/**
 * Streams NDJSON: `{ type: 'progress', text }` lines while Gemini CLI or Claude Code builds the app, then
 * `{ type: 'done', result }` (the saved code UI) or `{ type: 'error', message }`.
 */
export const generateAgentBuilderUiCodeContract = defineRouteContract({
  method: 'POST',
  path: '/api/agent-builder/[agentId]/ui/code',
  params: agentBuilderIdParamsSchema,
  body: generateAgentBuilderUiCodeBodySchema,
  response: { mode: 'stream' },
})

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
