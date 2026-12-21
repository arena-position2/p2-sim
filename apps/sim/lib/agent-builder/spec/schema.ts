import { z } from 'zod'
import { UI_INTERACTIONS, UI_RESULTS } from '@/lib/app-builder/ui-contract'

/** Shape version of the stored spec JSON. Bumped only when the stored shape changes. */
const AGENT_SPEC_VERSION = 1

const AGENT_CLASSES = ['run-once', 'chat'] as const

/** The chat input that carries the user's turn. A chat spec may list it; it is always present. */
export const CHAT_MESSAGE_KEY = 'message'
/** Set by the app per thread so the Agent's conversation memory stays per conversation. */
export const CHAT_CONVERSATION_KEY = 'conversationId'

const IDENTIFIER = /^[a-zA-Z_][a-zA-Z0-9_]*$/
const MAX_SCHEMA_DEPTH = 6

const identifierSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(IDENTIFIER, 'Use letters, digits, and underscores, starting with a letter')

const shortText = z.string().trim().min(1).max(500)
const longText = z.string().trim().min(1).max(4_000)

const outputSchemaTypeSchema = z.enum(['string', 'number', 'integer', 'boolean', 'object', 'array'])

/** The JSON Schema subset the builder compiles to a Response body and binds the UI to. */
export interface OutputSchemaNode {
  type: z.infer<typeof outputSchemaTypeSchema>
  description?: string
  enum?: string[]
  properties?: Record<string, OutputSchemaNode>
  required?: string[]
  items?: OutputSchemaNode
}

const outputSchemaNodeSchema: z.ZodType<OutputSchemaNode> = z.object({
  type: outputSchemaTypeSchema,
  description: z.string().trim().max(500).optional(),
  enum: z.array(z.string().max(200)).max(50).optional(),
  get properties() {
    return z.record(identifierSchema, outputSchemaNodeSchema).optional()
  },
  required: z.array(identifierSchema).max(100).optional(),
  get items() {
    return outputSchemaNodeSchema.optional()
  },
})

const inputSchema = z.object({
  key: identifierSchema,
  label: shortText,
  type: z.enum(['string', 'number', 'boolean', 'object', 'array', 'files']),
  required: z.boolean(),
  description: z.string().trim().max(500).optional(),
  example: z.unknown().optional(),
})

const outputSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('text'), description: z.string().trim().max(500).optional() }),
  z.object({
    kind: z.literal('structured'),
    schema: outputSchemaNodeSchema,
    /** Property of the response object that holds the list the UI renders as rows or cards. */
    listPath: identifierSchema.optional(),
    /** Property of each list item that holds its fields, when rows are nested one level. */
    lift: identifierSchema.optional(),
  }),
  z.object({ kind: z.literal('stream'), description: z.string().trim().max(500).optional() }),
])

const stepSchema = z.object({
  id: identifierSchema,
  purpose: shortText,
  toolIds: z.array(z.string().trim().min(1)).max(20),
  callsWorkflow: identifierSchema.optional(),
})

const toolSchema = z.object({
  blockType: z.string().trim().min(1).max(100),
  purpose: shortText,
})

const workflowSchema = z.object({
  id: identifierSchema,
  role: z.enum(['main', 'sub']),
  name: shortText,
  purpose: shortText,
  stepIds: z.array(identifierSchema).max(50),
  inputs: z.array(inputSchema).max(50).optional(),
  output: outputSchema.optional(),
})

const agentSpecObjectSchema = z.object({
  version: z.literal(AGENT_SPEC_VERSION),
  class: z.enum(AGENT_CLASSES),
  name: shortText,
  goal: longText,
  successCriteria: shortText,
  primaryUser: shortText,
  nonGoals: z.array(shortText).max(20),
  inputs: z.array(inputSchema).max(50),
  output: outputSchema,
  steps: z.array(stepSchema).min(1).max(50),
  tools: z.array(toolSchema).max(50),
  guardrails: z.object({
    mustAlways: z.array(shortText).max(30),
    mustNever: z.array(shortText).max(30),
    autonomy: z.enum(['suggest', 'act-low-risk', 'autonomous']),
  }),
  ui: z.object({
    interaction: z.enum(UI_INTERACTIONS),
    result: z.enum(UI_RESULTS),
  }),
  examples: z
    .array(
      z.object({
        input: z.record(z.string(), z.unknown()),
        expectation: longText,
      })
    )
    .max(10),
  workflows: z.array(workflowSchema).min(1).max(10),
})

