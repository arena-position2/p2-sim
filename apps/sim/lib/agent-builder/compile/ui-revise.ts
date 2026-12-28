import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import { type AgentUiSlots, readAgentUiSlots } from '@/lib/agent-builder/compile/ui'
import { AGENT_BUILDER_DOMAIN_GUIDANCE } from '@/lib/agent-builder/domain-guidance'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { type AgentSpec, agentSpecSchema } from '@/lib/agent-builder/spec'
import { readThemeOverride, type ThemeOverride } from '@/lib/app-builder/revise'
import { UI_RESULTS, type UiResult } from '@/lib/app-builder/ui-contract'

const logger = createLogger('AgentBuilderUiRevise')

const MAX_HISTORY_TURNS = 8
const MAX_TURN_CHARS = 2_000
const MAX_REPLY_CHARS = 600

export interface UiChatTurn {
  role: 'user' | 'assistant'
  content: string
}

/** What one revision request asks for, after its patch was checked against the agent spec. */
export type UiRevisionPlan =
  | { tier: 'none'; reply: string }
  | { tier: 'theme'; reply: string; theme: ThemeOverride }
  | { tier: 'slots'; reply: string; slots: AgentUiSlots }
  | { tier: 'layout'; reply: string; result: UiResult }
  | { tier: 'template'; reply: string; template: 'report' | 'dashboard' }
  | { tier: 'data'; reply: string; spec: AgentSpec; summary: string }

function specSummary(spec: AgentSpec): string {
  return JSON.stringify(
    {
      class: spec.class,
      name: spec.name,
      goal: spec.goal,
      inputs: spec.inputs,
      output: spec.output,
      ui: spec.ui,
    },
    null,
    2
  )
}

async function askJson(system: string, user: string, maxTokens: number): Promise<unknown> {
  const { config, provider } = getAgentBuilderProvider()
  let raw = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    temperature: 0,
    maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  })) {
    if (chunk.type === 'text' && chunk.content) raw += chunk.content
  }
  const match = /\{[\s\S]*\}/.exec(raw)
  if (!match) throw new Error('The model returned no JSON')
  return JSON.parse(match[0])
}

/**
 * Asks the model for the screen copy (titles, labels, placeholders, which columns and metrics to
 * show). The reply only fills slots; {@link readAgentUiSlots} drops anything the spec does not
 * have, and any failure falls back to `current`.
 */
export async function fillAgentUiSlots(
  spec: AgentSpec,
  current: AgentUiSlots
): Promise<AgentUiSlots> {
  try {
    const reply = await askJson(
      [
        'You write the on-screen copy for an AI agent app. The layout is fixed; you only fill text slots.',
        AGENT_BUILDER_DOMAIN_GUIDANCE,
        'Keep titles under 6 words and helper text to one short sentence. Use plain words. Never replace a confirmed value with an invented one.',
        'Labels in "inputs", "fieldLabels", and "itemLabels" may only use the keys already present.',
        '"columns" and "metrics" pick and order keys from the current values; never invent a key.',
        'Respond ONLY with the full slots JSON object.',
      ].join('\n'),
      [
        `Agent spec:\n${specSummary(spec)}`,
        `\nCurrent slots:\n${JSON.stringify(current, null, 2)}`,
      ].join('\n'),
      2_000
    )
    return readAgentUiSlots(spec, { ...current, ...(isRecordLike(reply) ? reply : {}) })
  } catch (error) {
    logger.warn('Could not fill agent UI copy', {
      agentName: spec.name,
      error: getErrorMessage(error),
    })
    return current
  }
}

function readReply(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim()
    ? value.trim().slice(0, MAX_REPLY_CHARS)
    : fallback
}

function readHistory(history: UiChatTurn[]): string {
  return history
    .slice(-MAX_HISTORY_TURNS)
    .map((turn) => `${turn.role}: ${turn.content.slice(0, MAX_TURN_CHARS)}`)
    .join('\n')
}

/** Builds the spec a data change proposes. Only `inputs`, `output`, and `ui.features` may change. */
function readDataChange(spec: AgentSpec, value: unknown): AgentSpec | null {
  if (!isRecordLike(value)) return null
  const nextUi =
    isRecordLike(value.ui) && value.ui.features !== undefined
      ? { ...spec.ui, features: value.ui.features }
      : spec.ui
  const parsed = agentSpecSchema.safeParse({
    ...spec,
    ui: nextUi,
    ...(value.inputs !== undefined ? { inputs: value.inputs } : {}),
    ...(value.output !== undefined ? { output: value.output } : {}),
    ...(value.records !== undefined ? { records: value.records } : {}),
    ...(value.tools !== undefined ? { tools: value.tools } : {}),
    ...(value.background !== undefined ? { background: value.background } : {}),
  })
  return parsed.success ? parsed.data : null
}

/**
 * Classifies one UI edit request into the narrowest tier that satisfies it and reads that tier's
 * patch. Colors are `theme`, copy and shown fields are `slots`, the result layout is `layout`,
 * and anything that changes what the agent takes or returns is `data`, which is only proposed.
 */
