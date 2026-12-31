import { compareStrings } from '@sim/utils/string'
import { z } from 'zod'
import { AGENT_CLASSES, DELIVERY_BLOCK_TYPES, scheduleSchema } from '@/lib/agent-builder/spec'
import {
  exampleRealValueIssues,
  type RealValueSpec,
  realValueInputs,
  sourcePairKeys,
} from '@/lib/agent-builder/test-inputs'

/**
 * The decisions that change what gets built, in the order the clarify chat asks about them.
 * Which ones apply depends on the agent class; see {@link requiredRequirementIds}.
 */
export const REQUIREMENT_IDS = [
  'agent_class',
  'outcome',
  'inputs',
  'output',
  'cadence',
  'timezone',
  'settings',
  'delivery',
  'failure_delivery',
  'records_entity',
  'records_fields',
  'records_operations',
  'records_actions',
  'chat_grounding',
  'chat_tools',
  'external_effects',
  'examples',
] as const

export type RequirementId = (typeof REQUIREMENT_IDS)[number]

export const REQUIREMENT_LABELS: Record<RequirementId, string> = {
  agent_class: 'What kind of agent it is',
  outcome: 'The concrete result each run delivers',
  inputs: 'The inputs it takes and their types',
  output: 'The shape of the result',
  cadence: 'How often it runs',
  timezone: 'The timezone it runs in',
  settings: 'The fixed settings every run uses',
  delivery: 'Where each result is sent, and to whom',
  failure_delivery: 'Where a failed run is reported, and to whom',
  records_entity: 'What each record is',
  records_fields: 'The fields of a record and their types',
  records_operations: 'Which of list, create, read, update, and delete it needs',
  records_actions: 'Which per-record AI actions it runs and the fields they write',
  chat_grounding: 'What it grounds its answers in',
  chat_tools: 'The tools it may use',
  external_effects: 'What it writes or sends outside Arena, and to whom',
  examples: 'At least two example runs',
}

/**
 * Items whose wrong guess costs the user: a run at the wrong time, a message to the wrong
 * person, or a write they did not ask for. They need the user's answer, never a default.
 */
const NEVER_DEFAULTED = new Set<RequirementId>([
  'agent_class',
  'outcome',
  'cadence',
  'timezone',
  'delivery',
  'failure_delivery',
  'external_effects',
  'examples',
])

const requirementItemSchema = z.object({
  id: z.enum(REQUIREMENT_IDS),
  status: z.enum(['answered', 'defaulted', 'missing']),
  /** What the user said, in one line. */
  summary: z.string().trim().max(500).optional(),
  /** The value the builder would use, for an item that is `defaulted`. */
  proposedDefault: z.string().trim().max(500).optional(),
})

const IDENTIFIER = /^[a-zA-Z_][a-zA-Z0-9_]*$/

/** One execute input settled in Clarify, used to collect real test values before the PRD. */
const requirementInputSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(IDENTIFIER, 'Use letters, digits, and underscores, starting with a letter'),
  label: z.string().trim().min(1).max(500),
  type: z.enum([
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
  ]),
  required: z.boolean(),
  description: z.string().trim().max(500).optional(),
  format: z.enum(['url', 'verbatim', 'identifier']).optional(),
  options: z.array(z.string().trim().min(1).max(500)).min(1).max(50).optional(),
})

/** One example the user filled in Clarify, including the real link, text, or file a test needs. */
export const requirementExampleSchema = z.object({
  input: z.record(z.string(), z.unknown()),
  expectation: z.string().trim().min(1).max(4_000),
})

