import { Cron } from 'croner'
import { z } from 'zod'
import { UI_INTERACTIONS, UI_RESULTS } from '@/lib/app-builder/ui-contract'

/** Shape version of the stored spec JSON. Bumped only when the stored shape changes. */
const AGENT_SPEC_VERSION = 1

export const AGENT_CLASSES = ['run-once', 'chat', 'records', 'multi-step', 'background'] as const

/** The screen a background agent uses: its schedule, last result, and run history. */
export const BACKGROUND_INTERACTION = 'ops-room'

/** The shortest gap between two scheduled runs. Each run can call a model, so it costs money. */
export const MIN_SCHEDULE_INTERVAL_MINUTES = 15

export const SCHEDULE_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const

/** The block that sends a background run's result, per delivery channel. */
export const DELIVERY_BLOCK_TYPES = { email: 'gmail_v2', slack: 'slack_v2' } as const

export const RECORD_FIELD_TYPES = [
  'string',
  'number',
  'boolean',
  'date',
  'select',
  'currency',
  'json',
] as const

/** Input types the spec may declare. Date, select, email, and url compile to Start strings. */
export const AGENT_INPUT_TYPES = [
  'string',
  'number',
  'boolean',
  'object',
  'array',
  'files',
  'date',
  'select',
  'email',
  'url',
] as const

export const UI_FEATURE_EXPORTS = ['csv', 'markdown'] as const
export const UI_FEATURE_FEEDBACK = ['thumbs', 'stars'] as const

const CHAT_FEATURE_KEYS = [
  'attach',
  'suggestedPrompts',
  'welcome',
  'regenerate',
  'editLast',
  'toolTrace',
] as const
const WIZARD_FEATURE_KEYS = ['draft', 'review'] as const
const BACKGROUND_FEATURE_KEYS = ['scheduleToggle', 'editSettings'] as const

export const RECORD_OPERATIONS = ['list', 'create', 'read', 'update', 'delete'] as const

export const RESERVED_RECORD_FIELD_KEYS = new Set(['id', 'createdAt', 'updatedAt'])

/** The chat input that carries the user's turn. A chat spec may list it; it is always present. */
export const CHAT_MESSAGE_KEY = 'message'
/** Set by the app per thread so the Agent's conversation memory stays per conversation. */
export const CHAT_CONVERSATION_KEY = 'conversationId'
/** Composer attachments. The Agent block reads Start files from this key. */
export const CHAT_FILES_KEY = 'files'

const IDENTIFIER = /^[a-zA-Z_][a-zA-Z0-9_]*$/
const MAX_SCHEMA_DEPTH = 6

const identifierSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(IDENTIFIER, 'Use letters, digits, and underscores, starting with a letter')

const shortText = z.string().trim().min(1).max(500)
/** The longest goal or example expectation a spec holds. The Purpose goal allows more. */
export const SPEC_LONG_TEXT_MAX_LENGTH = 4_000

const longText = z.string().trim().min(1).max(SPEC_LONG_TEXT_MAX_LENGTH)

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
  type: z.enum(AGENT_INPUT_TYPES),
  required: z.boolean(),
  description: z.string().trim().max(500).optional(),
  example: z.unknown().optional(),
  /**
   * `url`: the user gives a link. `verbatim`: the user pastes the text or a link.
   * `identifier`: a real name or keyword the test must not invent.
   * Test runs ask for these and never invent one.
   */
  format: z.enum(['url', 'verbatim', 'identifier']).optional(),
  /** Required when type is `select`. */
  options: z.array(shortText).min(1).max(50).optional(),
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

const recordFieldSchema = z.object({
  key: identifierSchema,
  label: shortText,
  type: z.enum(RECORD_FIELD_TYPES),
  options: z.array(shortText).min(1).max(50).optional(),
  required: z.boolean(),
  editable: z.boolean(),
  showInList: z.boolean(),
  searchable: z.boolean(),
})

const recordActionSchema = z.object({
  id: identifierSchema,
  label: shortText,
  purpose: shortText,
  stepIds: z.array(identifierSchema).min(1).max(20),
  writes: z.array(identifierSchema).max(40),
})