export async function planUiRevision(params: {
  spec: AgentSpec
  slots: AgentUiSlots
  theme: ThemeOverride
  message: string
  history: UiChatTurn[]
}): Promise<UiRevisionPlan> {
  const { spec, slots, theme, message, history } = params
  const layouts =
    spec.class === 'records'
      ? 'table, cards'
      : spec.class === 'chat'
        ? 'prose'
        : UI_RESULTS.join(', ')
  let reply: unknown
  try {
    reply = await askJson(
      [
        'You edit the UI of an AI agent app. Pick the narrowest tier that does what the user asked:',
        AGENT_BUILDER_DOMAIN_GUIDANCE,
        '- "theme": colors only. Return "theme" with hex values for slots c1..c12 (c1 and c2 drive the primary gradient).',
        '- "slots": text, labels, placeholders, and which output fields show as columns or metrics. A records screen also has newLabel (the create button), deleteConfirm, actionLabels, and formFieldLabels. Return "slots" with ONLY the keys you change, using the current slot shape.',
        `- "layout": how the result is shown. Return "result" as one of: ${layouts}. Chat agents keep their layout.`,
        '- "template": the user wants a report or a dashboard. Return "template" as "report" or "dashboard". Bindings stay as they are.',
        '- "data": the user wants the agent to take a new input, return a new field, change record fields, tools, schedule, or add a screen control such as copy, feedback, or export. Return "dataChange" with the full new "inputs", "output", "records", "tools", "background", and/or "ui": { "features": ... } in the agent spec shape, and "summary" saying what changes. If a dashboard needs data the agent does not return, propose that output change.',
        '- "none": the request is a question, is unclear, or cannot be done in the UI. If it is unclear, ask what the user meant in "reply". Explain otherwise.',
        'Never change inputs, outputs, or what the app sends unless the tier is "data". Never invent a confirmed real value.',
        'Respond ONLY with JSON: {"tier": "...", "reply": "<one or two sentences to the user>", ...tier fields}',
      ].join('\n'),
      [
        `Agent spec:\n${specSummary(spec)}`,
        `\nCurrent slots:\n${JSON.stringify(slots, null, 2)}`,
        `\nCurrent theme:\n${JSON.stringify(theme)}`,
        history.length > 0 ? `\nEarlier turns:\n${readHistory(history)}` : '',
        `\nRequest:\n${message.slice(0, MAX_TURN_CHARS)}`,
      ].join('\n'),
      3_000
    )
  } catch (error) {
    logger.warn('Could not plan an agent UI revision', {
      agentName: spec.name,
      error: getErrorMessage(error),
    })
    return { tier: 'none', reply: 'I could not work out that change.' }
  }
  if (!isRecordLike(reply)) return { tier: 'none', reply: 'I could not work out that change.' }

  const text = readReply(reply.reply, 'Done.')
  switch (reply.tier) {
    case 'theme': {
      const next = { ...theme, ...readThemeOverride(reply.theme) }
      return { tier: 'theme', reply: text, theme: next }
    }
    case 'slots': {
      const patch = isRecordLike(reply.slots) ? reply.slots : {}
      const merged = {
        ...slots,
        ...patch,
        inputs: { ...slots.inputs, ...(isRecordLike(patch.inputs) ? patch.inputs : {}) },
        fieldLabels: {
          ...slots.fieldLabels,
          ...(isRecordLike(patch.fieldLabels) ? patch.fieldLabels : {}),
        },
        itemLabels: {
          ...slots.itemLabels,
          ...(isRecordLike(patch.itemLabels) ? patch.itemLabels : {}),
        },
        actionLabels: {
          ...slots.actionLabels,
          ...(isRecordLike(patch.actionLabels) ? patch.actionLabels : {}),
        },
        formFieldLabels: {
          ...slots.formFieldLabels,
          ...(isRecordLike(patch.formFieldLabels) ? patch.formFieldLabels : {}),
        },
      }
      return { tier: 'slots', reply: text, slots: readAgentUiSlots(spec, merged) }
    }
    case 'layout': {
      const result = UI_RESULTS.find((value) => value === reply.result)
      const recordsLayout = result === 'table' || result === 'cards'
      if (!result || spec.class === 'chat' || (spec.class === 'records' && !recordsLayout)) {
        return { tier: 'none', reply: 'That layout is not available for this agent.' }
      }
      return { tier: 'layout', reply: text, result }
    }
    case 'template': {
      const template =
        reply.template === 'report' || reply.template === 'dashboard' ? reply.template : null
      if (!template || spec.class === 'chat' || spec.class === 'records') {
        return { tier: 'none', reply: 'That template is not available for this agent.' }
      }
      return { tier: 'template', reply: text, template }
    }
    case 'data': {
      const next = readDataChange(spec, reply.dataChange)
      if (!next)
        return { tier: 'none', reply: 'I could not turn that into a valid change to the agent.' }
      return { tier: 'data', reply: text, spec: next, summary: readReply(reply.summary, text) }
    }
    default:
      return { tier: 'none', reply: text }
  }
}