export const requirementsChecklistSchema = z.object({
  agentClass: z.enum(AGENT_CLASSES).nullable(),
  items: z.array(requirementItemSchema).max(REQUIREMENT_IDS.length),
  /** A background agent's agreed schedule, which the spec must use exactly. */
  schedule: scheduleSchema.nullable().optional(),
  /** Where a background agent sends each result; `none` when the user declined delivery. */
  delivery: z
    .union([
      z.literal('none'),
      z.object({
        channel: z.enum(Object.keys(DELIVERY_BLOCK_TYPES) as ['email', 'slack']),
        to: z.string().trim().min(1).max(200),
      }),
    ])
    .nullable()
    .optional(),
  /** Where a failed background run is reported; `none` when the user declined failure delivery. */
  failureDelivery: z
    .union([
      z.literal('none'),
      z.object({
        channel: z.enum(Object.keys(DELIVERY_BLOCK_TYPES) as ['email', 'slack']),
        to: z.string().trim().min(1).max(200),
      }),
    ])
    .nullable()
    .optional(),
  /** Structured inputs from the conversation, once they are settled. */
  inputs: z.array(requirementInputSchema).max(50).optional(),
  /** Example runs the user stated in chat or saved on the form. */
  examples: z.array(requirementExampleSchema).min(2).max(3).optional(),
  /** Partial sample runs already named in chat, used to prefill the optional form. */
  proposedExamples: z.array(requirementExampleSchema).min(1).max(3).optional(),
  /** How many conversation messages the checklist was assessed from. */
  messageCount: z.number().int().min(0),
})

export type RequirementsChecklist = z.infer<typeof requirementsChecklistSchema>
export type RequirementInput = z.infer<typeof requirementInputSchema>
export type RequirementExample = z.infer<typeof requirementExampleSchema>
type AgentClass = (typeof AGENT_CLASSES)[number]

