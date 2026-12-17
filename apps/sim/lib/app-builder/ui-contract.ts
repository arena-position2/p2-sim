import type { BindingContract } from '@/lib/app-builder/binding-contract'

export const UI_INTERACTIONS = [
  'run-once',
  'workspace',
  'chat',
  'records',
  'inbox',
  'storefront',
  'wizard',
  'calculator',
  'configurator',
  'ops-room',
] as const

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
  recipeId: string
  result: UiResult
  shell: UiShell
  resultPath: string
  includeTable: boolean
  referencePage: boolean
  sectionText: string
}

const RECIPE_IDS: Record<UiInteraction, string> = {
  'run-once': 'report-brief',
  workspace: 'multi-page-agent',
  chat: 'master-detail-document',
  records: 'crud-table',
  inbox: 'master-detail-inbox',
  storefront: 'shop-storefront',
  wizard: 'budget-wizard',
  calculator: 'order-calculator',
  configurator: 'plan-builder',
  'ops-room': 'incident-room',
}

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
  return interaction === 'workspace' ? 'pages' : 'stacked'
}

type SectionChoice = { interaction?: UiInteraction; result?: UiResult }

function sectionChoice(prdText: string): SectionChoice {
  const section = sectionEightText(prdText)
  const interactionValue = interactionLine(section)
  const resultValue = resultLine(section)
  return {
    ...(isInteraction(interactionValue) ? { interaction: interactionValue } : {}),
    ...(isResult(resultValue) ? { result: resultValue } : {}),
  }
}

/**
 * Screen for one generate call. The sample picks chat or run-once. Section 8 and `uiOverride`
 * replace that only when they name an allowed value. Words such as workflow, tabs, and steps do not.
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
  const interaction = isInteraction(value.interaction) ? value.interaction : undefined
  const result = isResult(value.result) ? value.result : undefined
  if (!interaction && !result) return null
  return {
    ...(interaction ? { interaction } : {}),
    ...(result ? { result } : {}),
  }
}

/** System-prompt rules for the one selected screen. */
export function uiContractPromptRules(contract: UiContract): string[] {
  const rules = [
    `Selected screen: ${contract.interaction} using recipe ${contract.recipeId}. Copy that recipe only. Do not mix in another recipe because the PRD mentions workflow, tabs, lists, or steps.`,
    `Result presentation: ${contract.result}. Bind the primary result at ${contract.resultPath}.`,
  ]
  if (contract.shell === 'stacked') {
    rules.push(
      "Shell is stacked. Keep the selected recipe's own tabs. Do not add further tabs or pages."
    )
  } else if (contract.referencePage) {
    rules.push(
      'Shell is pages. Include a Submit page, a Results page, and one reference page. Do not add other pages.'
    )
  } else {
    rules.push(
      'Shell is pages. Include a Submit page and a Results page only. Do not add a reference page.'
    )
  }
  if (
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
  if (contract.result === 'cards') {
    rules.push(
      `Replace the recipe's results table with a card repeat whose statePath is ${contract.resultPath}.`
    )
  }
  if (contract.includeTable) {
    rules.push(
      `Also show the list at ${contract.resultPath} as a data_table_sortable under the summary. No edit or delete row actions.`
    )
  }
  if (contract.interaction === 'chat') {
    rules.push('The thread must include a chat_sequence element.')
  }
  if (contract.interaction === 'workspace') {
    rules.push('The tab group must include a Submit page and a Results page.')
  }
  return rules
}

/** User-message block placed beside the binding contract. */
export function formatUiContractInstruction(contract: UiContract): string {
  return [
    '# UI contract (REQUIRED)',
    '',
    'This screen was chosen from the execute sample. Copy it.',
    ...uiContractPromptRules(contract).map((rule) => `- ${rule}`),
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

function tabText(spec: Record<string, unknown>): string {
  const elements = isRecord(spec.elements) ? spec.elements : {}
  const chunks: string[] = []
  for (const element of Object.values(elements)) {
    const options = elementProps(element).options
    if (!Array.isArray(options)) continue
    for (const option of options) {
      if (!isRecord(option)) continue
      if (typeof option.value === 'string') chunks.push(option.value)
      if (typeof option.label === 'string') chunks.push(option.label)
    }
  }
  return chunks.join(' ').toLowerCase()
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
  if (contract.interaction === 'workspace') {
    const tabs = tabText(spec)
    if (!/\bsubmit\b/.test(tabs) || !/\bresults?\b/.test(tabs)) {
      issues.push(
        'Workspace screen must include a Submit page and a Results page in the tab group.'
      )
    }
  }
  return issues
}