const stageOutputSchema = z.object({
  kind: z.literal('structured'),
  schema: outputSchemaNodeSchema,
  listPath: identifierSchema.optional(),
  lift: identifierSchema.optional(),
})

const stageSchema = z.object({
  id: identifierSchema.max(40),
  title: shortText,
  purpose: shortText,
  /** Fields the user fills on this stage. Earlier results are added by the compiler. */
  inputs: z.array(inputSchema).max(20),
  output: stageOutputSchema,
  stepIds: z.array(identifierSchema).min(1).max(20),
  /** The user may skip this stage without running it. */
  optional: z.boolean().optional(),
})

const recordsConfigSchema = z.object({
  entity: z.object({
    singular: shortText,
    plural: shortText,
  }),
  fields: z.array(recordFieldSchema).min(1).max(40),
  operations: z.array(z.enum(RECORD_OPERATIONS)).min(1).max(5),
  actions: z.array(recordActionSchema).max(5),
  defaultSort: z
    .object({
      field: identifierSchema,
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
  filters: z.array(identifierSchema).max(20).optional(),
  /** The list screen lets the user pick the sort field. */
  userSort: z.boolean().optional(),
  /** The table lets the user select rows and delete them together. Needs the delete operation. */
  bulk: z.boolean().optional(),
  /** The list screen accepts a CSV of new rows. Needs the create operation. */
  import: z.boolean().optional(),
})

function isTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}

const clockTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time such as 09:00')
const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .refine(isTimezone, 'Use an IANA timezone such as Asia/Kolkata')

/** Mirrors the Schedule block's frequencies, so each one compiles to that block's fields. */
export const scheduleSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('minutes'),
    every: z.number().int().min(MIN_SCHEDULE_INTERVAL_MINUTES).max(59),
  }),
  z.object({ kind: z.literal('hourly'), minute: z.number().int().min(0).max(59) }),
  z.object({ kind: z.literal('daily'), time: clockTimeSchema, timezone: timezoneSchema }),
  z.object({
    kind: z.literal('weekly'),
    day: z.enum(SCHEDULE_DAYS),
    time: clockTimeSchema,
    timezone: timezoneSchema,
  }),
  z.object({
    kind: z.literal('monthly'),
    day: z.number().int().min(1).max(31),
    time: clockTimeSchema,
    timezone: timezoneSchema,
  }),
  z.object({
    kind: z.literal('custom'),
    cron: z.string().trim().min(1).max(100),
    timezone: timezoneSchema,
  }),
])

