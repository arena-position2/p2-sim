import type { BindingContract } from '@/lib/app-builder/binding-contract'

export const UI_INTERACTIONS = [
  'run-once',
  'chat',
  'records',
  'wizard',
  'ops-room',
  'custom',
] as const

const LEGACY_CUSTOM_INTERACTIONS = new Set([
  'workspace',
  'inbox',
  'storefront',
  'calculator',
  'configurator',
])

export const UI_RESULTS = ['prose', 'summary', 'table', 'cards', 'metrics'] as const

export type UiInteraction = (typeof UI_INTERACTIONS)[number]
export type UiResult = (typeof UI_RESULTS)[number]
export type UiShell = 'stacked' | 'pages'

export type UiOverride = {
  interaction?: UiInteraction
  result?: UiResult
}

export type UiContract = {
  interaction: UiInteraction
  recipeId: string | null
  result: UiResult
  shell: UiShell
  resultPath: string
  includeTable: boolean
  referencePage: boolean
  sectionText: string
}

const RECIPE_IDS: Record<UiInteraction, string | null> = {
  'run-once': 'report-brief',
  chat: 'master-detail-document',
  records: 'crud-table',
  wizard: 'budget-wizard',
  'ops-room': 'incident-room',
  custom: null,
}

const CUSTOM_LAYOUT =
  /\b(storefront|ecommerce|e-commerce|shopping cart|wishlist|calculator|configurator|whatsapp|messaging app|team inbox|multi-page|kanban|checkout)\b/i

const RECORDS_LAYOUT =
  /\b(crud|tracker|inventory|crm|to-?do list|task list|ticket queue|expense log|record table)\b/i

const WIZARD_LAYOUT = /\b(wizard|multi-step|multistep)\b/i

const OPS_LAYOUT = /\b(incident|ops room|operations room|monitoring dashboard|status dashboard)\b/i

const CARD_LIST_KEYS = new Set(['brief', 'briefs', 'article', 'articles'])

const LABELED_LINE =
  (label: string) =>
  (section: string): string | null => {
    const match = new RegExp(
      `(?:^|\\n)\\s*(?:[-*]\\s*)?(?:\\*\\*)?${label}(?:\\*\\*)?\\s*:\\s*\`?([a-z]+(?:-[a-z]+)*)\`?`,
      'i'
    ).exec(section)
    return match?.[1]?.toLowerCase() ?? null
  }

const interactionLine = LABELED_LINE('Interaction')
const resultLine = LABELED_LINE('Result')

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isInteraction(value: unknown): value is UiInteraction {
  return typeof value === 'string' && (UI_INTERACTIONS as readonly string[]).includes(value)
}

function readInteraction(value: unknown): UiInteraction | undefined {
  if (isInteraction(value)) return value
  if (typeof value === 'string' && LEGACY_CUSTOM_INTERACTIONS.has(value)) return 'custom'
  return undefined
}

function wantsCustomLayout(prdText: string): boolean {
  return CUSTOM_LAYOUT.test(prdText)
}

function testCaseSection(prdText: string): string {
  const match = /# Test Cases[\s\S]*/i.exec(prdText)
  return match?.[0] ?? ''
}

function wantsRecordsFromUseCases(prdText: string): boolean {
  const section = testCaseSection(prdText)
  if (!section) return false
  const writes = ['create', 'add', 'update', 'edit', 'delete', 'remove'].filter((word) =>
    new RegExp(`\\b${word}\\b`, 'i').test(section)
  )
  const reads = ['list', 'search', 'fetch'].filter((word) =>
    new RegExp(`\\b${word}\\b`, 'i').test(section)
  )
  return writes.length > 0 && (reads.length > 0 || writes.length >= 2)
}

function inferredLayout(prdText: string): UiInteraction | null {
  if (wantsCustomLayout(prdText)) return 'custom'
  if (RECORDS_LAYOUT.test(prdText) || wantsRecordsFromUseCases(prdText)) return 'records'
  if (WIZARD_LAYOUT.test(prdText)) return 'wizard'
  if (OPS_LAYOUT.test(prdText)) return 'ops-room'
  return null
}

function isResult(value: unknown): value is UiResult {
  return typeof value === 'string' && (UI_RESULTS as readonly string[]).includes(value)
}

/** Section 8 body, without the heading. Empty when the PRD has no section 8. */
export function sectionEightText(prdText: string | null | undefined): string {
  const text = prdText ?? ''
  const match = /##\s*8\.?\s*[^\n]*\n([\s\S]*?)(?=\n##\s|\n#\s|$)/i.exec(text)
  return match?.[1]?.trim() ?? ''
}

function explicitTextTerminal(prdText: string): boolean {
  if (/output\s*kind[\s*:_\-–—]{0,12}`?structured`?/i.test(prdText)) return false
  return (
    /output\s*kind[\s*:_\-–—]{0,12}`?text`?/i.test(prdText) ||
    /workflow\s*terminal[\s*:_\-–—]{0,12}`?agent`?/i.test(prdText)
  )
}

