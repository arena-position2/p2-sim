import { isRecordLike, toRecord } from '@sim/utils/object'
import {
  type AgentSpec,
  CHAT_CONVERSATION_KEY,
  CHAT_MESSAGE_KEY,
  carriedStageInputs,
  type OutputSchemaNode,
  RECORDS_ANY_FILTER_VALUE,
  type RecordField,
  type RecordOperation,
  recordActionWorkflowId,
  recordOperationWorkflowId,
  stageWorkflowId,
} from '@/lib/agent-builder/spec'
import { describeDelivery, describeSchedule } from '@/lib/agent-builder/spec/background'
import type { BindingContract } from '@/lib/app-builder/binding-contract'
import { buildInputContract, type InputContract } from '@/lib/app-builder/input-contract'
import { buildUiContract, type UiContract } from '@/lib/app-builder/ui-contract'

type SpecInput = AgentSpec['inputs'][number]

/** The run target every compiled screen writes to and reads from. */
const RESULT_TARGET = '/data/result'
const RUNNING = { $state: '/run/status', eq: 'running' }
const FAILED = { $state: '/run/status', eq: 'error' }
const DONE = { $state: '/run/status', eq: 'done' }
const NOT_STARTED = {
  $and: [
    { $state: '/run/status', neq: 'running' },
    { $state: '/run/status', neq: 'done' },
  ],
}
const NO_CONVERSATION = { $state: '/ui/activeConversation', not: true }
const HAS_CONVERSATION = { $state: '/ui/activeConversation' }
const CHAT_WAITING = {
  $and: [RUNNING, { $state: '/run/live/content', not: true }],
}
const CHAT_LIVE_REPLY = {
  $and: [RUNNING, { $state: '/run/live/content' }],
}

const MAX_TEXT = 300
const MAX_DEFAULT_COLUMNS = 6
const MAX_DEFAULT_METRICS = 4

interface UiElement {
  type: string
  props: Record<string, unknown>
  children?: string[]
  visible?: unknown
  on?: Record<string, unknown>
  watch?: Record<string, unknown>
  repeat?: { statePath: string; key?: string }
}

interface CompiledUiSpec {
  root: string
  elements: Record<string, UiElement>
  state: Record<string, unknown>
}

/**
 * The copy and presentation choices a UI edit may change. Everything else in the tree (inputs,
 * the endpoint call, bindings, status handling) comes from the agent spec and is not editable here.
 */
export interface AgentUiSlots {
  title: string
  subtitle: string
  inputsTitle: string
  runLabel: string
  inputs: Record<string, { label: string; placeholder: string }>
  resultTitle: string
  emptyTitle: string
  emptyText: string
  /** Labels for top-level output fields. */
  fieldLabels: Record<string, string>
  /** Labels for the fields of each list row or card. */
  itemLabels: Record<string, string>
  /** Row fields shown, in order, as table columns or card fields. */
  columns: string[]
  /** Numeric and boolean output fields shown, in order, as metrics. */
  metrics: string[]
  /** The row field used as each card's title. */
  cardTitle: string | null
  composerPlaceholder: string
  newChatLabel: string
  assistantName: string
  entitySingular?: string
  entityPlural?: string
  newLabel?: string
  deleteConfirm?: string
  actionLabels?: Record<string, string>
  formFieldLabels?: Record<string, string>
}

export interface CompiledAgentUi {
  spec: CompiledUiSpec
  /** Slot id (such as `runLabel` or `itemLabels.score`) to the element ids it renders into. */
  slotMap: Record<string, string[]>
}

interface ExtraListView {
  key: string
  itemKeys: string[]
}

interface OutputView {
  listKey: string | null
  lift: string | null
  itemKeys: string[]
  itemStringKeys: string[]
  itemNumericKeys: string[]
  metricKeys: string[]
  textKeys: string[]
  stringListKeys: string[]
  extraLists: ExtraListView[]
  nestedKeys: string[]
  scalarTypes: Record<string, OutputSchemaNode['type']>
}

function humanize(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase()
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key
}

function isScalar(node: OutputSchemaNode): boolean {
  return node.type !== 'object' && node.type !== 'array'
}

function outputView(spec: AgentSpec): OutputView {
  const empty: OutputView = {
    listKey: null,
    lift: null,
    itemKeys: [],
    itemStringKeys: [],
    itemNumericKeys: [],
    metricKeys: [],
    textKeys: [],
    stringListKeys: [],
    extraLists: [],
    nestedKeys: [],
    scalarTypes: {},
  }
  if (spec.output.kind !== 'structured') return empty
  const { schema, listPath, lift } = spec.output
  const properties = schema.properties ?? {}
  const listKey = listPath ?? null
  const itemSchema = listKey ? properties[listKey]?.items : undefined
  const rowSchema = lift ? itemSchema?.properties?.[lift] : itemSchema
  const rowFields = Object.entries(rowSchema?.properties ?? {}).filter(([, node]) => isScalar(node))
  const view: OutputView = {
    ...empty,
    listKey,
    lift: lift ?? null,
    itemKeys: rowFields.map(([key]) => key),
    itemStringKeys: rowFields.filter(([, node]) => node.type === 'string').map(([key]) => key),
    itemNumericKeys: rowFields
      .filter(([, node]) => node.type === 'number' || node.type === 'integer')
      .map(([key]) => key),
  }
  for (const [key, node] of Object.entries(properties)) {
    if (key === listKey) continue
    if (node.type === 'number' || node.type === 'integer' || node.type === 'boolean') {
      view.metricKeys.push(key)
      view.scalarTypes[key] = node.type
    } else if (node.type === 'string') {
      view.textKeys.push(key)
      view.scalarTypes[key] = node.type
    } else if (node.type === 'array' && node.items?.type === 'string') {
      view.stringListKeys.push(key)
    } else if (node.type === 'array' && node.items?.type === 'object') {
      const extraFields = Object.entries(node.items.properties ?? {}).filter(([, field]) =>
        isScalar(field)
      )
      view.extraLists.push({ key, itemKeys: extraFields.map(([fieldKey]) => fieldKey) })
    } else if (node.type === 'object' || node.type === 'array') {
      view.textKeys.push(key)
      view.nestedKeys.push(key)
    }
  }
  return view
}

function formInputs(spec: AgentSpec): SpecInput[] {
  return spec.class === 'chat'
    ? spec.inputs.filter((input) => input.key !== CHAT_MESSAGE_KEY)
    : spec.inputs
}

function exampleText(input: SpecInput): string {
  if (input.example === undefined || input.example === null) return ''
  return (typeof input.example === 'string' ? input.example : JSON.stringify(input.example)).slice(
    0,
    MAX_TEXT
  )
}

