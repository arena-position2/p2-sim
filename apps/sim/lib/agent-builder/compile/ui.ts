import { isRecordLike } from '@sim/utils/object'
import {
  type AgentSpec,
  CHAT_CONVERSATION_KEY,
  CHAT_MESSAGE_KEY,
  type OutputSchemaNode,
} from '@/lib/agent-builder/spec'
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
}

export interface CompiledAgentUi {
  spec: CompiledUiSpec
  /** Slot id (such as `runLabel` or `itemLabels.score`) to the element ids it renders into. */
  slotMap: Record<string, string[]>
}

interface OutputView {
  listKey: string | null
  lift: string | null
  itemKeys: string[]
  itemStringKeys: string[]
  metricKeys: string[]
  textKeys: string[]
  stringListKeys: string[]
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
    metricKeys: [],
    textKeys: [],
    stringListKeys: [],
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
  const columns = view.itemKeys.slice(0, MAX_DEFAULT_COLUMNS)
  return {
    title: spec.name,
    subtitle: spec.goal.slice(0, MAX_TEXT),
    inputsTitle: spec.class === 'chat' ? 'Context' : 'Inputs',
    runLabel: 'Run',
    inputs: Object.fromEntries(
      formInputs(spec).map((input) => [
        input.key,
        { label: input.label, placeholder: exampleText(input) },
      ])
    ),
    resultTitle: 'Result',
    emptyTitle: spec.class === 'chat' ? 'No conversation yet' : 'No result yet',
    emptyText:
      spec.class === 'chat'
        ? 'Start a chat to talk to the agent.'
        : 'Fill in the inputs and run the agent.',
    fieldLabels: Object.fromEntries(
      [...view.metricKeys, ...view.textKeys, ...view.stringListKeys].map((key) => [
        key,
        humanize(key),
      ])
    ),
    itemLabels: Object.fromEntries(view.itemKeys.map((key) => [key, humanize(key)])),
    columns,
    metrics: view.metricKeys.slice(0, MAX_DEFAULT_METRICS),
    cardTitle: view.itemStringKeys[0] ?? null,
    composerPlaceholder: `Message ${spec.name}…`,
    newChatLabel: 'New chat',
    assistantName: spec.name,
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
      typeof source.cardTitle === 'string' && view.itemStringKeys.includes(source.cardTitle)
        ? source.cardTitle
        : defaults.cardTitle,
    composerPlaceholder: readText(source.composerPlaceholder, defaults.composerPlaceholder),
    newChatLabel: readText(source.newChatLabel, defaults.newChatLabel, 60),
    assistantName: readText(source.assistantName, defaults.assistantName),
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

function inputElement(input: SpecInput, slot: { label: string; placeholder: string }): UiElement {
  const value = { $bindState: `/form/${input.key}` }
  const base = { label: slot.label, name: input.key, value }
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
        type: 'form_input',
        props: { ...base, type: 'url', placeholder: slot.placeholder || 'https://… (file URL)' },
      }
    default:
      return { type: 'form_input', props: { ...base, placeholder: slot.placeholder } }
  }
}

function addInputs(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string[] {
  return formInputs(spec).map((input) =>
    tree.add(`input-${input.key}`, inputElement(input, slots.inputs[input.key]), [
      `inputs.${input.key}`,
    ])
  )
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
              value: { $state: resultPath(key) },
            })),
          },
        },
        ['metrics', ...slots.metrics.map((key) => `fieldLabels.${key}`)]
      )
    )
  }

  if (result === 'summary' || result === 'metrics') {
    for (const key of view.textKeys) {
      ids.push(
        tree.add(
          `result-field-${key}`,
          {
            type: 'info_card',
            props: { title: slots.fieldLabels[key], text: { $state: resultPath(key) } },
          },
          [`fieldLabels.${key}`]
        )
      )
    }
    for (const key of view.stringListKeys) {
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
      on: { press: { action: 'runEndpoint', params: { target: RESULT_TARGET } } },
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
  tree.add('result', {
    type: 'columns',
    props: { items: [], gap: '1rem' },
    visible: DONE,
    children: sections,
  })
  return tree.add('page', {
    type: 'columns',
    props: { items: [] },
    children: ['header', 'inputs', 'loading', 'failed', 'empty', 'result'],
  })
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
  tree.add('thread-live', {
    type: 'text_block',
    props: { text: { $state: '/run/live/content' } },
    visible: RUNNING,
  })
  tree.add('thread-loading', { type: 'loading_skeleton', props: { lines: 2 }, visible: RUNNING })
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
      'thread-live',
      'thread-loading',
      'thread-error',
      'thread-composer',
    ],
  })
  return tree.add('page', {
    type: 'columns',
    props: { items: [], gap: '1rem' },
    children: [...top, 'chat-bar', 'history', 'empty', 'thread'],
  })
}

/**
 * Builds the agent's screen from its spec: `run-once` is a form, a run button, status, and the
 * result section `spec.ui.result` picks; `chat` is a conversation list and a streaming thread.
 * The same spec and slots always produce the same tree.
 */
export function compileAgentUi(spec: AgentSpec, slots: AgentUiSlots): CompiledAgentUi {
  const tree = new TreeBuilder()
  const root =
    spec.class === 'chat' ? compileChat(tree, spec, slots) : compileRunOnce(tree, spec, slots)
  const listKey = outputView(spec).listKey
  const state: Record<string, unknown> =
    spec.class === 'chat'
      ? {
          ui: { activeConversation: '', draft: '', conversations: [], messages: [] },
          filters: { search: '' },
        }
      : spec.ui.result === 'cards' && listKey
        ? { data: { result: { [listKey]: [] } } }
        : {}
  return { spec: { root, elements: tree.elements, state }, slotMap: tree.slotMap }
}

/** The paths the compiled screen may bind, built from the output schema rather than a sample. */
export function bindingContractForSpec(spec: AgentSpec): BindingContract {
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
  return {
    version: 1,
    defaultTarget: RESULT_TARGET,
    unwrappedJsonStrings: false,
    lists: list ? [list] : [],
    primaryList: list,
    fields,
    forbiddenSiblingPaths: fields.map((field) => `/data/${field.key}`),
    rules: [`runEndpoint params.target MUST be "${RESULT_TARGET}".`],
  }
}

/** Start fields of the compiled main workflow, which are the only keys the screen may post. */
export function inputContractForSpec(spec: AgentSpec): InputContract | null {
  const keys =
    spec.class === 'chat'
      ? [CHAT_MESSAGE_KEY, ...formInputs(spec).map((input) => input.key), CHAT_CONVERSATION_KEY]
      : spec.inputs.map((input) => input.key)
  return buildInputContract({ inputFields: keys.map((key) => ({ key, type: 'string' })) })
}

export function uiContractForSpec(spec: AgentSpec): UiContract {
  return buildUiContract({
    bindingContract: bindingContractForSpec(spec),
    uiOverride: { interaction: spec.ui.interaction, result: spec.ui.result },
  })
}