/** The stored checklist, or null when none was assessed or it no longer matches the schema. */
export function readRequirements(value: unknown): RequirementsChecklist | null {
  const parsed = requirementsChecklistSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

/** Spec-shaped inputs the test-value checks can read before a spec exists. */
export function realValueSpecFromChecklist(
  checklist: RequirementsChecklist,
  goals: string
): RealValueSpec | null {
  if (!checklist.inputs || checklist.inputs.length === 0) return null
  return {
    class: checklist.agentClass ?? 'run-once',
    goal: goals,
    successCriteria: '',
    inputs: checklist.inputs,
  }
}

function requiredExampleIssues(spec: RealValueSpec, example: RequirementExample): string[] {
  const pair = new Set(sourcePairKeys(spec))
  const missingRequired = spec.inputs.flatMap((field) => {
    if (!field.required || pair.has(field.key)) return []
    const value = example.input[field.key]
    const empty =
      value === null ||
      value === undefined ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    return empty ? [`${field.label} is required`] : []
  })
  return [...missingRequired, ...exampleRealValueIssues(spec, example.input)]
}

/** True when Clarify has stored 2–3 complete example runs. */
export function checklistExamplesComplete(
  checklist: RequirementsChecklist,
  goals: string
): boolean {
  if (
    (checklist.agentClass === 'run-once' || checklist.agentClass === 'multi-step') &&
    (!checklist.inputs || checklist.inputs.length === 0)
  ) {
    return false
  }
  const examples = checklist.examples ?? []
  if (examples.length < 2) return false
  const spec = realValueSpecFromChecklist(checklist, goals)
  return examples.every((example) => {
    if (!example.expectation.trim()) return false
    if (!spec) return true
    return requiredExampleIssues(spec, example).length === 0
  })
}

/** True when the optional examples form is the better way to collect samples. */
export function checklistNeedsExamplesForm(
  checklist: RequirementsChecklist,
  goals: string
): boolean {
  const spec = realValueSpecFromChecklist(checklist, goals)
  if (!spec) return false
  const requiredCount = spec.inputs.filter((input) => input.required).length
  if (requiredCount > 3) return true
  return realValueInputs(spec).some((field) => field.kind === 'files' || field.kind === 'verbatim')
}

const CLASS_ITEMS: Record<AgentClass, RequirementId[]> = {
  'run-once': ['inputs', 'output'],
  'multi-step': ['inputs', 'output'],
  background: ['cadence', 'timezone', 'settings', 'output', 'delivery', 'failure_delivery'],
  records: ['records_entity', 'records_fields', 'records_operations', 'records_actions'],
  chat: ['chat_grounding', 'chat_tools'],
}

/** The items a checklist must settle, in asking order. */
export function requiredRequirementIds(agentClass: AgentClass | null): RequirementId[] {
  const applies = new Set<RequirementId>([
    'agent_class',
    'outcome',
    'external_effects',
    'examples',
    ...(agentClass ? CLASS_ITEMS[agentClass] : []),
  ])
  return REQUIREMENT_IDS.filter((id) => applies.has(id))
}

export interface RequirementGap {
  id: RequirementId
  label: string
  /** Set when accepting defaults would settle this item. */
  proposedDefault?: string
}

/**
 * The required items that still block the PRD. A `defaulted` item passes only when the user
 * accepted defaults and the item may be defaulted; a background agent also needs a structured
 * schedule, delivery, and failure-delivery decision, whatever the item statuses say.
 */
export function requirementGaps(
  checklist: RequirementsChecklist,
  options: { acceptDefaults: boolean; goals?: string }
): RequirementGap[] {
  const byId = new Map(checklist.items.map((item) => [item.id, item]))
  const gaps: RequirementGap[] = []
  for (const id of requiredRequirementIds(checklist.agentClass)) {
    const item = byId.get(id)
    const defaultable = !NEVER_DEFAULTED.has(id)
    const structuredMissing =
      checklist.agentClass === 'background' &&
      ((id === 'cadence' && !checklist.schedule) ||
        (id === 'delivery' && !checklist.delivery) ||
        (id === 'failure_delivery' && !checklist.failureDelivery))
    const inputsUnstructured =
      (checklist.agentClass === 'run-once' || checklist.agentClass === 'multi-step') &&
      id === 'inputs' &&
      (!checklist.inputs || checklist.inputs.length === 0)
    const examplesIncomplete =
      id === 'examples' && !checklistExamplesComplete(checklist, options.goals ?? '')
    if (
      item?.status === 'answered' &&
      !structuredMissing &&
      !inputsUnstructured &&
      !examplesIncomplete
    ) {
      continue
    }
    if (
      item?.status === 'defaulted' &&
      defaultable &&
      options.acceptDefaults &&
      !structuredMissing &&
      !inputsUnstructured &&
      !examplesIncomplete
    ) {
      continue
    }
    gaps.push({
      id,
      label: REQUIREMENT_LABELS[id],
      ...(item?.status === 'defaulted' && defaultable && item.proposedDefault
        ? { proposedDefault: item.proposedDefault }
        : {}),
    })
  }
  return gaps
}

/** True when the only gaps left are defaults the user can accept in one step. */
export function onlyDefaultsRemain(checklist: RequirementsChecklist, goals = ''): boolean {
  const strict = requirementGaps(checklist, { acceptDefaults: false, goals })
  return (
    strict.length > 0 && requirementGaps(checklist, { acceptDefaults: true, goals }).length === 0
  )
}

function sameInputKeys(
  left: RequirementsChecklist['inputs'],
  right: RequirementsChecklist['inputs']
): boolean {
  if (!left || !right || left.length !== right.length) return false
  const leftKeys = left.map((input) => input.key).sort(compareStrings)
  const rightKeys = right.map((input) => input.key).sort(compareStrings)
  return leftKeys.every((key, index) => key === rightKeys[index])
}

/** True when a run-once or multi-step checklist marked inputs answered without listing them. */
export function checklistMissingStructuredInputs(checklist: RequirementsChecklist): boolean {
  return (
    (checklist.agentClass === 'run-once' || checklist.agentClass === 'multi-step') &&
    (!checklist.inputs || checklist.inputs.length === 0)
  )
}

/**
 * Keeps the inputs and examples the user already saved when a later chat turn reassesses the
 * conversation. A model reply must not wipe a real link, pasted text, or file. Examples stay
 * only when the reassessed input keys still match.
 */
function examplesDiffer(
  left: RequirementExample[] | undefined,
  right: RequirementExample[] | undefined
): boolean {
  return JSON.stringify(left ?? []) !== JSON.stringify(right ?? [])
}

function keepFilledValues(
  stored: RequirementExample,
  assessed: RequirementExample
): RequirementExample {
  const input = { ...assessed.input }
  for (const [key, value] of Object.entries(stored.input)) {
    const next = input[key]
    const storedFilled =
      value !== null &&
      value !== undefined &&
      value !== '' &&
      !(Array.isArray(value) && value.length === 0)
    const assessedEmpty =
      next === null ||
      next === undefined ||
      next === '' ||
      (Array.isArray(next) && next.length === 0)
    if (storedFilled && assessedEmpty) input[key] = value
  }
  return {
    input,
    expectation: assessed.expectation.trim() || stored.expectation,
  }
}

function completeExamples(
  checklist: RequirementsChecklist,
  examples: RequirementExample[] | undefined,
  goals: string
): RequirementExample[] | undefined {
  if (!examples || examples.length < 2) return undefined
  return checklistExamplesComplete({ ...checklist, examples }, goals) ? examples : undefined
}

function mergeExamples(
  stored: RequirementsChecklist | null,
  assessed: RequirementsChecklist,
  inputs: RequirementsChecklist['inputs'],
  goals: string
): RequirementExample[] | undefined {
  const keysMatch = !stored?.inputs || sameInputKeys(stored.inputs, inputs)
  const storedExamples = keysMatch ? stored?.examples : undefined
  const probe: RequirementsChecklist = {
    ...(stored ?? assessed),
    ...assessed,
    ...(inputs ? { inputs } : {}),
  }
  const storedComplete = completeExamples(probe, storedExamples, goals)
  const assessedComplete = completeExamples(probe, assessed.examples, goals)
  if (!storedComplete) return assessedComplete ?? storedExamples
  if (!assessedComplete || !examplesDiffer(storedComplete, assessedComplete)) return storedComplete
  return assessedComplete.map((example, index) =>
    storedComplete[index] ? keepFilledValues(storedComplete[index], example) : example
  )
}

export function mergeAssessedRequirements(
  stored: RequirementsChecklist | null,
  assessed: RequirementsChecklist,
  goals: string
): RequirementsChecklist {
  const inputs = assessed.inputs && assessed.inputs.length > 0 ? assessed.inputs : stored?.inputs
  const examples = mergeExamples(stored, assessed, inputs, goals)
  const incompleteAssessed =
    assessed.examples && assessed.examples.length > 0 && !examples ? assessed.examples : undefined
  const proposedExamples =
    incompleteAssessed ??
    (assessed.proposedExamples && assessed.proposedExamples.length > 0
      ? assessed.proposedExamples
      : stored?.proposedExamples)
  const failureDelivery = assessed.failureDelivery ?? stored?.failureDelivery
  const merged: RequirementsChecklist = {
    ...assessed,
    ...(inputs ? { inputs } : {}),
    ...(examples ? { examples } : {}),
    ...(proposedExamples ? { proposedExamples } : {}),
    ...(failureDelivery ? { failureDelivery } : {}),
  }
  const complete = checklistExamplesComplete(merged, goals)
  const items = merged.items.some((item) => item.id === 'examples')
    ? merged.items.map((item) =>
        item.id === 'examples'
          ? complete
            ? {
                id: 'examples' as const,
                status: 'answered' as const,
                summary: `${merged.examples?.length ?? 0} examples`,
              }
            : { id: 'examples' as const, status: 'missing' as const }
          : item
      )
    : [
        ...merged.items,
        complete
          ? {
              id: 'examples' as const,
              status: 'answered' as const,
              summary: `${merged.examples?.length ?? 0} examples`,
            }
          : { id: 'examples' as const, status: 'missing' as const },
      ]
  if (!complete) return { ...merged, items }
  return { ...merged, items, proposedExamples: undefined }
}

/** A short transcript recap of the stored example runs. */
export function recapRequirementExamples(examples: RequirementExample[]): string {
  const lines = examples.map((example, index) => {
    const fields = Object.entries(example.input)
      .flatMap(([key, value]) => {
        if (value === null || value === undefined || value === '') return []
        const text = typeof value === 'string' ? value : JSON.stringify(value)
        return [`${key}: ${text}`]
      })
      .join('; ')
    return `Example ${index + 1}: ${fields || 'no extra inputs'}. Expected: ${example.expectation}`
  })
  return `Saved these example runs:\n${lines.join('\n')}`
}