/** Copy derived from the spec alone, used until a slot fill or an edit replaces it. */
export function defaultAgentUiSlots(spec: AgentSpec): AgentUiSlots {
  const view = outputView(spec)
  const records = spec.class === 'records' ? spec.records : undefined
  const columns = records
    ? records.fields.filter((field) => field.showInList).map((field) => field.key)
    : view.itemKeys.slice(0, MAX_DEFAULT_COLUMNS)
  return {
    title: spec.name,
    subtitle: spec.goal.slice(0, MAX_TEXT),
    inputsTitle: spec.class === 'chat' ? 'Context' : 'Inputs',
    runLabel: spec.class === 'background' ? 'Run now' : 'Run',
    inputs: Object.fromEntries(
      formInputs(spec).map((input) => [
        input.key,
        { label: input.label, placeholder: exampleText(input) },
      ])
    ),
    resultTitle: records ? records.entity.plural : 'Result',
    emptyTitle:
      spec.class === 'chat'
        ? 'No conversation yet'
        : records
          ? `No ${records.entity.plural.toLowerCase()} yet`
          : 'No result yet',
    emptyText:
      spec.class === 'chat'
        ? 'Start a chat to talk to the agent.'
        : records
          ? `Create your first ${records.entity.singular.toLowerCase()} to get started.`
          : spec.class === 'background'
            ? 'Run it now, or wait for the next scheduled run.'
            : 'Fill in the inputs and run the agent.',
    fieldLabels: Object.fromEntries(
      [
        ...view.metricKeys,
        ...view.textKeys,
        ...view.stringListKeys,
        ...view.extraLists.map((list) => list.key),
      ].map((key) => [key, humanize(key)])
    ),
    itemLabels: records
      ? Object.fromEntries(records.fields.map((field) => [field.key, field.label]))
      : Object.fromEntries(view.itemKeys.map((key) => [key, humanize(key)])),
    columns,
    metrics: view.metricKeys.slice(0, MAX_DEFAULT_METRICS),
    cardTitle: records
      ? (records.fields.find(
          (field) =>
            field.showInList &&
            (field.type === 'string' || field.type === 'select' || field.type === 'date')
        )?.key ??
        records.fields.find((field) => field.showInList)?.key ??
        null)
      : (view.itemStringKeys[0] ?? null),
    composerPlaceholder: `Message ${spec.name}…`,
    newChatLabel: 'New chat',
    assistantName: spec.name,
    ...(records
      ? {
          entitySingular: records.entity.singular,
          entityPlural: records.entity.plural,
          newLabel: `New ${records.entity.singular}`,
          deleteConfirm: `Delete this ${records.entity.singular.toLowerCase()}?`,
          actionLabels: Object.fromEntries(
            records.actions.map((action) => [action.id, action.label])
          ),
          formFieldLabels: Object.fromEntries(
            records.fields
              .filter((field) => field.editable)
              .map((field) => [field.key, field.label])
          ),
        }
      : {}),
  }
}

function readText(value: unknown, fallback: string, max = MAX_TEXT): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim().slice(0, max)
  return trimmed || fallback
}

function readLabels(value: unknown, defaults: Record<string, string>): Record<string, string> {
  const source = isRecordLike(value) ? value : {}
  return Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [key, readText(source[key], fallback)])
  )
}

function readKeyList(value: unknown, allowed: string[], fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback
  const allowedSet = new Set(allowed)
  return [
    ...new Set(
      value.filter((key): key is string => typeof key === 'string' && allowedSet.has(key))
    ),
  ]
}

/**
 * Reads slot values from an untrusted source (a model reply or a stored row) onto the spec's
 * defaults. Labels for fields the spec does not have, and columns or metrics outside the output
 * schema, are dropped, so no slot can point the screen at data the agent does not return.
 */
export function readAgentUiSlots(spec: AgentSpec, value: unknown): AgentUiSlots {
  const defaults = defaultAgentUiSlots(spec)
  const view = outputView(spec)
  const source = isRecordLike(value) ? value : {}
  const inputSource = isRecordLike(source.inputs) ? source.inputs : {}
  const columns = readKeyList(source.columns, view.itemKeys, defaults.columns)
  return {
    title: readText(source.title, defaults.title),
    subtitle: readText(source.subtitle, defaults.subtitle),
    inputsTitle: readText(source.inputsTitle, defaults.inputsTitle),
    runLabel: readText(source.runLabel, defaults.runLabel, 60),
    inputs: Object.fromEntries(
      Object.entries(defaults.inputs).map(([key, fallback]) => {
        const entry = isRecordLike(inputSource[key]) ? inputSource[key] : {}
        return [
          key,
          {
            label: readText(entry.label, fallback.label),
            placeholder:
              typeof entry.placeholder === 'string'
                ? entry.placeholder.trim().slice(0, MAX_TEXT)
                : fallback.placeholder,
          },
        ]
      })
    ),
    resultTitle: readText(source.resultTitle, defaults.resultTitle),
    emptyTitle: readText(source.emptyTitle, defaults.emptyTitle),
    emptyText: readText(source.emptyText, defaults.emptyText),
    fieldLabels: readLabels(source.fieldLabels, defaults.fieldLabels),
    itemLabels: readLabels(source.itemLabels, defaults.itemLabels),
    columns: columns.length > 0 ? columns : defaults.columns,
    metrics: readKeyList(source.metrics, view.metricKeys, defaults.metrics),
    cardTitle:
      typeof source.cardTitle === 'string' &&
      (spec.class === 'records' && spec.records
        ? spec.records.fields.some((field) => field.showInList && field.key === source.cardTitle)
        : view.itemStringKeys.includes(source.cardTitle))
        ? source.cardTitle
        : defaults.cardTitle,
    composerPlaceholder: readText(source.composerPlaceholder, defaults.composerPlaceholder),
    newChatLabel: readText(source.newChatLabel, defaults.newChatLabel, 60),
    assistantName: readText(source.assistantName, defaults.assistantName),
    ...(spec.class === 'records' && spec.records
      ? {
          entitySingular: readText(
            source.entitySingular,
            defaults.entitySingular ?? spec.records.entity.singular
          ),
          entityPlural: readText(
            source.entityPlural,
            defaults.entityPlural ?? spec.records.entity.plural
          ),
          newLabel: readText(
            source.newLabel,
            defaults.newLabel ?? `New ${spec.records.entity.singular}`
          ),
          deleteConfirm: readText(
            source.deleteConfirm,
            defaults.deleteConfirm ?? `Delete this ${spec.records.entity.singular.toLowerCase()}?`
          ),
          actionLabels: readLabels(
            source.actionLabels,
            defaults.actionLabels ??
              Object.fromEntries(spec.records.actions.map((action) => [action.id, action.label]))
          ),
          formFieldLabels: readLabels(
            source.formFieldLabels,
            defaults.formFieldLabels ??
              Object.fromEntries(
                spec.records.fields
                  .filter((field) => field.editable)
                  .map((field) => [field.key, field.label])
              )
          ),
        }
      : {}),
  }
}

class TreeBuilder {
  readonly elements: Record<string, UiElement> = {}
  readonly slotMap: Record<string, string[]> = {}

  add(id: string, element: UiElement, slotIds: string[] = []): string {
    this.elements[id] = element
    for (const slotId of slotIds) {
      const ids = this.slotMap[slotId] ?? []
      ids.push(id)
      this.slotMap[slotId] = ids
    }
    return id
  }
}

function resultPath(key: string): string {
  return `${RESULT_TARGET}/${key}`
}

/** Bumped when a recompile changes the screen shape, so an edit does not silently restyle a saved screen. */
export const AGENT_UI_COMPILER_VERSION = 4

function inputElement(input: SpecInput, slot: { label: string; placeholder: string }): UiElement {
  const value = { $bindState: `/form/${input.key}` }
  const base = { label: slot.label, name: input.key, value, required: input.required }
  switch (input.type) {
    case 'boolean':
      return { type: 'toggle_switch', props: base }
    case 'number':
      return {
        type: 'form_input',
        props: { ...base, type: 'number', placeholder: slot.placeholder },
      }
    case 'object':
    case 'array':
      return {
        type: 'form_textarea',
        props: { ...base, rows: 4, placeholder: slot.placeholder || 'JSON' },
      }
    case 'files':
      return {
        type: 'form_file',
        props: { ...base, placeholder: slot.placeholder || 'Choose a file' },
      }
    default:
      if (input.format === 'verbatim') {
        return {
          type: 'form_textarea',
          props: { ...base, rows: 8, placeholder: slot.placeholder || 'Paste the text' },
        }
      }
      return {
        type: 'form_input',
        props: {
          ...base,
          ...(input.format === 'url' ? { type: 'url' } : {}),
          placeholder: slot.placeholder,
        },
      }
  }
}