type AgentSpecObject = z.infer<typeof agentSpecObjectSchema>

function schemaDepth(node: OutputSchemaNode): number {
  const childDepths = [
    ...Object.values(node.properties ?? {}).map(schemaDepth),
    ...(node.items ? [schemaDepth(node.items)] : []),
  ]
  return 1 + (childDepths.length > 0 ? Math.max(...childDepths) : 0)
}

function addIssue(ctx: z.RefinementCtx, path: (string | number)[], message: string): void {
  ctx.addIssue({ code: 'custom', path, message })
}

function checkDuplicates(
  ctx: z.RefinementCtx,
  values: string[],
  path: (string | number)[],
  label: string
): void {
  const seen = new Set<string>()
  for (const [index, value] of values.entries()) {
    if (seen.has(value)) addIssue(ctx, [...path, index], `Duplicate ${label} "${value}"`)
    seen.add(value)
  }
}

function checkStructuredOutput(
  ctx: z.RefinementCtx,
  output: AgentSpecObject['output'],
  path: (string | number)[]
): void {
  if (output.kind !== 'structured') return
  if (output.schema.type !== 'object') {
    addIssue(ctx, [...path, 'schema', 'type'], 'A structured output must be an object')
    return
  }
  if (schemaDepth(output.schema) > MAX_SCHEMA_DEPTH) {
    addIssue(ctx, [...path, 'schema'], `Nest the output at most ${MAX_SCHEMA_DEPTH} levels deep`)
  }
  for (const key of output.schema.required ?? []) {
    if (!output.schema.properties?.[key]) {
      addIssue(ctx, [...path, 'schema', 'required'], `Required field "${key}" is not defined`)
    }
  }
  if (!output.listPath) {
    if (output.lift) addIssue(ctx, [...path, 'lift'], 'lift needs a listPath')
    return
  }
  const list = output.schema.properties?.[output.listPath]
  if (list?.type !== 'array') {
    addIssue(ctx, [...path, 'listPath'], `"${output.listPath}" must be an array field`)
    return
  }
  if (output.lift && list.items?.properties?.[output.lift]?.type !== 'object') {
    addIssue(ctx, [...path, 'lift'], `"${output.lift}" must be an object field of each item`)
  }
}

function checkClassShape(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  if (spec.class === 'chat') {
    if (spec.output.kind !== 'stream') {
      addIssue(ctx, ['output', 'kind'], 'A chat agent streams text')
    }
    if (spec.ui.interaction !== 'chat') {
      addIssue(ctx, ['ui', 'interaction'], 'A chat agent uses the chat screen')
    }
    return
  }
  if (spec.output.kind === 'stream') {
    addIssue(ctx, ['output', 'kind'], 'A run-once agent returns text or structured output')
  }
  if (spec.ui.interaction !== 'run-once') {
    addIssue(ctx, ['ui', 'interaction'], 'A run-once agent uses the form and result screen')
  }
  const textResults = ['prose', 'summary']
  if (spec.output.kind === 'text' && !textResults.includes(spec.ui.result)) {
    addIssue(ctx, ['ui', 'result'], 'A text output shows as prose or a summary')
  }
  if (spec.output.kind === 'structured' && spec.ui.result === 'prose') {
    addIssue(
      ctx,
      ['ui', 'result'],
      'A structured output shows as a table, cards, metrics, or summary'
    )
  }
  if (
    spec.output.kind === 'structured' &&
    ['table', 'cards'].includes(spec.ui.result) &&
    !spec.output.listPath
  ) {
    addIssue(ctx, ['output', 'listPath'], 'A table or cards result needs a listPath')
  }
}