const backgroundSchema = z.object({
  schedule: scheduleSchema,
  /** The value every scheduled run passes for each agent input. */
  settings: z.record(identifierSchema, z.unknown()),
  /** Where each run's result is sent, besides the run history. */
  delivery: z
    .object({
      channel: z.enum(['email', 'slack']),
      /** An email address, or a Slack channel such as #ops. */
      to: shortText,
    })
    .optional(),
  /** Where a failed run is reported. Same shape as delivery. */
  failureDelivery: z
    .object({
      channel: z.enum(['email', 'slack']),
      to: shortText,
    })
    .optional(),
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
  steps: z.array(stepSchema).max(50),
  tools: z.array(toolSchema).max(50),
  records: recordsConfigSchema.optional(),
  /** Present only for a multi-step agent: the wizard stages, in order. */
  stages: z.array(stageSchema).min(2).max(6).optional(),
  /** Present only for a background agent: when it runs and with which settings. */
  background: backgroundSchema.optional(),
  guardrails: z.object({
    mustAlways: z.array(shortText).max(30),
    mustNever: z.array(shortText).max(30),
    autonomy: z.enum(['suggest', 'act-low-risk', 'autonomous']),
  }),
  ui: z.object({
    interaction: z.enum(UI_INTERACTIONS),
    result: z.enum(UI_RESULTS),
    /** `async` queues a run-once run and polls it, for runs too long to wait on. */
    run: z.enum(['sync', 'async']).optional(),
    /**
     * Optional screen controls. The compiler emits a control only when its key is set.
     * Chat, wizard, and background keys are rejected on every other class.
     */
    features: z
      .object({
        copy: z.boolean().optional(),
        export: z.enum(UI_FEATURE_EXPORTS).optional(),
        feedback: z.enum(UI_FEATURE_FEEDBACK).optional(),
        citations: z.boolean().optional(),
        attach: z.boolean().optional(),
        suggestedPrompts: z.array(shortText).min(1).max(6).optional(),
        welcome: shortText.optional(),
        regenerate: z.boolean().optional(),
        editLast: z.boolean().optional(),
        toolTrace: z.boolean().optional(),
        draft: z.boolean().optional(),
        review: z.boolean().optional(),
        scheduleToggle: z.boolean().optional(),
        editSettings: z.boolean().optional(),
      })
      .optional(),
    /** Optional screen template. Absent keeps the class default. */
    template: z.enum(['report', 'dashboard']).optional(),
    /** Copy and polish only. Grants no access. */
    audience: z.enum(['internal', 'client']).optional(),
  }),
  examples: z
    .array(
      z.object({
        input: z.record(z.string(), z.unknown()),
        expectation: longText,
        /**
         * Verbatim inputs the user has supplied for this example. Absent until they save
         * the case, so a model-written sample is not run.
         */
        confirmedInputs: z.array(identifierSchema).max(50).optional(),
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

export type StageConfig = z.infer<typeof stageSchema>
type StageInput = z.infer<typeof inputSchema>

/** Workflow id for one wizard stage. The id stays an identifier because the stage id is capped. */
export function stageWorkflowId(stageId: string): string {
  return `stage_${stageId}`
}

function inputTypeFor(node: OutputSchemaNode): StageInput['type'] {
  if (node.type === 'number' || node.type === 'integer') return 'number'
  if (node.type === 'boolean') return 'boolean'
  if (node.type === 'object') return 'object'
  if (node.type === 'array') return 'array'
  return 'string'
}

function stageLabel(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase()
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key
}

/** Fields the next stage receives from this stage's structured output. */
export function carriedStageInputs(output: StageConfig['output'], required = true): StageInput[] {
  return Object.entries(output.schema.properties ?? {}).map(([key, node]) => ({
    key,
    label: stageLabel(key),
    type: inputTypeFor(node),
    required,
    ...(node.description ? { description: node.description } : {}),
  }))
}

/**
 * One workflow per stage. The first stage is the main workflow and uses the agent inputs and
 * output. Each later stage is a sub-workflow whose inputs are the previous stage's output
 * fields plus the fields the user fills on that stage.
 */
export function deriveMultiStepWorkflows(stages: StageConfig[]): AgentSpecObject['workflows'] {
  let carried: StageInput[] = []
  return stages.map((stage, index) => {
    const inputs = [...carried, ...stage.inputs]
    carried = carriedStageInputs(stage.output, stage.optional !== true)
    if (index === 0) {
      return {
        id: stageWorkflowId(stage.id),
        role: 'main' as const,
        name: stage.title,
        purpose: stage.purpose,
        stepIds: stage.stepIds,
      }
    }
    return {
      id: stageWorkflowId(stage.id),
      role: 'sub' as const,
      name: stage.title,
      purpose: stage.purpose,
      stepIds: stage.stepIds,
      inputs,
      output: stage.output,
    }
  })
}

function checkClassShape(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  if (spec.class !== 'records' && spec.records) {
    addIssue(ctx, ['records'], 'Only a records agent declares a records schema')
  }
  if (spec.class !== 'multi-step' && spec.stages) {
    addIssue(ctx, ['stages'], 'Only a multi-step agent declares stages')
  }
  if (spec.class !== 'background' && spec.background) {
    addIssue(ctx, ['background'], 'Only a background agent declares a schedule')
  }
  if (spec.class !== 'run-once' && spec.ui.run) {
    addIssue(ctx, ['ui', 'run'], 'Only a run-once agent chooses how its run is waited on')
  }
  if (spec.class === 'records') {
    if (!spec.records) {
      addIssue(ctx, ['records'], 'A records agent must declare a records schema')
    }
    if (spec.output.kind !== 'structured') {
      addIssue(ctx, ['output', 'kind'], 'A records agent returns structured output')
    }
    if (spec.ui.interaction !== 'records') {
      addIssue(ctx, ['ui', 'interaction'], 'A records agent uses the records screen')
    }
    if (!['table', 'cards'].includes(spec.ui.result)) {
      addIssue(ctx, ['ui', 'result'], 'A records agent shows rows as a table or cards')
    }
    return
  }
  if (spec.class === 'multi-step') {
    if (!spec.stages) addIssue(ctx, ['stages'], 'A multi-step agent must declare its stages')
    if (spec.output.kind !== 'structured') {
      addIssue(ctx, ['output', 'kind'], 'The first stage returns structured output')
    }
    if (spec.ui.interaction !== 'wizard') {
      addIssue(ctx, ['ui', 'interaction'], 'A multi-step agent uses the wizard screen')
    }
    if (spec.ui.result !== 'summary') {
      addIssue(ctx, ['ui', 'result'], 'A multi-step agent shows each stage result as a summary')
    }
    return
  }
  if (spec.class === 'chat') {
    if (spec.output.kind !== 'stream') {
      addIssue(ctx, ['output', 'kind'], 'A chat agent streams text')
    }
    if (spec.ui.interaction !== 'chat') {
      addIssue(ctx, ['ui', 'interaction'], 'A chat agent uses the chat screen')
    }
    if (spec.ui.result !== 'prose') {
      addIssue(ctx, ['ui', 'result'], 'A chat agent shows replies as prose')
    }
    return
  }
  if (spec.class === 'background') {
    if (!spec.background) {
      addIssue(ctx, ['background'], 'A background agent must declare its schedule')
    }
    if (spec.output.kind === 'stream') {
      addIssue(ctx, ['output', 'kind'], 'A background agent returns text or structured output')
    }
    if (spec.ui.interaction !== BACKGROUND_INTERACTION) {
      addIssue(
        ctx,
        ['ui', 'interaction'],
        `A background agent uses the "${BACKGROUND_INTERACTION}" run history screen`
      )
    }
  } else {
    if (spec.output.kind === 'stream') {
      addIssue(ctx, ['output', 'kind'], 'A run-once agent returns text or structured output')
    }
    if (spec.ui.interaction !== 'run-once') {
      addIssue(ctx, ['ui', 'interaction'], 'A run-once agent uses the form and result screen')
    }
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

function checkRecords(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  if (spec.class !== 'records' || !spec.records) return
  const { fields, operations, actions, defaultSort, filters } = spec.records

  checkDuplicates(
    ctx,
    fields.map((field) => field.key),
    ['records', 'fields'],
    'record field key'
  )
  checkDuplicates(ctx, operations, ['records', 'operations'], 'record operation')
  checkDuplicates(
    ctx,
    actions.map((action) => action.id),
    ['records', 'actions'],
    'record action id'
  )

  if (!operations.includes('list')) {
    addIssue(ctx, ['records', 'operations'], 'A records agent must enable the "list" operation')
  }
  if (operations.length + actions.length > 10) {
    addIssue(
      ctx,
      ['records', 'actions'],
      'Operations and AI actions combined cannot exceed 10 workflows'
    )
  }
  if (spec.records.bulk && !operations.includes('delete')) {
    addIssue(ctx, ['records', 'bulk'], 'Bulk delete needs the delete operation')
  }
  if (spec.records.import && !operations.includes('create')) {
    addIssue(ctx, ['records', 'import'], 'CSV import needs the create operation')
  }
  const extraWorkflows = (spec.records.bulk ? 1 : 0) + (spec.records.import ? 1 : 0)
  if (operations.length + actions.length + extraWorkflows > 10) {
    addIssue(
      ctx,
      ['records', 'actions'],
      'Operations, AI actions, bulk delete, and import combined cannot exceed 10 workflows'
    )
  }

  const fieldByKey = new Map(fields.map((field) => [field.key, field]))
  for (const [index, field] of fields.entries()) {
    if (RESERVED_RECORD_FIELD_KEYS.has(field.key)) {
      addIssue(
        ctx,
        ['records', 'fields', index, 'key'],
        `"${field.key}" is reserved for system columns`
      )
    }
    if (field.type === 'select') {
      if (!field.options || field.options.length === 0) {
        addIssue(
          ctx,
          ['records', 'fields', index, 'options'],
          'A select field must list at least one option'
        )
      } else {
        checkDuplicates(ctx, field.options, ['records', 'fields', index, 'options'], 'option')
      }
    } else if (field.options) {
      addIssue(ctx, ['records', 'fields', index, 'options'], 'Only select fields declare options')
    }
  }

  if (defaultSort && !fieldByKey.has(defaultSort.field)) {
    addIssue(
      ctx,
      ['records', 'defaultSort', 'field'],
      `Sort field "${defaultSort.field}" is not defined`
    )
  }

  if (filters) {
    checkDuplicates(ctx, filters, ['records', 'filters'], 'filter field')
    for (const [index, key] of filters.entries()) {
      const field = fieldByKey.get(key)
      if (!field) {
        addIssue(ctx, ['records', 'filters', index], `Filter field "${key}" is not defined`)
      } else if (field.type === 'json') {
        addIssue(ctx, ['records', 'filters', index], `Filter field "${key}" cannot be a json field`)
      }
    }
  }

  const stepIds = new Set(spec.steps.map((step) => step.id))
  const actionOwnerByStep = new Map<string, string>()
  for (const [actionIndex, action] of actions.entries()) {
    checkDuplicates(
      ctx,
      action.writes,
      ['records', 'actions', actionIndex, 'writes'],
      'write field'
    )
    for (const [writeIndex, key] of action.writes.entries()) {
      const field = fieldByKey.get(key)
      if (!field) {
        addIssue(
          ctx,
          ['records', 'actions', actionIndex, 'writes', writeIndex],
          `Write field "${key}" is not defined`
        )
      } else if (!field.editable) {
        addIssue(
          ctx,
          ['records', 'actions', actionIndex, 'writes', writeIndex],
          `Write field "${key}" must be editable`
        )
      }
    }
    for (const [stepIndex, stepId] of action.stepIds.entries()) {
      if (!stepIds.has(stepId)) {
        addIssue(
          ctx,
          ['records', 'actions', actionIndex, 'stepIds', stepIndex],
          `Step "${stepId}" is not defined`
        )
        continue
      }
      const owner = actionOwnerByStep.get(stepId)
      if (owner) {
        addIssue(
          ctx,
          ['records', 'actions', actionIndex, 'stepIds', stepIndex],
          `Step "${stepId}" is already in action "${owner}"`
        )
        continue
      }
      actionOwnerByStep.set(stepId, action.id)
    }
  }
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

function checkStages(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  if (spec.class !== 'multi-step' || !spec.stages) return
  const stages = spec.stages
  checkDuplicates(
    ctx,
    stages.map((stage) => stage.id),
    ['stages'],
    'stage id'
  )
  const userKeys = stages.flatMap((stage) => stage.inputs.map((input) => input.key))
  checkDuplicates(ctx, userKeys, ['stages'], 'stage input key')

  for (const [index, stage] of stages.entries()) {
    checkStructuredOutput(ctx, stage.output, ['stages', index, 'output'])
    if (stage.output.schema.type !== 'object') {
      addIssue(ctx, ['stages', index, 'output', 'schema'], 'A stage result is a JSON object')
    }
    if (index === 0) continue
    const carried = new Set(carriedStageInputs(stages[index - 1].output).map((input) => input.key))
    for (const [inputIndex, input] of stage.inputs.entries()) {
      if (carried.has(input.key)) {
        addIssue(
          ctx,
          ['stages', index, 'inputs', inputIndex, 'key'],
          `"${input.key}" is already provided by the previous stage`
        )
      }
    }
  }

  if (stableJson(spec.inputs) !== stableJson(stages[0].inputs)) {
    addIssue(ctx, ['inputs'], 'The agent inputs are the first stage inputs')
  }
  if (stableJson(spec.output) !== stableJson(stages[0].output)) {
    addIssue(ctx, ['output'], 'The agent output is the first stage output')
  }
  if (stableJson(spec.workflows) !== stableJson(deriveMultiStepWorkflows(stages))) {
    addIssue(
      ctx,
      ['workflows'],
      'Workflows must be one per stage: stage_<id>, the first as main, each later stage taking the previous result'
    )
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

  for (const [index, input] of spec.inputs.entries()) {
    if (input.format && input.type !== 'string') {
      addIssue(ctx, ['inputs', index, 'format'], 'Only a string input can have a format')
    }
    if (input.type === 'select') {
      if (!input.options || input.options.length === 0) {
        addIssue(ctx, ['inputs', index, 'options'], 'A select input must list at least one option')
      } else {
        checkDuplicates(ctx, input.options, ['inputs', index, 'options'], 'option')
      }
    } else if (input.options) {
      addIssue(ctx, ['inputs', index, 'options'], 'Only select inputs declare options')
    }
  }
  if (spec.class === 'multi-step' && spec.stages) {
    for (const [stageIndex, stage] of spec.stages.entries()) {
      for (const [index, input] of stage.inputs.entries()) {
        if (input.format && input.type !== 'string') {
          addIssue(
            ctx,
            ['stages', stageIndex, 'inputs', index, 'format'],
            'Only a string input can be a link or pasted text'
          )
        }
        if (input.type === 'select') {
          if (!input.options || input.options.length === 0) {
            addIssue(
              ctx,
              ['stages', stageIndex, 'inputs', index, 'options'],
              'A select input must list at least one option'
            )
          }
        } else if (input.options) {
          addIssue(
            ctx,
            ['stages', stageIndex, 'inputs', index, 'options'],
            'Only select inputs declare options'
          )
        }
      }
    }
  }

  const inputKeys = new Set(spec.inputs.map((input) => input.key))
  if (spec.class === 'chat') {
    inputKeys.add(CHAT_MESSAGE_KEY)
    const reserved = spec.inputs.findIndex(
      (input) => input.key === CHAT_CONVERSATION_KEY || input.key === CHAT_FILES_KEY
    )
    if (reserved >= 0) {
      addIssue(
        ctx,
        ['inputs', reserved, 'key'],
        `"${spec.inputs[reserved]?.key}" is set by the app`
      )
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
  if (spec.class !== 'records' && spec.steps.length === 0) {
    addIssue(ctx, ['steps'], 'Declare at least one step')
  }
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

const CRON_RUNS_CHECKED = 48
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Slack's send takes a conversation id (public C…, private G…), never a `#name`. */
const SLACK_CHANNEL_ID = /^[CG][A-Z0-9]{8,}$/

function cronScheduleIssue(cron: string, timezone: string): string | null {
  let runs: Date[]
  try {
    runs = new Cron(cron, { timezone, paused: true }).nextRuns(CRON_RUNS_CHECKED)
  } catch {
    return 'Use a valid five-field cron expression such as 0 9 * * 1-5'
  }
  if (runs.length === 0) return 'The cron expression never runs'
  for (let index = 1; index < runs.length; index++) {
    const gap = runs[index].getTime() - runs[index - 1].getTime()
    if (gap < MIN_SCHEDULE_INTERVAL_MINUTES * 60_000) {
      return `Runs must be at least ${MIN_SCHEDULE_INTERVAL_MINUTES} minutes apart`
    }
  }
  return null
}

function checkBackground(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  if (spec.class !== 'background' || !spec.background) return
  const { schedule, settings, delivery } = spec.background
  if (schedule.kind === 'custom') {
    const issue = cronScheduleIssue(schedule.cron, schedule.timezone)
    if (issue) addIssue(ctx, ['background', 'schedule', 'cron'], issue)
  }

  const inputKeys = new Set(spec.inputs.map((input) => input.key))
  for (const key of Object.keys(settings)) {
    if (!inputKeys.has(key))
      addIssue(ctx, ['background', 'settings', key], `"${key}" is not an input`)
  }
  for (const [index, input] of spec.inputs.entries()) {
    if (input.type === 'files') {
      addIssue(ctx, ['inputs', index, 'type'], 'A scheduled run cannot upload files')
    }
    const value = settings[input.key]
    if (input.required && (value === undefined || value === null || value === '')) {
      addIssue(ctx, ['background', 'settings'], `Set a value for the required input "${input.key}"`)
    }
  }

  checkDeliveryTarget(ctx, spec, delivery, ['background', 'delivery'])
  checkDeliveryTarget(ctx, spec, spec.background.failureDelivery, ['background', 'failureDelivery'])
}

function checkDeliveryTarget(
  ctx: z.RefinementCtx,
  spec: AgentSpecObject,
  delivery: { channel: 'email' | 'slack'; to: string } | undefined,
  path: ['background', 'delivery'] | ['background', 'failureDelivery']
): void {
  if (!delivery) return
  const blockType = DELIVERY_BLOCK_TYPES[delivery.channel]
  if (!spec.tools.some((tool) => tool.blockType === blockType)) {
    addIssue(
      ctx,
      [...path, 'channel'],
      `Sending by ${delivery.channel} needs the "${blockType}" tool`
    )
  }
  if (delivery.channel === 'email' && !EMAIL_ADDRESS.test(delivery.to)) {
    addIssue(ctx, [...path, 'to'], 'Use an email address')
  }
  if (delivery.channel === 'slack' && !SLACK_CHANNEL_ID.test(delivery.to)) {
    addIssue(ctx, [...path, 'to'], 'Use a Slack channel ID such as C0123456789')
  }
}

function featureEnabled(features: AgentSpecObject['ui']['features'], key: string): boolean {
  if (!features) return false
  const value = features[key as keyof typeof features]
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'string') return value.length > 0
  return value === true
}

function checkUiFeatures(ctx: z.RefinementCtx, spec: AgentSpecObject): void {
  const features = spec.ui.features
  if (!features) return
  const reject = (keys: readonly string[], allowed: AgentSpecObject['class'], label: string) => {
    if (spec.class === allowed) return
    for (const key of keys) {
      if (featureEnabled(features, key)) {
        addIssue(ctx, ['ui', 'features', key], `${label} is only for a ${allowed} agent`)
      }
    }
  }
  reject(CHAT_FEATURE_KEYS, 'chat', 'This control')
  reject(WIZARD_FEATURE_KEYS, 'multi-step', 'This control')
  reject(BACKGROUND_FEATURE_KEYS, 'background', 'This control')
  if (features.citations && spec.class === 'multi-step' && spec.stages) {
    const last = spec.stages.at(-1)
    const keys = Object.keys(last?.output.schema.properties ?? {})
    if (!keys.includes('sources') && !keys.includes('citations')) {
      addIssue(
        ctx,
        ['ui', 'features', 'citations'],
        'Citations need a sources or citations field on the last stage output'
      )
    }
    return
  }
  if (features.citations && spec.output.kind === 'structured') {
    const keys = Object.keys(spec.output.schema.properties ?? {})
    if (!keys.includes('sources') && !keys.includes('citations')) {
      addIssue(
        ctx,
        ['ui', 'features', 'citations'],
        'Citations need a sources or citations field on the output'
      )
    }
  }
}

/** The typed agent definition the builder compiles into workflows, tests, and the UI. */
export const agentSpecSchema = agentSpecObjectSchema.superRefine((spec, ctx) => {
  checkStructuredOutput(ctx, spec.output, ['output'])
  checkClassShape(ctx, spec)
  checkRecords(ctx, spec)
  checkStages(ctx, spec)
  checkBackground(ctx, spec)
  checkUiFeatures(ctx, spec)
  checkReferences(ctx, spec)
  checkWorkflows(ctx, spec)
})

export type AgentSpec = z.infer<typeof agentSpecSchema>
export type AgentSpecInput = AgentSpec['inputs'][number]
export type AgentUiFeatures = NonNullable<AgentSpec['ui']['features']>
export type AgentInputType = (typeof AGENT_INPUT_TYPES)[number]
export type AgentSpecExample = AgentSpec['examples'][number]
export type RecordsConfig = z.infer<typeof recordsConfigSchema>
export type RecordField = z.infer<typeof recordFieldSchema>
export type RecordAction = z.infer<typeof recordActionSchema>
export type RecordOperation = (typeof RECORD_OPERATIONS)[number]
export type RecordFieldType = (typeof RECORD_FIELD_TYPES)[number]
export type ScheduleConfig = z.infer<typeof backgroundSchema>['schedule']
