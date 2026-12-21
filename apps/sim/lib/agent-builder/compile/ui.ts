import { isRecordLike } from '@sim/utils/object'
import {
  type AgentSpec,
  CHAT_CONVERSATION_KEY,
  CHAT_MESSAGE_KEY,
  type OutputSchemaNode,
  recordActionWorkflowId,
  recordOperationWorkflowId,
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
  const records = spec.class === 'records' ? spec.records : undefined
  const columns = records
    ? records.fields.filter((field) => field.showInList).map((field) => field.key)
    : view.itemKeys.slice(0, MAX_DEFAULT_COLUMNS)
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
          : 'Fill in the inputs and run the agent.',
    fieldLabels: Object.fromEntries(
      [...view.metricKeys, ...view.textKeys, ...view.stringListKeys].map((key) => [
        key,
        humanize(key),
      ])
    ),
    itemLabels: records
      ? Object.fromEntries(records.fields.map((field) => [field.key, field.label]))
      : Object.fromEntries(view.itemKeys.map((key) => [key, humanize(key)])),
    columns,
    metrics: view.metricKeys.slice(0, MAX_DEFAULT_METRICS),
    cardTitle: view.itemStringKeys[0] ?? null,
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

function recordsTarget(workflowId: string): string {
  return `/data/${workflowId}`
}

function compileRecords(tree: TreeBuilder, spec: AgentSpec, slots: AgentUiSlots): string {
  const records = spec.records
  if (!records) return compileRunOnce(tree, spec, slots)

  const listWfId = recordOperationWorkflowId('list')
  const createWfId = recordOperationWorkflowId('create')
  const updateWfId = recordOperationWorkflowId('update')
  const deleteWfId = recordOperationWorkflowId('delete')
  const hasCreate = records.operations.includes('create')
  const hasUpdate = records.operations.includes('update')
  const hasDelete = records.operations.includes('delete')
  const hasSearch = records.fields.some((field) => field.searchable)

  const listInput: Record<string, unknown> = {
    ...(hasSearch ? { search: { $state: '/filters/search' } } : {}),
    ...Object.fromEntries(
      (records.filters ?? []).map((key) => [key, { $state: `/filters/${key}` }])
    ),
  }
  const runListAction = {
    action: 'runEndpoint',
    params: {
      workflowId: listWfId,
      target: recordsTarget(listWfId),
      input: listInput,
    },
  }

  const top = [
    tree.add('header-title', { type: 'heading', props: { text: slots.title, level: 1 } }, [
      'title',
    ]),
    tree.add('header-subtitle', { type: 'text', props: { text: slots.subtitle, muted: true } }, [
      'subtitle',
    ]),
  ]

  const toolbarChildren: string[] = []
  if (hasSearch) {
    toolbarChildren.push(
      tree.add('records-search', {
        type: 'input',
        props: {
          placeholder: `Search ${(slots.entityPlural ?? records.entity.plural).toLowerCase()}…`,
          value: { $bindState: '/filters/search' },
        },
        on: { submit: [runListAction] },
      })
    )
  }

  const fieldByKey = new Map(records.fields.map((field) => [field.key, field]))
  for (const key of records.filters ?? []) {
    const field = fieldByKey.get(key)
    if (!field) continue
    const options =
      field.type === 'boolean'
        ? [
            { label: 'All', value: '' },
            { label: 'Yes', value: 'true' },
            { label: 'No', value: 'false' },
          ]
        : [
            { label: `All ${field.label}`, value: '' },
            ...(field.options ?? []).map((opt) => ({ label: opt, value: opt })),
          ]
    toolbarChildren.push(
      tree.add(`records-filter-${key}`, {
        type: 'select',
        props: {
          label: field.label,
          options,
          value: { $bindState: `/filters/${key}` },
        },
        on: { change: [runListAction] },
      })
    )
  }

  toolbarChildren.push(
    tree.add('records-refresh', {
      type: 'button',
      props: { label: 'Refresh', variant: 'outline' },
      on: { press: [runListAction] },
    })
  )

  if (hasCreate) {
    toolbarChildren.push(
      tree.add(
        'records-new',
        {
          type: 'button',
          props: {
            label: slots.newLabel ?? `New ${records.entity.singular}`,
            variant: 'primary',
          },
          on: {
            press: [
              { action: 'setState', params: { statePath: '/ui/formMode', value: 'create' } },
              { action: 'setState', params: { statePath: '/ui/editingId', value: '' } },
              { action: 'setState', params: { statePath: '/form', value: {} } },
              { action: 'setState', params: { statePath: '/ui/formOpen', value: true } },
            ],
          },
        },
        ['newLabel']
      )
    )
  }

  const toolbar = tree.add('records-toolbar', {
    type: 'row',
    props: { gap: '0.5rem', wrap: true },
    children: toolbarChildren,
  })

  const visibleColumns = (
    slots.columns.length > 0
      ? slots.columns
      : records.fields.filter((f) => f.showInList).map((f) => f.key)
  ).filter((key) => fieldByKey.has(key))

  const rowActions: Array<Record<string, unknown>> = []
  if (hasUpdate) {
    rowActions.push({
      id: 'edit',
      label: 'Edit',
      on: {
        press: [
          { action: 'setState', params: { statePath: '/ui/formMode', value: 'edit' } },
          {
            action: 'setState',
            params: { statePath: '/ui/editingId', value: { $item: 'id' } },
          },
          { action: 'setState', params: { statePath: '/form', value: { $item: '.' } } },
          { action: 'setState', params: { statePath: '/ui/formOpen', value: true } },
        ],
      },
    })
  }
  for (const action of records.actions) {
    const actionWfId = recordActionWorkflowId(action.id)
    rowActions.push({
      id: action.id,
      label: slots.actionLabels?.[action.id] ?? action.label,
      on: {
        press: [
          {
            action: 'runEndpoint',
            params: {
              workflowId: actionWfId,
              target: recordsTarget(actionWfId),
              input: { id: { $item: 'id' } },
            },
          },
          runListAction,
        ],
      },
    })
  }
  if (hasDelete) {
    rowActions.push({
      id: 'delete',
      label: 'Delete',
      variant: 'destructive',
      on: {
        press: [
          {
            action: 'setState',
            params: { statePath: '/ui/deleteId', value: { $item: 'id' } },
          },
        ],
      },
    })
  }

  const list = tree.add(
    'records-list',
    {
      type: spec.ui.result === 'cards' ? 'cards' : 'table',
      props: {
        rows: { $state: `${recordsTarget(listWfId)}/rows` },
        columns: visibleColumns.map((key) => ({
          key,
          label: slots.itemLabels[key] ?? fieldByKey.get(key)?.label ?? humanize(key),
        })),
        actions: rowActions,
        emptyTitle: slots.emptyTitle,
        emptyText: slots.emptyText,
      },
    },
    ['columns', 'emptyTitle', 'emptyText', ...visibleColumns.map((k) => `itemLabels.${k}`)]
  )

  const pageChildren = [...top, toolbar, list]

  if (hasCreate || hasUpdate) {
    const editableFields = records.fields.filter((field) => field.editable)
    const formInputsIds = editableFields.map((field) => {
      const label = slots.formFieldLabels?.[field.key] ?? field.label
      const inputType =
        field.type === 'select'
          ? 'select'
          : field.type === 'boolean'
            ? 'checkbox'
            : field.type === 'json'
              ? 'textarea'
              : field.type === 'number' || field.type === 'currency'
                ? 'number'
                : field.type === 'date'
                  ? 'date'
                  : 'input'
      return tree.add(
        `records-form-${field.key}`,
        {
          type: inputType,
          props: {
            label,
            required: field.required,
            value: { $bindState: `/form/${field.key}` },
            ...(field.type === 'select'
              ? { options: (field.options ?? []).map((opt) => ({ label: opt, value: opt })) }
              : {}),
          },
        },
        [`formFieldLabels.${field.key}`]
      )
    })

    const formPayload = Object.fromEntries(
      editableFields.map((field) => [field.key, { $state: `/form/${field.key}` }])
    )
    const formButtons: string[] = []
    if (hasCreate) {
      formButtons.push(
        tree.add('records-form-create', {
          type: 'button',
          props: { label: `Create ${records.entity.singular}`, variant: 'primary' },
          visible: { $state: '/ui/formMode', eq: 'create' },
          on: {
            press: [
              {
                action: 'runEndpoint',
                params: {
                  workflowId: createWfId,
                  target: recordsTarget(createWfId),
                  input: formPayload,
                },
              },
              { action: 'setState', params: { statePath: '/ui/formOpen', value: false } },
              runListAction,
            ],
          },
        })
      )
    }
    if (hasUpdate) {
      formButtons.push(
        tree.add('records-form-update', {
          type: 'button',
          props: { label: `Save ${records.entity.singular}`, variant: 'primary' },
          visible: { $state: '/ui/formMode', eq: 'edit' },
          on: {
            press: [
              {
                action: 'runEndpoint',
                params: {
                  workflowId: updateWfId,
                  target: recordsTarget(updateWfId),
                  input: { id: { $state: '/ui/editingId' }, ...formPayload },
                },
              },
              { action: 'setState', params: { statePath: '/ui/formOpen', value: false } },
              runListAction,
            ],
          },
        })
      )
    }
    formButtons.push(
      tree.add('records-form-cancel', {
        type: 'button',
        props: { label: 'Cancel', variant: 'outline' },
        on: {
          press: [{ action: 'setState', params: { statePath: '/ui/formOpen', value: false } }],
        },
      })
    )

    pageChildren.push(
      tree.add('records-form-drawer', {
        type: 'card',
        props: { title: slots.entitySingular ?? records.entity.singular },
        visible: { $state: '/ui/formOpen' },
        children: [...formInputsIds, ...formButtons],
      })
    )
  }

  if (hasDelete) {
    const confirmText = tree.add(
      'records-delete-text',
      {
        type: 'text',
        props: {
          text: slots.deleteConfirm ?? `Delete this ${records.entity.singular.toLowerCase()}?`,
        },
      },
      ['deleteConfirm']
    )
    const confirmBtn = tree.add('records-delete-confirm', {
      type: 'button',
      props: { label: 'Delete', variant: 'destructive' },
      on: {
        press: [
          {
            action: 'runEndpoint',
            params: {
              workflowId: deleteWfId,
              target: recordsTarget(deleteWfId),
              input: { id: { $state: '/ui/deleteId' } },
            },
          },
          { action: 'setState', params: { statePath: '/ui/deleteId', value: '' } },
          runListAction,
        ],
      },
    })
    const cancelBtn = tree.add('records-delete-cancel', {
      type: 'button',
      props: { label: 'Cancel', variant: 'outline' },
      on: {
        press: [{ action: 'setState', params: { statePath: '/ui/deleteId', value: '' } }],
      },
    })
    pageChildren.push(
      tree.add('records-delete-banner', {
        type: 'row',
        props: { gap: '0.5rem' },
        visible: { $state: '/ui/deleteId' },
        children: [confirmText, confirmBtn, cancelBtn],
      })
    )
  }

  return tree.add('page', {
    type: 'columns',
    props: { items: [], gap: '1rem' },
    children: pageChildren,
  })
}

/**
 * Builds the agent's screen from its spec: `run-once` is a form, a run button, status, and the
 * result section `spec.ui.result` picks; `chat` is a conversation list and a streaming thread;
 * `records` is a searchable/filterable list with create/edit drawer, delete confirm, and AI actions.
 * The same spec and slots always produce the same tree.
 */
export function compileAgentUi(spec: AgentSpec, slots: AgentUiSlots): CompiledAgentUi {
  const tree = new TreeBuilder()
  const root =
    spec.class === 'chat'
      ? compileChat(tree, spec, slots)
      : spec.class === 'records'
        ? compileRecords(tree, spec, slots)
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
            filters: { search: '' },
            ui: { formOpen: false, formMode: 'create', editingId: '', deleteId: '' },
            form: {},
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