function checkReferences(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  checkDuplicates(
    ctx,
    spec.inputs.map((input) => input.key),
    ['inputs'],
    'input key'
  )
  checkDuplicates(
    ctx,
    spec.steps.map((step) => step.id),
    ['steps'],
    'step id'
  )
  checkDuplicates(
    ctx,
    spec.tools.map((tool) => tool.blockType),
    ['tools'],
    'tool'
  )
  checkDuplicates(
    ctx,
    spec.workflows.map((workflow) => workflow.id),
    ['workflows'],
    'workflow id'
  )

  const toolTypes = new Set(spec.tools.map((tool) => tool.blockType))
  for (const [stepIndex, step] of spec.steps.entries()) {
    for (const [toolIndex, toolId] of step.toolIds.entries()) {
      if (!toolTypes.has(toolId)) {
        addIssue(ctx, ['steps', stepIndex, 'toolIds', toolIndex], `Tool "${toolId}" is not listed`)
      }
    }
  }

  const inputKeys = new Set(spec.inputs.map((input) => input.key))
  if (spec.class === 'chat') {
    inputKeys.add(CHAT_MESSAGE_KEY)
    const index = spec.inputs.findIndex((input) => input.key === CHAT_CONVERSATION_KEY)
    if (index >= 0) {
      addIssue(ctx, ['inputs', index, 'key'], `"${CHAT_CONVERSATION_KEY}" is set by the app`)
    }
  }
  const requiredKeys = spec.inputs.filter((input) => input.required).map((input) => input.key)
  for (const [index, example] of spec.examples.entries()) {
    for (const key of Object.keys(example.input)) {
      if (!inputKeys.has(key)) {
        addIssue(ctx, ['examples', index, 'input', key], `"${key}" is not an input`)
      }
    }
    if (spec.class === 'chat') continue
    for (const key of requiredKeys) {
      if (!(key in example.input)) {
        addIssue(ctx, ['examples', index, 'input'], `Missing required input "${key}"`)
      }
    }
  }
}

function checkWorkflows(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  const mains = spec.workflows.filter((workflow) => workflow.role === 'main')
  if (mains.length !== 1) {
    addIssue(ctx, ['workflows'], 'Declare exactly one main workflow')
  }

  const stepIds = new Set(spec.steps.map((step) => step.id))
  const ownerByStep = new Map<string, string>()
  for (const [workflowIndex, workflow] of spec.workflows.entries()) {
    const path = ['workflows', workflowIndex]
    if (workflow.role === 'main') {
      if (workflow.inputs || workflow.output) {
        addIssue(ctx, path, 'The main workflow uses the agent inputs and output')
      }
    } else {
      if (!workflow.inputs) addIssue(ctx, [...path, 'inputs'], 'A sub-workflow declares its inputs')
      if (workflow.output?.kind !== 'structured') {
        addIssue(ctx, [...path, 'output'], 'A sub-workflow returns structured output')
      } else {
        checkStructuredOutput(ctx, workflow.output, [...path, 'output'])
      }
    }
    for (const [stepIndex, stepId] of workflow.stepIds.entries()) {
      if (!stepIds.has(stepId)) {
        addIssue(ctx, [...path, 'stepIds', stepIndex], `Step "${stepId}" is not defined`)
        continue
      }
      const owner = ownerByStep.get(stepId)
      if (owner) {
        addIssue(ctx, [...path, 'stepIds', stepIndex], `Step "${stepId}" is already in "${owner}"`)
        continue
      }
      ownerByStep.set(stepId, workflow.id)
    }
  }

  const roleById = new Map(spec.workflows.map((workflow) => [workflow.id, workflow.role]))
  const mainId = mains[0]?.id
  for (const [stepIndex, step] of spec.steps.entries()) {
    const owner = ownerByStep.get(step.id)
    if (!owner) {
      addIssue(ctx, ['steps', stepIndex], `Step "${step.id}" belongs to no workflow`)
    }
    if (!step.callsWorkflow) continue
    if (roleById.get(step.callsWorkflow) !== 'sub') {
      addIssue(
        ctx,
        ['steps', stepIndex, 'callsWorkflow'],
        `"${step.callsWorkflow}" is not a sub-workflow`
      )
    }
    if (owner && owner !== mainId) {
      addIssue(
        ctx,
        ['steps', stepIndex, 'callsWorkflow'],
        'Only main workflow steps call sub-workflows'
      )
    }
  }
}

/** The typed agent definition the builder compiles into workflows, tests, and the UI. */
export const agentSpecSchema = agentSpecObjectSchema.superRefine((spec, ctx) => {
  checkStructuredOutput(ctx, spec.output, ['output'])
  checkClassShape(ctx, spec)
  checkReferences(ctx, spec)
  checkWorkflows(ctx, spec)
})

export type AgentSpec = z.infer<typeof agentSpecSchema>