function isContentOnly(binding: BindingContract | null): boolean {
  if (!binding || binding.primaryList || binding.lists.length > 0) return false
  return binding.fields.length > 0 && binding.fields.every((field) => field.key === 'content')
}

function prefersCards(key: string): boolean {
  return CARD_LIST_KEYS.has(key.toLowerCase())
}

function defaultInteraction(binding: BindingContract | null, prdText: string): UiInteraction {
  const layout = inferredLayout(prdText)
  if (layout) return layout
  if (binding) return isContentOnly(binding) ? 'chat' : 'run-once'
  return explicitTextTerminal(prdText) ? 'chat' : 'run-once'
}

function defaultResult(binding: BindingContract | null): UiResult {
  if (!binding) return 'summary'
  if (isContentOnly(binding)) return 'prose'
  const scalars = binding.fields.filter(
    (field) => field.kind === 'scalar' && field.key !== 'content'
  )
  if (binding.primaryList && scalars.length > 0) return 'summary'
  if (binding.primaryList && prefersCards(binding.primaryList.key)) return 'cards'
  if (binding.primaryList) return 'table'
  if (scalars.length > 0) return 'metrics'
  return 'summary'
}

function resultPathFor(
  binding: BindingContract | null,
  interaction: UiInteraction,
  result: UiResult
): string {
  if (interaction === 'chat' || result === 'prose') {
    return (
      binding?.fields.find((field) => field.key === 'content')?.statePath ?? '/data/result/content'
    )
  }
  if (binding?.primaryList && (result === 'table' || result === 'cards' || result === 'summary')) {
    return binding.primaryList.statePath
  }
  return binding?.defaultTarget ?? '/data/result'
}

function shellFor(interaction: UiInteraction): UiShell {
  return interaction === 'custom' ? 'pages' : 'stacked'
}

type SectionChoice = { interaction?: UiInteraction; result?: UiResult }

function sectionChoice(prdText: string): SectionChoice {
  const section = sectionEightText(prdText)
  const interactionValue = interactionLine(section)
  const resultValue = resultLine(section)
  const interaction = readInteraction(interactionValue)
  return {
    ...(interaction ? { interaction } : {}),
    ...(isResult(resultValue) ? { result: resultValue } : {}),
  }
}

/**
 * Screen for one generate call. The sample picks chat or run-once. A records, wizard, ops-room,
 * or custom layout named in the PRD replaces that. Section 8 and `uiOverride` replace both when
 * they name an allowed value. Words such as workflow, tabs, list, and steps do not.
 */
export function buildUiContract(params: {
  prdText?: string
  bindingContract: BindingContract | null
  uiOverride?: UiOverride | null
}): UiContract {
  const prdText = params.prdText ?? ''
  const binding = params.bindingContract
  const section = sectionChoice(prdText)
  const interaction =
    params.uiOverride?.interaction ?? section.interaction ?? defaultInteraction(binding, prdText)
  const result = params.uiOverride?.result ?? section.result ?? defaultResult(binding)
  return {
    interaction,
    recipeId: RECIPE_IDS[interaction],
    result,
    shell: shellFor(interaction),
    resultPath: resultPathFor(binding, interaction, result),
    includeTable: result === 'summary' && Boolean(binding?.primaryList),
    referencePage: /reference page/i.test(sectionEightText(prdText)),
    sectionText: sectionEightText(prdText),
  }
}

/** Null unless the caller confirmed a screen or section 8 names one. Keeps keyword recipe selection. */
export function resolveRequestUiContract(params: {
  prdText?: string
  bindingContract: BindingContract | null
  uiOverride?: UiOverride | null
}): UiContract | null {
  const section = sectionChoice(params.prdText ?? '')
  if (!params.uiOverride && !section.interaction && !section.result) return null
  return buildUiContract(params)
}

/** Reads `{ interaction, result }` from a generate request. Unknown values are dropped. */
export function readUiOverride(value: unknown): UiOverride | null {
  if (!isRecord(value)) return null
  const interaction = readInteraction(value.interaction)
  const result = isResult(value.result) ? value.result : undefined
  if (!interaction && !result) return null
  return {
    ...(interaction ? { interaction } : {}),
    ...(result ? { result } : {}),
  }
}

