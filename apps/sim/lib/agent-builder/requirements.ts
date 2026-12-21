import { z } from 'zod'
import { AGENT_CLASSES, DELIVERY_BLOCK_TYPES, scheduleSchema } from '@/lib/agent-builder/spec'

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
  'external_effects',
])

const requirementItemSchema = z.object({
  id: z.enum(REQUIREMENT_IDS),
  status: z.enum(['answered', 'defaulted', 'missing']),
  /** What the user said, in one line. */
  summary: z.string().trim().max(500).optional(),
  /** The value the builder would use, for an item that is `defaulted`. */
  proposedDefault: z.string().trim().max(500).optional(),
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
  /** How many conversation messages the checklist was assessed from. */
  messageCount: z.number().int().min(0),
})

export type RequirementsChecklist = z.infer<typeof requirementsChecklistSchema>
type AgentClass = (typeof AGENT_CLASSES)[number]

/** The stored checklist, or null when none was assessed or it no longer matches the schema. */
export function readRequirements(value: unknown): RequirementsChecklist | null {
  const parsed = requirementsChecklistSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

const CLASS_ITEMS: Record<AgentClass, RequirementId[]> = {
  'run-once': ['inputs', 'output'],
  'multi-step': ['inputs', 'output'],
  background: ['cadence', 'timezone', 'settings', 'output', 'delivery'],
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
 * schedule and delivery decision, whatever the item statuses say.
 */
export function requirementGaps(
  checklist: RequirementsChecklist,
  options: { acceptDefaults: boolean }
): RequirementGap[] {
  const byId = new Map(checklist.items.map((item) => [item.id, item]))
  const gaps: RequirementGap[] = []
  for (const id of requiredRequirementIds(checklist.agentClass)) {
    const item = byId.get(id)
    const defaultable = !NEVER_DEFAULTED.has(id)
    const structuredMissing =
      checklist.agentClass === 'background' &&
      ((id === 'cadence' && !checklist.schedule) || (id === 'delivery' && !checklist.delivery))
    if (item?.status === 'answered' && !structuredMissing) continue
    if (
      item?.status === 'defaulted' &&
      defaultable &&
      options.acceptDefaults &&
      !structuredMissing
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
export function onlyDefaultsRemain(checklist: RequirementsChecklist): boolean {
  const strict = requirementGaps(checklist, { acceptDefaults: false })
  return strict.length > 0 && requirementGaps(checklist, { acceptDefaults: true }).length === 0
}