function addInputs(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string[] {
  return formInputs(spec).map((input) =>
    tree.add(`input-${input.key}`, inputElement(input, slots.inputs[input.key]), [
      `inputs.${input.key}`,
    ])
  )
}

function looksLikeDateKey(key: string): boolean {
  return /date|time|day|at$/i.test(key)
}

function looksLikeCurrencyKey(key: string): boolean {
  return /amount|price|cost|revenue|spend|currency|value/i.test(key)
}

function formattedResult(view: OutputView, key: string): unknown {
  const value = { $state: resultPath(key) }
  if (view.scalarTypes[key] === 'number' || view.scalarTypes[key] === 'integer') {
    if (looksLikeCurrencyKey(key)) {
      return { $computed: 'formatCurrency', args: { value, currency: 'USD' } }
    }
    return { $computed: 'formatNumber', args: { value, decimals: 0 } }
  }
  if (view.scalarTypes[key] === 'string' && looksLikeDateKey(key)) {
    return { $computed: 'formatDate', args: { value, style: 'medium' } }
  }
  if (view.nestedKeys.includes(key)) {
    return { $computed: 'stringifyJson', args: { value } }
  }
  return value
}

function itemValue(view: OutputView, key: string): unknown {
  return view.lift
    ? { $computed: 'pick', args: { source: { $item: view.lift }, path: key } }
    : { $item: key }
}

function addStructuredResult(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string[] {
  const view = outputView(spec)
  const result = spec.ui.result
  const ids: string[] = []

  if (slots.metrics.length > 0) {
    ids.push(
      tree.add(
        'result-metrics',
        {
          type: 'metric_row',
          props: {
            metrics: slots.metrics.map((key) => ({
              label: slots.fieldLabels[key],
              value: formattedResult(view, key),
            })),
          },
        },
        ['metrics', ...slots.metrics.map((key) => `fieldLabels.${key}`)]
      )
    )
  }

  const template = spec.ui.template
  if (template === 'report') {
    if (view.stringListKeys[0]) {
      const key = view.stringListKeys[0]
      ids.push(
        tree.add('result-takeaways', {
          type: 'key_takeaways',
          props: { points: { $state: resultPath(key) } },
        })
      )
    }
    if (view.textKeys[0]) {
      ids.push(
        tree.add('result-callout', {
          type: 'info_card',
          props: {
            title: slots.fieldLabels[view.textKeys[0]],
            text: formattedResult(view, view.textKeys[0]),
          },
        })
      )
    }
  }

  if (template === 'dashboard' && view.listKey) {
    const labelKey = view.itemStringKeys[0]
    const valueKey = view.itemNumericKeys.find((key) => key !== labelKey)
    if (labelKey && valueKey) {
      ids.push(
        tree.add('result-chart', {
          type: 'chartjs_bar',
          props: {
            labels: {
              $computed: 'groupRows',
              args: {
                rows: { $state: RESULT_TARGET },
                path: view.listKey,
                by: labelKey,
                field: valueKey,
                part: 'labels',
                ...(view.lift ? { lift: view.lift } : {}),
              },
            },
            datasets: [
              {
                label: slots.itemLabels[valueKey] ?? valueKey,
                data: {
                  $computed: 'groupRows',
                  args: {
                    rows: { $state: RESULT_TARGET },
                    path: view.listKey,
                    by: labelKey,
                    field: valueKey,
                    part: 'values',
                    ...(view.lift ? { lift: view.lift } : {}),
                  },
                },
              },
            ],
          },
        })
      )
    }
  }

  const shownText = new Set(template === 'report' && view.textKeys[0] ? [view.textKeys[0]] : [])
  const shownLists = new Set(
    template === 'report' && view.stringListKeys[0] ? [view.stringListKeys[0]] : []
  )
  for (const key of view.textKeys) {
    if (shownText.has(key)) continue
    ids.push(
      tree.add(
        `result-field-${key}`,
        {
          type: 'info_card',
          props: { title: slots.fieldLabels[key], text: formattedResult(view, key) },
        },
        [`fieldLabels.${key}`]
      )
    )
  }
  for (const key of view.stringListKeys) {
    if (shownLists.has(key)) continue
    ids.push(
      tree.add(
        `result-field-${key}`,
        {
          type: 'info_card',
          props: {
            title: slots.fieldLabels[key],
            text: {
              $computed: 'join',
              args: { value: { $state: resultPath(key) }, separator: ' · ' },
            },
          },
        },
        [`fieldLabels.${key}`]
      )
    )
  }
  for (const list of view.extraLists) {
    ids.push(
      tree.add(`result-list-${list.key}`, {
        type: 'data_table_sortable',
        props: {
          columns: list.itemKeys.map((key) => ({ key, label: humanize(key) })),
          rows: {
            $computed: 'filterRows',
            args: {
              rows: { $state: RESULT_TARGET },
              path: list.key,
            },
          },
        },
      })
    )
  }

  if (!view.listKey) return ids
  const columnSlots = ['columns', ...slots.columns.map((key) => `itemLabels.${key}`)]

  if (result === 'cards') {
    const cardTitle = slots.cardTitle
    const bodyKeys = slots.columns.filter((key) => key !== cardTitle)
    tree.add(
      'result-card-fields',
      {
        type: 'key_value',
        props: {
          items: bodyKeys.map((key) => ({
            key: slots.itemLabels[key],
            description: itemValue(view, key),
          })),
        },
      },
      columnSlots
    )
    tree.add(
      'result-card',
      {
        type: 'glass_card',
        props: cardTitle ? { title: itemValue(view, cardTitle) } : {},
        children: ['result-card-fields'],
      },
      ['cardTitle']
    )
    ids.push(
      tree.add('result-cards', {
        type: 'columns',
        props: { items: [], cols: 3, gap: '1.25rem' },
        repeat: { statePath: resultPath(view.listKey) },
        children: ['result-card'],
      })
    )
    return ids
  }

  if (result === 'table' || result === 'summary') {
    ids.push(
      tree.add(
        'result-table',
        {
          type: 'data_table_sortable',
          props: {
            columns: slots.columns.map((key) => ({ key, label: slots.itemLabels[key] })),
            rows: {
              $computed: 'filterRows',
              args: {
                rows: { $state: RESULT_TARGET },
                path: view.listKey,
                ...(view.lift ? { lift: view.lift } : {}),
              },
            },
          },
        },
        columnSlots
      )
    )
  }
  return ids
}

function compileRunOnce(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  tree.add(
    'header',
    { type: 'page_header', props: { title: slots.title, subtitle: slots.subtitle } },
    ['title', 'subtitle']
  )
  const run = tree.add(
    'run',
    {
      type: 'ripple_button',
      props: { label: slots.runLabel, full_width: true },
      on: {
        press: {
          action: 'runEndpoint',
          params: {
            target: RESULT_TARGET,
            ...(spec.ui.run === 'async' ? { async: true } : {}),
          },
        },
      },
    },
    ['runLabel']
  )
  tree.add(
    'inputs',
    {
      type: 'glass_card',
      props: { title: slots.inputsTitle },
      children: [...addInputs(tree, spec, slots), run],
    },
    ['inputsTitle']
  )
  return tree.add('page', {
    type: 'columns',
    props: { items: [] },
    children: ['header', 'inputs', ...addRunResult(tree, spec, slots)],
  })
}

/** Loading, error, and empty states, then the result section `spec.ui.result` picks. */
function addRunResult(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string[] {
  tree.add('loading', { type: 'loading_skeleton', props: { lines: 4 }, visible: RUNNING })
  tree.add('failed', {
    type: 'inline_feedback_message',
    props: { type: 'error', message: { $state: '/run/error' } },
    visible: FAILED,
  })
  tree.add(
    'empty',
    {
      type: 'empty_state',
      props: { title: slots.emptyTitle, description: slots.emptyText },
      visible: NOT_STARTED,
    },
    ['emptyTitle', 'emptyText']
  )

  let sections: string[]
  if (spec.output.kind === 'structured') {
    tree.add('result-title', { type: 'heading', props: { text: slots.resultTitle } }, [
      'resultTitle',
    ])
    sections = ['result-title', ...addStructuredResult(tree, spec, slots)]
  } else if (spec.ui.result === 'summary') {
    tree.add('result-text', {
      type: 'text_block',
      props: { text: { $state: resultPath('content') } },
    })
    sections = [
      tree.add(
        'result-summary',
        { type: 'glass_card', props: { title: slots.resultTitle }, children: ['result-text'] },
        ['resultTitle']
      ),
    ]
  } else {
    tree.add('result-title', { type: 'heading', props: { text: slots.resultTitle } }, [
      'resultTitle',
    ])
    tree.add('result-text', {
      type: 'text_block',
      props: { text: { $state: resultPath('content') } },
    })
    sections = ['result-title', 'result-text']
  }
  const exportSource = spec.output.kind === 'structured' ? RESULT_TARGET : resultPath('content')
  tree.add('export', {
    type: 'ripple_button',
    props: { label: 'Export', variant: 'secondary' },
    visible: DONE,
    on: { press: { action: 'exportCsv', params: { source: exportSource } } },
  })
  tree.add('result', {
    type: 'columns',
    props: { items: [], gap: spec.ui.audience === 'client' ? '1.25rem' : '1rem' },
    visible: DONE,
    children: [...sections, 'export'],
  })
  return ['loading', 'failed', 'empty', 'result']
}

/** Where the agent app writes a background agent's schedule status and recent runs. */
export const OPS_STATE_PATH = '/ops'

function compileBackground(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  tree.add(
    'header',
    { type: 'page_header', props: { title: slots.title, subtitle: slots.subtitle } },
    ['title', 'subtitle']
  )
  tree.add('schedule-fields', {
    type: 'key_value',
    props: {
      items: [
        { key: 'Runs', description: { $state: `${OPS_STATE_PATH}/schedule` } },
        { key: 'Status', description: { $state: `${OPS_STATE_PATH}/status` } },
        { key: 'Next run', description: { $state: `${OPS_STATE_PATH}/nextRun` } },
        { key: 'Sends to', description: { $state: `${OPS_STATE_PATH}/delivery` } },
      ],
    },
  })
  const run = tree.add(
    'run',
    {
      type: 'ripple_button',
      props: { label: slots.runLabel, full_width: true },
      on: {
        press: {
          action: 'runEndpoint',
          params: { target: RESULT_TARGET, input: spec.background?.settings ?? {} },
        },
      },
    },
    ['runLabel']
  )
  tree.add('schedule', {
    type: 'glass_card',
    props: { title: 'Schedule' },
    children: ['schedule-fields', run],
  })
  tree.add('runs', {
    type: 'data_table_sortable',
    props: {
      columns: [
        { key: 'startedAt', label: 'Started' },
        { key: 'trigger', label: 'Trigger' },
        { key: 'status', label: 'Status' },
        { key: 'duration', label: 'Duration' },
      ],
      rows: { $state: `${OPS_STATE_PATH}/runs` },
      empty_text: 'No runs yet.',
    },
  })
  tree.add('history', { type: 'glass_card', props: { title: 'Recent runs' }, children: ['runs'] })
  return tree.add('page', {
    type: 'columns',
    props: { items: [] },
    children: ['header', ...addRunResult(tree, spec, slots), 'schedule', 'history'],
  })
}

function collectRunInputs(value: unknown, found: Array<Record<string, unknown>>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectRunInputs(item, found)
    return
  }
  if (!isRecordLike(value)) return
  if (value.action === 'runEndpoint' && isRecordLike(value.params)) {
    found.push(toRecord(value.params.input))
  }
  for (const child of Object.values(value)) collectRunInputs(child, found)
}

function bindsState(value: unknown, path: string): boolean {
  if (Array.isArray(value)) return value.some((item) => bindsState(item, path))
  if (!isRecordLike(value)) return false
  if (value.$state === path) return true
  return Object.values(value).some((child) => bindsState(child, path))
}

/**
 * A background screen must keep the recent runs and a run button that sends every fixed
 * setting, since a scheduled agent has no form to fill them in.
 */
export function readBackgroundScreenIssues(spec: AgentSpec, ui: CompiledAgentUi): string[] {
  if (spec.class !== 'background' || !spec.background) return []
  const issues: string[] = []
  const runs: Array<Record<string, unknown>> = []
  collectRunInputs(ui.spec.elements, runs)
  const settingKeys = Object.keys(spec.background.settings)
  if (!runs.some((input) => settingKeys.every((key) => key in input))) {
    issues.push('The screen needs a run button that sends every fixed setting.')
  }
  if (!bindsState(ui.spec.elements, `${OPS_STATE_PATH}/runs`)) {
    issues.push(`The screen must show the recent runs from ${OPS_STATE_PATH}/runs.`)
  }
  return issues
}

/** The ops state a background screen opens with, before the app loads the live status. */
function backgroundOpsState(spec: AgentSpec): Record<string, unknown> {
  const background = spec.background
  return {
    schedule: background ? describeSchedule(background.schedule) : '',
    status: 'Off',
    nextRun: 'Not scheduled',
    delivery: describeDelivery(background?.delivery) ?? 'Run history only',
    runs: [],
  }
}

function startConversation(slots: AgentUiSlots): unknown[] {
  return [
    { action: 'setState', params: { statePath: '/ui/activeConversation', value: { $id: 'chat' } } },
    {
      action: 'pushState',
      params: {
        statePath: '/ui/conversations',
        value: {
          id: { $state: '/ui/activeConversation' },
          name: slots.newChatLabel,
          subtitle: 'Today',
          last_message: '',
          group: 'Today',
        },
      },
    },
  ]
}

function compileChat(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  tree.add(
    'header',
    {
      type: 'page_header',
      props: { title: slots.title, subtitle: slots.subtitle, icon: 'sparkles' },
    },
    ['title', 'subtitle']
  )
  const contextInputs = addInputs(tree, spec, slots)
  const top = ['header']
  if (contextInputs.length > 0) {
    top.push(
      tree.add(
        'inputs',
        { type: 'glass_card', props: { title: slots.inputsTitle }, children: contextInputs },
        ['inputsTitle']
      )
    )
  }
  tree.add(
    'new-chat',
    {
      type: 'ripple_button',
      props: { label: slots.newChatLabel, icon: 'plus', variant: 'secondary' },
      on: { press: startConversation(slots) },
    },
    ['newChatLabel']
  )
  tree.add('history-search', {
    type: 'form_input',
    props: {
      name: 'search',
      placeholder: 'Search chats',
      value: { $bindState: '/filters/search' },
    },
  })
  tree.add('chat-bar', {
    type: 'columns',
    props: { items: [], layout: 'row', justify: 'between', align: 'center', gap: '0.75rem' },
    children: ['history-search', 'new-chat'],
  })
  tree.add('history', {
    type: 'conversation_list',
    props: {
      framed: false,
      compact: true,
      hide_avatar: true,
      empty_text: 'No chats yet',
      value: { $bindState: '/ui/activeConversation' },
      items: {
        $computed: 'filterRows',
        args: {
          rows: { $state: '/ui/conversations' },
          search: { $state: '/filters/search' },
          searchFields: ['name', 'last_message'],
        },
      },
    },
  })
  tree.add(
    'empty',
    {
      type: 'empty_state',
      props: {
        title: slots.emptyTitle,
        description: slots.emptyText,
        action_label: slots.newChatLabel,
      },
      visible: NO_CONVERSATION,
      on: { press: startConversation(slots) },
    },
    ['emptyTitle', 'emptyText', 'newChatLabel']
  )
  tree.add(
    'thread-header',
    {
      type: 'chat_header',
      props: { kind: 'assistant', hide_avatar: true, name: slots.assistantName },
    },
    ['assistantName']
  )
  tree.add(
    'thread-messages',
    {
      type: 'chat_sequence',
      props: {
        style: 'document',
        messages: {
          $computed: 'filterRows',
          args: {
            rows: { $state: '/ui/messages' },
            where: { conversationId: { $state: '/ui/activeConversation' } },
          },
        },
      },
      watch: {
        [resultPath('content')]: {
          action: 'pushState',
          params: {
            statePath: '/ui/messages',
            value: {
              id: { $id: 'msg' },
              conversationId: { $state: '/ui/activeConversation' },
              role: 'assistant',
              sender: slots.assistantName,
              text: { $state: resultPath('content') },
            },
          },
        },
      },
    },
    ['assistantName']
  )
  tree.add('thread-thinking', {
    type: 'expandable_text',
    props: { summary: 'Thinking', details: { $state: '/run/live/thinking' } },
    visible: { $state: '/run/live/thinking' },
  })
  tree.add('thread-live', {
    type: 'text_block',
    props: { text: { $state: '/run/live/content' } },
    visible: CHAT_LIVE_REPLY,
  })
  tree.add('thread-loading', {
    type: 'loading_dots',
    props: { size: 'sm' },
    visible: CHAT_WAITING,
  })
  tree.add('thread-error', {
    type: 'inline_feedback_message',
    props: { type: 'error', message: { $state: '/run/error' } },
    visible: FAILED,
  })
  tree.add(
    'thread-composer',
    {
      type: 'chat_composer',
      props: { placeholder: slots.composerPlaceholder, value: { $bindState: '/ui/draft' } },
      on: {
        send: [
          {
            action: 'pushState',
            params: {
              statePath: '/ui/messages',
              value: {
                id: { $id: 'msg' },
                conversationId: { $state: '/ui/activeConversation' },
                role: 'user',
                sender: 'You',
                text: { $state: '/ui/draft' },
              },
            },
          },
          {
            action: 'runEndpoint',
            params: {
              target: RESULT_TARGET,
              input: {
                [CHAT_MESSAGE_KEY]: { $state: '/ui/draft' },
                [CHAT_CONVERSATION_KEY]: { $state: '/ui/activeConversation' },
              },
            },
          },
          { action: 'setState', params: { statePath: '/ui/draft', value: '' } },
        ],
      },
    },
    ['composerPlaceholder']
  )
  tree.add('thread', {
    type: 'columns',
    props: { items: [], gap: '0.75rem' },
    visible: HAS_CONVERSATION,
    children: [
      'thread-header',
      'thread-messages',
      'thread-thinking',
      'thread-live',
      'thread-loading',
      'thread-error',
      'thread-composer',
    ],
  })
  tree.add('chat-sidebar', {
    type: 'columns',
    props: { items: [], gap: '0.75rem' },
    children: ['chat-bar', 'history'],
  })
  tree.add('thread-pane', {
    type: 'columns',
    props: { items: [], gap: '0.75rem' },
    children: ['empty', 'thread'],
  })
  tree.add('chats', {
    type: 'columns',
    props: { items: [], layout: 'sidebar-left', gap: '1.25rem' },
    children: ['chat-sidebar', 'thread-pane'],
  })
  return tree.add('page', {
    type: 'columns',
    props: { items: [], gap: '1rem' },
    children: [...top, 'chats'],
  })
}

function recordsTarget(workflowId: string): string {
  return `/data/${workflowId}`
}

/** The row the table's Edit, Delete, and AI action buttons act on. */
const RECORD_SELECTION = '/selection/record'
/** The id of the AI row action last pressed; it names the action's workflow endpoint. */
const RECORD_ROW_ACTION = '/ui/rowAction'
/** Watched when the list has no search or filter, so the first page still loads on open. */
const RECORDS_RELOAD = '/ui/reload'

function runRecordsEndpoint(workflowId: unknown, target: string, input?: Record<string, unknown>) {
  return {
    action: 'runEndpoint',
    params: { endpoint: workflowId, target, ...(input ? { input } : {}) },
  }
}

function setStateAction(statePath: string, value: unknown) {
  return { action: 'setState', params: { statePath, value } }
}

function copyRecordSelection() {
  return { action: 'copyState', params: { from: { $item: '' }, to: RECORD_SELECTION } }
}

function recordFieldInput(
  tree: TreeBuilder,
  id: string,
  field: RecordField,
  label: string,
  statePath: string,
  slotIds: string[]
): string {
  const base = { label, name: field.key, value: { $bindState: statePath } }
  const required = { required: field.required }
  const element: UiElement =
    field.type === 'select'
      ? { type: 'form_select', props: { ...base, ...required, options: field.options ?? [] } }
      : field.type === 'boolean'
        ? { type: 'toggle_switch', props: base }
        : field.type === 'json'
          ? { type: 'form_textarea', props: { ...base, ...required, rows: 4 } }
          : field.type === 'date'
            ? { type: 'form_date_picker', props: { ...base, ...required } }
            : {
                type: 'form_input',
                props: {
                  ...base,
                  ...required,
                  ...(field.type === 'number' || field.type === 'currency'
                    ? { type: 'number' }
                    : {}),
                },
              }
  return tree.add(id, element, slotIds)
}

function recordColumnType(field: RecordField | undefined): string | undefined {
  if (field?.type === 'number' || field?.type === 'currency') return 'number'
  if (field?.type === 'date') return 'date'
  return undefined
}

/**
 * The records screen follows the app builder's CRUD table recipe: a toolbar (search, refresh,
 * filter popover, create drawer), a table with Edit, Delete, and AI action row buttons, an edit
 * drawer prefilled from the clicked row, and a delete confirmation. Each operation calls its own
 * workflow endpoint, named by spec workflow id.
 */
function compileRecords(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  const records = spec.records
  if (!records) return compileRunOnce(tree, spec, slots)

  const listWfId = recordOperationWorkflowId('list')
  const listTarget = recordsTarget(listWfId)
  const has = (operation: RecordOperation) => records.operations.includes(operation)
  const singular = slots.entitySingular ?? records.entity.singular
  const plural = slots.entityPlural ?? records.entity.plural
  const fieldByKey = new Map(records.fields.map((field) => [field.key, field]))
  const hasSearch = records.fields.some((field) => field.searchable)
  const filterFields = (records.filters ?? []).flatMap((key) => {
    const field = fieldByKey.get(key)
    return field ? [field] : []
  })
  const editableFields = records.fields.filter((field) => field.editable)
  const fieldLabel = (field: RecordField) => slots.formFieldLabels?.[field.key] ?? field.label

  // runEndpoint merges `/form` into every call, so the list names each filter to override it.
  const listInput = {
    ...(hasSearch ? { search: { $state: '/filters/search' } } : {}),
    ...Object.fromEntries(
      filterFields.map((field) => [field.key, { $state: `/filters/${field.key}` }])
    ),
  }
  const runList = runRecordsEndpoint(listWfId, listTarget, listInput)
  const selected = (key: string) => ({ $state: `${RECORD_SELECTION}/${key}` })

  tree.add(
    'header',
    { type: 'page_header', props: { title: slots.title, subtitle: slots.subtitle } },
    ['title', 'subtitle']
  )

  const toolbarRight = [
    tree.add('refresh', {
      type: 'ripple_button',
      props: { label: 'Refresh', icon: 'refresh-cw', variant: 'secondary' },
      on: { press: runList },
    }),
  ]

  if (filterFields.length > 0) {
    const filterInputs = filterFields.map((field) =>
      tree.add(`filter-${field.key}`, {
        type: 'form_select',
        props: {
          label: field.label,
          name: field.key,
          options:
            field.type === 'boolean'
              ? [
                  { value: RECORDS_ANY_FILTER_VALUE, label: 'All' },
                  { value: 'true', label: 'Yes' },
                  { value: 'false', label: 'No' },
                ]
              : [
                  { value: RECORDS_ANY_FILTER_VALUE, label: 'All' },
                  ...(field.options ?? []).map((option) => ({ value: option, label: option })),
                ],
          value: { $bindState: `/filters/${field.key}` },
        },
      })
    )
    toolbarRight.push(
      tree.add('filter', {
        type: 'modal',
        props: {
          title: 'Filter',
          presentation: 'popover',
          trigger_label: 'Filter',
          trigger_icon: 'sliders-horizontal',
          trigger_variant: 'secondary',
        },
        children: filterInputs,
      })
    )
  }

  if (has('create')) {
    const createInputs = editableFields.map((field) =>
      recordFieldInput(tree, `new-${field.key}`, field, fieldLabel(field), `/form/${field.key}`, [
        `formFieldLabels.${field.key}`,
      ])
    )
    const createWfId = recordOperationWorkflowId('create')
    const create = tree.add('create', {
      type: 'ripple_button',
      props: { label: `Create ${singular.toLowerCase()}`, full_width: true },
      on: {
        press: [
          runRecordsEndpoint(
            createWfId,
            recordsTarget(createWfId),
            Object.fromEntries(
              editableFields.map((field) => [field.key, { $state: `/form/${field.key}` }])
            )
          ),
          runList,
          setStateAction('/ui/createOpen', false),
          setStateAction('/form', {}),
        ],
      },
    })
    const newLabel = slots.newLabel ?? `New ${singular.toLowerCase()}`
    toolbarRight.push(
      tree.add(
        'create-drawer',
        {
          type: 'modal',
          props: {
            title: newLabel,
            presentation: 'drawer',
            trigger_label: newLabel,
            trigger_icon: 'plus',
            open: { $bindState: '/ui/createOpen' },
          },
          children: [...createInputs, create],
        },
        ['newLabel']
      )
    )
  }

  const toolbarChildren = [
    ...(hasSearch
      ? [
          tree.add('search', {
            type: 'form_input',
            props: {
              type: 'search',
              name: 'search',
              placeholder: `Search ${plural.toLowerCase()}`,
              value: { $bindState: '/filters/search' },
            },
          }),
        ]
      : []),
    tree.add('toolbar-right', {
      type: 'columns',
      props: { items: [], layout: 'row', align: 'center', gap: '0.5rem' },
      children: toolbarRight,
    }),
  ]
  const toolbar = tree.add('toolbar', {
    type: 'columns',
    props: { items: [], layout: 'row', justify: 'between', align: 'center', gap: '0.75rem' },
    children: toolbarChildren,
  })

  const failed = tree.add('failed', {
    type: 'inline_feedback_message',
    props: { type: 'error', message: { $state: '/run/error' } },
    visible: FAILED,
  })
  const loading = tree.add('loading', {
    type: 'loading_skeleton',
    props: { lines: 3 },
    visible: RUNNING,
  })

  const visibleColumns = (
    slots.columns.length > 0
      ? slots.columns
      : records.fields.filter((field) => field.showInList).map((field) => field.key)
  ).filter((key) => fieldByKey.has(key))

  const rowActions: Array<Record<string, unknown>> = [
    ...(has('read') ? [{ id: 'open', label: 'Open', icon: 'eye' }] : []),
    ...(has('update') ? [{ id: 'edit', label: 'Edit', icon: 'pencil' }] : []),
    ...records.actions.map((action) => ({
      id: recordActionWorkflowId(action.id),
      label: slots.actionLabels?.[action.id] ?? action.label,
      icon: 'sparkles',
    })),
    ...(has('delete') ? [{ id: 'delete', label: 'Delete', icon: 'trash-2', tone: 'danger' }] : []),
  ]
  const tableEvents: Record<string, unknown> = {
    ...(has('read')
      ? {
          open: [
            runRecordsEndpoint(recordOperationWorkflowId('read'), recordsTarget('records_read'), {
              id: selected('id'),
            }),
            setStateAction('/ui/detailOpen', true),
          ],
        }
      : {}),
    ...(has('update') ? { edit: setStateAction('/ui/editOpen', true) } : {}),
    ...(has('delete') ? { delete: setStateAction('/ui/deleteOpen', true) } : {}),
    ...(records.actions.length > 0
      ? {
          action: [
            runRecordsEndpoint({ $state: RECORD_ROW_ACTION }, '/data/rowAction', {
              id: selected('id'),
            }),
            runList,
          ],
        }
      : {}),
  }
  const watchedPaths = [
    ...(hasSearch ? ['/filters/search'] : []),
    ...filterFields.map((field) => `/filters/${field.key}`),
  ]
  const listWatch = Object.fromEntries(
    (watchedPaths.length > 0 ? watchedPaths : [RECORDS_RELOAD]).map((path) => [path, runList])
  )
  const columnSlots = [
    'columns',
    'emptyText',
    ...visibleColumns.map((key) => `itemLabels.${key}`),
    ...records.actions.map((action) => `actionLabels.${action.id}`),
  ]

  let list: string
  if (spec.ui.result === 'cards') {
    const cardTitle =
      slots.cardTitle && visibleColumns.includes(slots.cardTitle)
        ? slots.cardTitle
        : (visibleColumns[0] ?? null)
    const bodyKeys = visibleColumns.filter((key) => key !== cardTitle)
    tree.add(
      'records-card-fields',
      {
        type: 'key_value',
        props: {
          items: bodyKeys.map((key) => ({
            key: slots.itemLabels[key] ?? fieldByKey.get(key)?.label ?? humanize(key),
            description: { $item: key },
          })),
        },
      },
      columnSlots
    )
    const cardActionIds: string[] = []
    if (has('read')) {
      cardActionIds.push(
        tree.add('records-card-open', {
          type: 'ripple_button',
          props: { label: 'Open', icon: 'eye', variant: 'secondary', size: 'sm' },
          on: {
            press: [
              copyRecordSelection(),
              runRecordsEndpoint(recordOperationWorkflowId('read'), recordsTarget('records_read'), {
                id: { $item: 'id' },
              }),
              setStateAction('/ui/detailOpen', true),
            ],
          },
        })
      )
    }
    if (has('update')) {
      cardActionIds.push(
        tree.add('records-card-edit', {
          type: 'ripple_button',
          props: { label: 'Edit', icon: 'pencil', variant: 'secondary', size: 'sm' },
          on: { press: [copyRecordSelection(), setStateAction('/ui/editOpen', true)] },
        })
      )
    }
    for (const action of records.actions) {
      const workflowId = recordActionWorkflowId(action.id)
      cardActionIds.push(
        tree.add(
          `records-card-${action.id}`,
          {
            type: 'ripple_button',
            props: {
              label: slots.actionLabels?.[action.id] ?? action.label,
              icon: 'sparkles',
              variant: 'secondary',
              size: 'sm',
            },
            on: {
              press: [
                copyRecordSelection(),
                setStateAction(RECORD_ROW_ACTION, workflowId),
                runRecordsEndpoint(workflowId, '/data/rowAction', { id: { $item: 'id' } }),
                runList,
              ],
            },
          },
          [`actionLabels.${action.id}`]
        )
      )
    }
    if (has('delete')) {
      cardActionIds.push(
        tree.add('records-card-delete', {
          type: 'ripple_button',
          props: {
            label: 'Delete',
            icon: 'trash-2',
            variant: 'secondary',
            size: 'sm',
          },
          on: { press: [copyRecordSelection(), setStateAction('/ui/deleteOpen', true)] },
        })
      )
    }
    const cardChildren = ['records-card-fields']
    if (cardActionIds.length > 0) {
      cardChildren.push(
        tree.add('records-card-actions', {
          type: 'columns',
          props: { items: [], layout: 'row', align: 'center', gap: '0.5rem' },
          children: cardActionIds,
        })
      )
    }
    tree.add(
      'records-card',
      {
        type: 'glass_card',
        props: cardTitle ? { title: { $item: cardTitle } } : {},
        children: cardChildren,
      },
      ['cardTitle']
    )
    tree.add(
      'records-empty',
      {
        type: 'empty_state',
        props: { title: slots.emptyTitle, description: slots.emptyText },
        visible: { $state: `${listTarget}/rows/0`, not: true },
      },
      ['emptyTitle', 'emptyText']
    )
    list = tree.add(
      'records',
      {
        type: 'columns',
        props: { items: [], cols: 3, gap: '1.25rem' },
        repeat: { statePath: `${listTarget}/rows`, key: 'id' },
        children: ['records-card'],
        watch: listWatch,
      },
      columnSlots
    )
  } else {
    list = tree.add(
      'records',
      {
        type: 'data_table_sortable',
        props: {
          columns: visibleColumns.map((key) => {
            const type = recordColumnType(fieldByKey.get(key))
            return {
              key,
              label: slots.itemLabels[key] ?? fieldByKey.get(key)?.label ?? humanize(key),
              ...(type ? { type } : {}),
            }
          }),
          rows: { $state: `${listTarget}/rows` },
          selection: { $bindState: RECORD_SELECTION },
          action: { $bindState: RECORD_ROW_ACTION },
          row_actions: rowActions,
          empty_text: slots.emptyText,
        },
        on: tableEvents,
        // The app runs each watch once on open, so the first page loads without a press.
        watch: listWatch,
      },
      columnSlots
    )
  }

  const sectionChildren =
    spec.ui.result === 'cards'
      ? [toolbar, failed, loading, 'records-empty', list]
      : [toolbar, failed, loading, list]

  if (has('update')) {
    const updateWfId = recordOperationWorkflowId('update')
    const editInputs = editableFields.map((field) =>
      recordFieldInput(
        tree,
        `edit-${field.key}`,
        field,
        fieldLabel(field),
        `${RECORD_SELECTION}/${field.key}`,
        [`formFieldLabels.${field.key}`]
      )
    )
    const save = tree.add('save', {
      type: 'ripple_button',
      props: { label: 'Save changes', full_width: true },
      on: {
        press: [
          runRecordsEndpoint(updateWfId, recordsTarget(updateWfId), {
            id: selected('id'),
            ...Object.fromEntries(editableFields.map((field) => [field.key, selected(field.key)])),
          }),
          runList,
          setStateAction('/ui/editOpen', false),
        ],
      },
    })
    sectionChildren.push(
      tree.add('edit-drawer', {
        type: 'modal',
        props: {
          title: `Edit ${singular.toLowerCase()}`,
          presentation: 'drawer',
          trigger: false,
          open: { $bindState: '/ui/editOpen' },
        },
        children: [...editInputs, save],
      })
    )
  }

  if (has('delete')) {
    const deleteWfId = recordOperationWorkflowId('delete')
    const message = tree.add(
      'delete-message',
      {
        type: 'text_block',
        props: {
          text: slots.deleteConfirm ?? `This removes the ${singular.toLowerCase()} permanently.`,
        },
      },
      ['deleteConfirm']
    )
    sectionChildren.push(
      tree.add('delete-confirm', {
        type: 'modal',
        props: {
          title: `Delete this ${singular.toLowerCase()}?`,
          trigger: false,
          open: { $bindState: '/ui/deleteOpen' },
          confirm_label: 'Delete',
          close_label: 'Cancel',
        },
        children: [message],
        on: {
          press: [
            runRecordsEndpoint(deleteWfId, recordsTarget(deleteWfId), { id: selected('id') }),
            runList,
          ],
        },
      })
    )
  }

  if (has('read')) {
    const readTarget = recordsTarget(recordOperationWorkflowId('read'))
    const detailFields = records.fields.map((field) =>
      tree.add(`detail-${field.key}`, {
        type: 'info_card',
        props: {
          title: fieldLabel(field),
          text: { $state: `${readTarget}/${field.key}` },
        },
      })
    )
    sectionChildren.push(
      tree.add('detail-drawer', {
        type: 'modal',
        props: {
          title: singular,
          presentation: 'drawer',
          trigger: false,
          open: { $bindState: '/ui/detailOpen' },
        },
        children: detailFields,
      })
    )
  }

  const section = tree.add('records-section', {
    type: 'columns',
    props: { items: [] },
    children: sectionChildren,
  })
  return tree.add('page', {
    type: 'columns',
    props: { items: [] },
    children: ['header', section],
  })
}

function stageTarget(stageId: string): string {
  return `/data/${stageWorkflowId(stageId)}`
}

/**
 * A wizard. Each stage shows the previous result, the fields the user fills, and a button that
 * runs only that stage. Moving to the next stage is a separate action, so the next workflow
 * does not run until the user continues.
 */
function compileMultiStep(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  const stages = spec.stages
  if (!stages) return compileRunOnce(tree, spec, slots)

  tree.add(
    'header',
    { type: 'page_header', props: { title: slots.title, subtitle: slots.subtitle } },
    ['title', 'subtitle']
  )
  tree.add('progress', {
    type: 'stepper',
    props: {
      steps: stages.map((stage) => ({ label: stage.title })),
      active_index: { $state: '/ui/step' },
    },
  })
  tree.add('loading', { type: 'loading_skeleton', props: { lines: 3 }, visible: RUNNING })
  tree.add('failed', {
    type: 'inline_feedback_message',
    props: { type: 'error', message: { $state: '/run/error' } },
    visible: FAILED,
  })

  const sections = stages.map((stage, index) => {
    const previous = index > 0 ? stages[index - 1] : null
    const carried = previous ? carriedStageInputs(previous.output) : []
    const children: string[] = []
    if (previous) {
      for (const field of carried) {
        children.push(
          tree.add(`stage-${index}-prior-${field.key}`, {
            type: 'info_card',
            props: {
              title: field.label,
              text: { $state: `${stageTarget(previous.id)}/${field.key}` },
            },
          })
        )
      }
    }
    for (const input of stage.inputs) {
      children.push(
        tree.add(
          `stage-${index}-input-${input.key}`,
          inputElement(input, slots.inputs[input.key] ?? { label: input.label, placeholder: '' }),
          slots.inputs[input.key] ? [`inputs.${input.key}`] : []
        )
      )
    }
    const endpointInput = {
      ...Object.fromEntries(
        carried.map((field) => [
          field.key,
          { $state: `${stageTarget(previous?.id ?? stage.id)}/${field.key}` },
        ])
      ),
      ...Object.fromEntries(
        stage.inputs.map((input) => [input.key, { $state: `/form/${input.key}` }])
      ),
    }
    children.push(
      tree.add(`stage-${index}-run`, {
        type: 'ripple_button',
        props: { label: index === stages.length - 1 ? 'Finish' : 'Run this step' },
        on: {
          press: runRecordsEndpoint(
            stageWorkflowId(stage.id),
            stageTarget(stage.id),
            endpointInput
          ),
        },
      })
    )
    const resultKeys = Object.keys(stage.output.schema.properties ?? {})
    const readyKey = stage.output.schema.required?.[0] ?? resultKeys[0]
    const stageReady = readyKey
      ? { $state: `${stageTarget(stage.id)}/${readyKey}` }
      : { $state: '/run/status', eq: 'done' }
    for (const key of resultKeys) {
      children.push(
        tree.add(`stage-${index}-result-${key}`, {
          type: 'info_card',
          props: {
            title: humanize(key),
            text: {
              $computed: 'stringifyJson',
              args: { value: { $state: `${stageTarget(stage.id)}/${key}` } },
            },
          },
          visible: { $state: `${stageTarget(stage.id)}/${key}` },
        })
      )
    }
    if (index > 0) {
      children.push(
        tree.add(`stage-${index}-back`, {
          type: 'ripple_button',
          props: { label: 'Back', variant: 'secondary' },
          on: { press: setStateAction('/ui/step', index - 1) },
        })
      )
    }
    if (index < stages.length - 1) {
      children.push(
        tree.add(`stage-${index}-next`, {
          type: 'ripple_button',
          props: { label: 'Next', variant: 'secondary' },
          visible: stageReady,
          on: { press: setStateAction('/ui/step', index + 1) },
        })
      )
    }
    return tree.add(`stage-${index}`, {
      type: 'columns',
      props: { items: [] },
      visible: { $state: '/ui/step', eq: index },
      children,
    })
  })

  return tree.add('page', {
    type: 'columns',
    props: { items: [] },
    children: ['header', 'progress', 'loading', 'failed', ...sections],
  })
}

/**
 * Builds the agent's screen from its spec: `run-once` is a form, a run button, status, and the
 * result section `spec.ui.result` picks; `chat` is a conversation list and a streaming thread;
 * `records` is a searchable/filterable table or card list with create/edit drawer, delete confirm, and AI actions;
 * `multi-step` is a wizard whose stages run one at a time; `background` is an operations screen
 * with the schedule, the next run, recent runs, and a Run now button that uses the fixed settings.
 * The same spec and slots always produce the same tree.
 */
export function compileAgentUi(spec: AgentSpec, slots: AgentUiSlots): CompiledAgentUi {
  const tree = new TreeBuilder()
  const root =
    spec.class === 'chat'
      ? compileChat(tree, spec, slots)
      : spec.class === 'records'
        ? compileRecords(tree, spec, slots)
        : spec.class === 'multi-step'
          ? compileMultiStep(tree, spec, slots)
          : spec.class === 'background'
            ? compileBackground(tree, spec, slots)
            : compileRunOnce(tree, spec, slots)
  const listKey = outputView(spec).listKey
  const state: Record<string, unknown> =
    spec.class === 'chat'
      ? {
          ui: { activeConversation: '', draft: '', conversations: [], messages: [] },
          filters: { search: '' },
        }
      : spec.class === 'records'
        ? {
            data: { [recordOperationWorkflowId('list')]: { rows: [] } },
            filters: {
              search: '',
              ...Object.fromEntries(
                (spec.records?.filters ?? []).map((key) => [key, RECORDS_ANY_FILTER_VALUE])
              ),
            },
            selection: { record: null },
            ui: {
              createOpen: false,
              editOpen: false,
              deleteOpen: false,
              detailOpen: false,
              rowAction: '',
              reload: 0,
            },
            form: {},
          }
        : spec.class === 'multi-step'
          ? { ui: { step: 0 }, form: {}, data: {} }
          : {
              ...(spec.ui.result === 'cards' && listKey
                ? { data: { result: { [listKey]: [] } } }
                : {}),
              ...(spec.class === 'background' ? { ops: backgroundOpsState(spec) } : {}),
            }
  return { spec: { root, elements: tree.elements, state }, slotMap: tree.slotMap }
}

/** The paths the compiled screen may bind, built from the output schema rather than a sample. */
export function bindingContractForSpec(spec: AgentSpec): BindingContract {
  if (spec.class === 'multi-step' && spec.stages) {
    const targets = spec.stages.map((stage) => stageTarget(stage.id))
    const defaultTarget = targets[0] ?? RESULT_TARGET
    const rest = targets.slice(1)
    return {
      version: 1,
      defaultTarget,
      unwrappedJsonStrings: false,
      lists: [],
      primaryList: null,
      fields: rest.map((statePath) => ({
        key: statePath.slice('/data/'.length),
        statePath,
        kind: 'object' as const,
      })),
      forbiddenSiblingPaths: [],
      rules: [
        'Each runEndpoint params.endpoint is a stage workflow id; its params.target is "/data/<that id>".',
      ],
    }
  }
  if (spec.class === 'records' && spec.records) {
    const listTarget = recordsTarget(recordOperationWorkflowId('list'))
    const list = {
      key: 'rows',
      statePath: `${listTarget}/rows`,
      itemKeys: ['id', ...spec.records.fields.map((field) => field.key)],
      objectRows: true,
    }
    const responseTargets = [
      ...spec.records.operations.map((operation) =>
        recordsTarget(recordOperationWorkflowId(operation))
      ),
      ...spec.records.actions.map((action) => recordsTarget(recordActionWorkflowId(action.id))),
      '/data/rowAction',
    ]
    return {
      version: 1,
      defaultTarget: listTarget,
      unwrappedJsonStrings: false,
      lists: [list],
      primaryList: list,
      fields: responseTargets
        .filter((statePath) => statePath !== listTarget)
        .map((statePath) => ({
          key: statePath.slice('/data/'.length),
          statePath,
          kind: 'object' as const,
        })),
      forbiddenSiblingPaths: [],
      rules: [
        'Each runEndpoint params.endpoint is a spec workflow id; its params.target is "/data/<that id>".',
      ],
    }
  }
  const view = outputView(spec)
  const textOutput = spec.output.kind !== 'structured'
  const fields: BindingContract['fields'] = textOutput
    ? [{ key: 'content', statePath: resultPath('content'), kind: 'scalar' }]
    : [
        ...[...view.metricKeys, ...view.textKeys].map((key) => ({
          key,
          statePath: resultPath(key),
          kind: 'scalar' as const,
        })),
        ...view.stringListKeys.map((key) => ({
          key,
          statePath: resultPath(key),
          kind: 'array' as const,
        })),
        ...view.extraLists.map((list) => ({
          key: list.key,
          statePath: resultPath(list.key),
          kind: 'array' as const,
        })),
        ...(view.listKey
          ? [{ key: view.listKey, statePath: resultPath(view.listKey), kind: 'array' as const }]
          : []),
      ]
  const list = view.listKey
    ? {
        key: view.listKey,
        statePath: resultPath(view.listKey),
        itemKeys: [...(view.lift ? [view.lift] : []), ...view.itemKeys],
        objectRows: true,
      }
    : null
  const extraLists = view.extraLists.map((entry) => ({
    key: entry.key,
    statePath: resultPath(entry.key),
    itemKeys: entry.itemKeys,
    objectRows: true,
  }))
  return {
    version: 1,
    defaultTarget: RESULT_TARGET,
    unwrappedJsonStrings: false,
    lists: [...(list ? [list] : []), ...extraLists],
    primaryList: list,
    fields,
    forbiddenSiblingPaths: fields.map((field) => `/data/${field.key}`),
    rules: [`runEndpoint params.target MUST be "${RESULT_TARGET}".`],
  }
}

/**
 * Keys the screen may post. Run-once and chat post the main workflow's start fields.
 * A records screen also posts the entity fields and the row id to the other workflows.
 */
export function inputContractForSpec(spec: AgentSpec): InputContract | null {
  const recordsKeys =
    spec.class === 'records' && spec.records
      ? [...spec.records.fields.map((field) => field.key), 'id']
      : []
  const stages = spec.class === 'multi-step' ? spec.stages : undefined
  const stageKeys = stages
    ? stages.flatMap((stage, index) => {
        const previous = stages[index - 1]
        return [
          ...stage.inputs.map((input) => input.key),
          ...(previous ? carriedStageInputs(previous.output).map((input) => input.key) : []),
        ]
      })
    : []
  const keys =
    spec.class === 'chat'
      ? [CHAT_MESSAGE_KEY, ...formInputs(spec).map((input) => input.key), CHAT_CONVERSATION_KEY]
      : spec.class === 'multi-step'
        ? stageKeys
        : [...spec.inputs.map((input) => input.key), ...recordsKeys]
  return buildInputContract({ inputFields: keys.map((key) => ({ key, type: 'string' })) })
}

export function uiContractForSpec(spec: AgentSpec): UiContract {
  return buildUiContract({
    bindingContract: bindingContractForSpec(spec),
    uiOverride: { interaction: spec.ui.interaction, result: spec.ui.result },
  })
}