/** System-prompt rules for the one selected screen. A revision follows the latest user request. */
export function uiContractPromptRules(
  contract: UiContract,
  options?: { revising?: boolean }
): string[] {
  const revising = options?.revising === true
  const rules = [
    revising
      ? `Selected screen started as ${contract.interaction}${contract.recipeId ? ` using recipe ${contract.recipeId}` : ''}. The latest user request wins. Add, remove, or swap any catalog atom that request names, including atoms the original recipe omitted.`
      : contract.recipeId
        ? `Selected screen: ${contract.interaction} using recipe ${contract.recipeId}. Copy that recipe only. Do not mix in another recipe because the PRD mentions workflow, tabs, lists, or steps.`
        : 'Selected screen: custom. No product recipe matches. Build any layout the catalog atoms can express.',
    `Result presentation: ${contract.result}. Bind the primary result at ${contract.resultPath}.`,
  ]
  if (!revising && contract.interaction === 'custom') {
    rules.push(
      'Shell is pages when the request needs more than one view. Otherwise keep one tab. Do not force a form-and-result, chat, records, wizard, or ops-room recipe.'
    )
  } else if (!revising && contract.shell === 'stacked') {
    rules.push(
      "Shell is stacked. Keep the selected recipe's own tabs. Do not add further tabs or pages."
    )
  }
  if (
    !revising &&
    contract.interaction !== 'records' &&
    (contract.interaction === 'run-once' ||
      contract.result === 'table' ||
      contract.result === 'cards' ||
      contract.includeTable)
  ) {
    rules.push(
      'Do not add edit or delete row actions. This screen calls one endpoint and does not edit or delete records.'
    )
  }
  if (!revising && contract.result === 'cards') {
    rules.push(
      `Replace the recipe's results table with a card repeat whose statePath is ${contract.resultPath}.`
    )
  }
  if (!revising && contract.includeTable) {
    rules.push(
      `Also show the list at ${contract.resultPath} as a data_table_sortable under the summary. No edit or delete row actions.`
    )
  }
  if (contract.interaction === 'chat') {
    if (!revising) rules.push('The thread must include a chat_sequence element.')
    rules.push(
      'Bind chat_sequence live to /run/live/content and thinking to /run/live/thinking. Bind chat_composer status to /run/status, attach: true, attachments to /ui/attachments, on.stop to stopRun, and New chat to startChat. on.send maps /ui/draft onto string execute fields and /ui/attachments onto file execute fields.'
    )
    if (!revising) {
      rules.push(
        'A chat screen shows the live reply in the thread. Do not add a steps, status_timeline, or stepper bound to /run/steps.'
      )
    }
  }
  if (
    contract.interaction === 'records' ||
    contract.interaction === 'wizard' ||
    contract.interaction === 'ops-room'
  ) {
    rules.push(
      'Recipe endpoint names such as list, create, update, delete, submit, summary, and notify are samples. Use only the endpoints in the endpoint list. When that list has one execute curl, every runEndpoint names that curl. Keep create, edit, delete, or notify only when a listed endpoint actually performs that operation.'
    )
  }
  return rules
}

/** User-message block placed beside the binding contract. */
export function formatUiContractInstruction(contract: UiContract, revising = false): string {
  return [
    '# UI contract (REQUIRED)',
    '',
    revising
      ? 'This screen started from the selected layout. The latest user request can add, remove, or replace any catalog atom. Keep the same endpoints and binding paths.'
      : contract.recipeId
        ? 'This screen was chosen from the execute sample. Copy it.'
        : 'This screen has no product recipe. Build the layout from catalog atoms.',
    ...uiContractPromptRules(contract, { revising }).map((rule) => `- ${rule}`),
  ].join('\n')
}

function elementProps(element: unknown): Record<string, unknown> {
  if (!isRecord(element) || !isRecord(element.props)) return {}
  return element.props
}

function hasEditOrDelete(element: unknown): boolean {
  const actions = elementProps(element).row_actions
  if (!Array.isArray(actions)) return false
  return actions.some((action) => {
    if (!isRecord(action)) return false
    return action.id === 'edit' || action.id === 'delete'
  })
}

function hasElementType(spec: Record<string, unknown>, type: string): boolean {
  const elements = isRecord(spec.elements) ? spec.elements : {}
  return Object.values(elements).some((element) => isRecord(element) && element.type === type)
}

/**
 * Flags a spec that ignored the selected screen. Form and output paths are checked separately.
 */
export function readUiScreenIssues(spec: unknown, contract: UiContract | null): string[] {
  if (!contract || !isRecord(spec)) return []
  const issues: string[] = []
  if (contract.interaction === 'chat' && !hasElementType(spec, 'chat_sequence')) {
    issues.push('Chat screen must include a chat_sequence element for the open thread.')
  }
  if (
    (contract.interaction === 'run-once' ||
      contract.result === 'table' ||
      contract.result === 'cards') &&
    contract.interaction !== 'records'
  ) {
    const elements = isRecord(spec.elements) ? spec.elements : {}
    for (const [key, element] of Object.entries(elements)) {
      if (hasEditOrDelete(element)) {
        issues.push(
          `elements.${key} has edit or delete row actions. Remove them. This screen does not edit or delete records.`
        )
      }
    }
  }
  return issues
}
