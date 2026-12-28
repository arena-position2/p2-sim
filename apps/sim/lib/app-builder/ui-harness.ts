import { resolveActionParam, type Spec } from '@json-render/core'
import { isInvalidTestCase, readCaseInputFields } from '@/lib/agent-builder/test-cases'
import { auroraActions } from '@/lib/app-builder/actions'
import {
  asRecord,
  readWorkflowEndpoints,
  workflowIdFromExecuteUrl,
} from '@/lib/app-builder/curl'
import { initialLoads, resolveLoadInput } from '@/lib/app-builder/initial-load'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'
import { RUN_IDLE } from '@/lib/app-builder/runtime'

/** Max live-run repair rounds after the page fails a case. */
export const MAX_UI_HARNESS_REPAIRS = 2

const RUN_START_WAIT_MS = 1_500
const RUN_SETTLE_TIMEOUT_MS = 180_000
const POLL_MS = 150
const SNIPPET_MIN = 8
const SNIPPET_MAX = 48

const RUN_BUTTON = /\b(run|submit|send|generate|search|analyze|create|save|go)\b/i
const UI_WIRING_ERROR = /no endpoint|signed-in email|invalid target/i
const HARNESS_OWNED_KEYS = new Set([
  'action',
  'operation',
  'op',
  'intent',
  'conversationid',
  'history',
  'session_files',
  'sessionfiles',
])
const SKIP_OUTPUT_KEYS = new Set([
  'model',
  'tokens',
  'toolCalls',
  'providerTiming',
  'cost',
  'success',
  'executionId',
  'metadata',
  'logs',
  'traceSpans',
  'runId',
  'status',
  'headers',
])

export type UiHarnessSourceCase = {
  title: string
  description: string
  inputPayload: string
  statusCode: number
  outputBody: string
  workflowId?: string
}

export type UiHarnessCase = {
  title: string
  description: string
  input: Record<string, unknown>
  expectedOutput: unknown
  invalid: boolean
  workflowId?: string
}

export type UiHarnessCaseResult = {
  title: string
  invalid: boolean
  passed: boolean
  apiFailed: boolean
  issues: string[]
}

export type UiHarnessStore = {
  getSnapshot: () => Record<string, unknown>
  update: (changes: Record<string, unknown>) => void
}

export type UiHarnessSetState = (
  updater: (prev: Record<string, unknown>) => Record<string, unknown>
) => void

type SpecAction = {
  action: string
  params?: Record<string, unknown>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function parseJson(text: string): unknown | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  try {
    return JSON.parse(trimmed) as unknown
  } catch {
    return null
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function runStatus(store: UiHarnessStore): string {
  const status = asRecord(store.getSnapshot().run).status
  return typeof status === 'string' ? status : 'idle'
}

function runError(store: UiHarnessStore): string {
  const error = asRecord(store.getSnapshot().run).error
  return typeof error === 'string' ? error : ''
}

function readPath(state: Record<string, unknown>, path: string): unknown {
  let current: unknown = state
  for (const segment of path.split('/').filter(Boolean)) {
    if (Array.isArray(current)) current = current[Number(segment)]
    else current = asRecord(current)[segment]
  }
  return current
}

function expectedRoot(outputBody: string): unknown {
  const parsed = parseJson(outputBody)
  if (parsed === null) return outputBody.trim() || null
  const record = asRecord(parsed)
  const raw = record.output !== undefined ? record.output : parsed
  return normalizeUiOutput(raw)
}

function ownedKey(key: string): boolean {
  return HARNESS_OWNED_KEYS.has(key.toLowerCase().replace(/[^a-z0-9]+/g, ''))
}

function isHarnessFileRef(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value) || typeof value.id !== 'string' || !value.id.trim()) return false
  const keys = Object.keys(value)
  if (keys.length === 1) return true
  return (
    typeof value.name === 'string' || typeof value.key === 'string' || typeof value.url === 'string'
  )
}

function isFileInputKey(key: string, value: unknown): boolean {
  const name = key.trim().toLowerCase()
  if (name === 'files' || name === 'file' || name.endsWith('files')) return true
  return Array.isArray(value) && value.length > 0 && value.every(isHarnessFileRef)
}

function fileRefsFromInput(input: Record<string, unknown>): Record<string, unknown>[] {
  const files: Record<string, unknown>[] = []
  const add = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const item of value) add(item)
      return
    }
    if (!isHarnessFileRef(value) || typeof value.id !== 'string') return
    const id = value.id.trim()
    const name = typeof value.name === 'string' && value.name.trim() ? value.name.trim() : id
    files.push({ ...value, id, name })
  }
  for (const [key, value] of Object.entries(input)) {
    if (isFileInputKey(key, value)) add(value)
  }
  return files
}

function formWithCaseFiles(
  input: Record<string, unknown>,
  files: Record<string, unknown>[]
): Record<string, unknown> {
  const next = { ...input }
  for (const [key, value] of Object.entries(next)) {
    if (isFileInputKey(key, value)) next[key] = files
  }
  return next
}

/** Saved cases the built page should run, with Start-field inputs unwrapped. */
export function uiHarnessCases(cases: UiHarnessSourceCase[]): UiHarnessCase[] {
  return cases.flatMap((sample) => {
    const parsed = parseJson(sample.inputPayload)
    const input = isRecord(parsed) ? readCaseInputFields(parsed) : {}
    return [
      {
        title: sample.title.trim() || 'Test case',
        description: sample.description,
        input,
        expectedOutput: expectedRoot(sample.outputBody),
        invalid: isInvalidTestCase(sample.title, sample.description),
        ...(sample.workflowId?.trim() ? { workflowId: sample.workflowId.trim() } : {}),
      },
    ]
  })
}

function collectFormKeys(value: unknown, into: Set<string>): void {
  if (typeof value === 'string') {
    if (value.startsWith('/form/')) into.add(value.slice('/form/'.length))
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) collectFormKeys(item, into)
    return
  }
  if (!isRecord(value)) return
  if (typeof value.$bindState === 'string' && value.$bindState.startsWith('/form/')) {
    into.add(value.$bindState.slice('/form/'.length))
  }
  if (typeof value.$state === 'string' && value.$state.startsWith('/form/')) {
    into.add(value.$state.slice('/form/'.length))
  }
  for (const child of Object.values(value)) collectFormKeys(child, into)
}

function specHasChat(spec: Spec): boolean {
  return Object.values(spec.elements ?? {}).some(
    (element) => isRecord(element) && element.type === 'chat_composer'
  )
}

function specActions(value: unknown, into: SpecAction[]): void {
  if (Array.isArray(value)) {
    for (const item of value) specActions(item, into)
    return
  }
  if (!isRecord(value)) return
  if (typeof value.action === 'string') {
    into.push({
      action: value.action,
      params: isRecord(value.params) ? value.params : undefined,
    })
  }
  for (const child of Object.values(value)) specActions(child, into)
}

function firstRunAction(spec: Spec): SpecAction | null {
  const actions: SpecAction[] = []
  specActions(spec.elements ?? {}, actions)
  return actions.find((action) => action.action === 'runEndpoint') ?? null
}

function endpointNameForWorkflow(
  store: UiHarnessStore,
  workflowId: string | undefined
): string | undefined {
  if (!workflowId) return undefined
  const endpoints = readWorkflowEndpoints(asRecord(store.getSnapshot().config).endpoints)
  return endpoints.find((endpoint) => workflowIdFromExecuteUrl(endpoint.url) === workflowId)?.name
}

function runActionForEndpoint(spec: Spec, endpointName: string | undefined): SpecAction | null {
  if (!endpointName) return firstRunAction(spec)
  const actions: SpecAction[] = []
  specActions(spec.elements ?? {}, actions)
  return (
    actions.find(
      (action) => action.action === 'runEndpoint' && action.params?.endpoint === endpointName
    ) ?? firstRunAction(spec)
  )
}

function endpointCount(store: UiHarnessStore): number {
  return readWorkflowEndpoints(asRecord(store.getSnapshot().config).endpoints).length
}

function chatSendActions(spec: Spec): SpecAction[] {
  for (const element of Object.values(spec.elements ?? {})) {
    if (!isRecord(element) || element.type !== 'chat_composer' || !isRecord(element.on)) continue
    const send = element.on.send
    const actions: SpecAction[] = []
    specActions(send, actions)
    if (actions.length > 0) return actions
  }
  return []
}

function draftFromInput(input: Record<string, unknown>): string {
  for (const [key, value] of Object.entries(input)) {
    if (ownedKey(key)) continue
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  try {
    return JSON.stringify(input)
  } catch {
    return ''
  }
}

function plainVisibleText(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function visibleSnippets(output: unknown): string[] {
  const snippets: string[] = []
  const add = (value: string) => {
    const text = plainVisibleText(value)
    if (text.length < SNIPPET_MIN) return
    snippets.push(text.slice(0, SNIPPET_MAX))
  }
  const walk = (value: unknown, depth: number) => {
    if (snippets.length >= 4 || depth > 4) return
    if (typeof value === 'string') {
      add(value)
      return
    }
    if (Array.isArray(value)) {
      for (const item of value.slice(0, 3)) walk(item, depth + 1)
      return
    }
    if (!isRecord(value)) return
    if (typeof value.content === 'string') add(value.content)
    for (const [key, child] of Object.entries(value)) {
      if (SKIP_OUTPUT_KEYS.has(key)) continue
      walk(child, depth + 1)
    }
  }
  walk(output, 0)
  return [...new Set(snippets)]
}

function pageShowsSnippet(pageText: string, snippets: string[]): boolean {
  if (snippets.length === 0) return false
  const haystack = plainVisibleText(pageText).toLowerCase()
  return snippets.some((snippet) => haystack.includes(snippet.toLowerCase()))
}

function resolveParams(
  params: Record<string, unknown> | undefined,
  state: Record<string, unknown>
): Record<string, unknown> {
  if (!params) return {}
  const resolved: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(params)) {
    resolved[key] = resolveActionParam(value, { stateModel: state })
  }
  return resolved
}

async function executeActions(
  actions: SpecAction[],
  setState: UiHarnessSetState,
  store: UiHarnessStore
): Promise<void> {
  for (const action of actions) {
    const handler = auroraActions[action.action as keyof typeof auroraActions]
    if (typeof handler !== 'function') continue
    await handler(
      resolveParams(action.params, store.getSnapshot()) as never,
      setState,
      store.getSnapshot()
    )
  }
}

async function waitFor(predicate: () => boolean, timeoutMs: number): Promise<boolean> {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    if (predicate()) return true
    await sleep(POLL_MS)
  }
  return predicate()
}

async function waitForPreview(getPreview: () => HTMLElement | null): Promise<HTMLElement | null> {
  const ready = await waitFor(() => {
    const preview = getPreview()
    return Boolean(preview && preview.childElementCount > 0)
  }, 5_000)
  return ready ? getPreview() : null
}

function clickPageRun(preview: HTMLElement): boolean {
  const send = preview.querySelector<HTMLButtonElement>('button[aria-label="Send message"]')
  if (send && !send.disabled) {
    send.click()
    return true
  }
  const named = [...preview.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => !button.disabled && RUN_BUTTON.test(button.textContent ?? '')
  )
  if (!named) return false
  named.click()
  return true
}

async function runInitialLoads(
  spec: Spec,
  setState: UiHarnessSetState,
  store: UiHarnessStore
): Promise<void> {
  for (const load of initialLoads(spec)) {
    const state = store.getSnapshot()
    await auroraActions.runEndpoint?.(
      {
        endpoint: load.endpoint,
        target: load.target,
        input: resolveLoadInput(load.input, state),
      },
      setState,
      state
    )
  }
}

function resetCaseView(store: UiHarnessStore, resultPath: string): void {
  store.update({
    '/run': RUN_IDLE,
    '/data/result': undefined,
    [resultPath]: undefined,
  })
}

function fillCase(store: UiHarnessStore, sample: UiHarnessCase, chat: boolean): void {
  const files = fileRefsFromInput(sample.input)
  const updates: Record<string, unknown> = {
    '/form': formWithCaseFiles(sample.input, files),
    '/run': RUN_IDLE,
  }
  if (chat) {
    const ui = asRecord(store.getSnapshot().ui)
    updates['/ui'] = {
      ...ui,
      draft: draftFromInput(sample.input),
      attachments: files,
    }
  }
  store.update(updates)
}

function isUiWiringError(error: string): boolean {
  return UI_WIRING_ERROR.test(error)
}

/**
 * Issues from one live page run. API failures stay recorded and are not UI repair work.
 */
export function readUiHarnessIssues(params: {
  sample: UiHarnessCase
  spec: Spec
  status: string
  error: string
  storedOutput: unknown
  pageText: string
  started: boolean
}): { issues: string[]; apiFailed: boolean } {
  const { sample, spec, status, error, storedOutput, pageText, started } = params
  const issues: string[] = []
  const formKeys = new Set<string>()
  collectFormKeys(spec.elements ?? {}, formKeys)
  const chat = specHasChat(spec)

  if (!chat) {
    for (const key of Object.keys(sample.input)) {
      if (!key.trim() || ownedKey(key) || formKeys.has(key)) continue
      issues.push(
        `Case "${sample.title}": the page has no control bound to /form/${key}, so that input never reaches the workflow.`
      )
    }
  } else if (!draftFromInput(sample.input) && fileRefsFromInput(sample.input).length === 0) {
    issues.push(`Case "${sample.title}": the chat composer has no draft or file from this case.`)
  }

  if (!started) {
    issues.push(
      `Case "${sample.title}": filling the form and using the page action did not start a workflow call.`
    )
    return { issues, apiFailed: false }
  }

  if (sample.invalid) {
    if (status === 'error' || /error|invalid|fail/i.test(pageText)) {
      return { issues, apiFailed: false }
    }
    issues.push(
      `Case "${sample.title}": the invalid case finished without showing a failure on the page.`
    )
    return { issues, apiFailed: false }
  }

  if (status === 'error') {
    if (isUiWiringError(error)) {
      issues.push(`Case "${sample.title}": the page could not call the workflow: ${error}`)
      return { issues, apiFailed: false }
    }
    return { issues, apiFailed: true }
  }
  if (status !== 'done') {
    issues.push(`Case "${sample.title}": the page run did not finish (status ${status}).`)
    return { issues, apiFailed: false }
  }
  if (storedOutput === undefined || storedOutput === null || storedOutput === '') {
    issues.push(`Case "${sample.title}": the workflow run finished but the page stored no result.`)
    return { issues, apiFailed: false }
  }

  const liveSnippets = visibleSnippets(storedOutput)
  const snippets = liveSnippets.length > 0 ? liveSnippets : visibleSnippets(sample.expectedOutput)
  if (snippets.length === 0) {
    if (pageText.trim().length === 0) {
      issues.push(`Case "${sample.title}": the run succeeded but the rendered page is empty.`)
    }
  } else if (!pageShowsSnippet(pageText, snippets)) {
    issues.push(
      `Case "${sample.title}": the run succeeded but the rendered page does not show the result. Expected to see "${snippets[0]}".`
    )
  }
  if (error) {
    issues.push(`Case "${sample.title}": the page still shows a run error after a successful call.`)
  }
  return { issues, apiFailed: false }
}

async function runOneCase(params: {
  sample: UiHarnessCase
  spec: Spec
  store: UiHarnessStore
  setState: UiHarnessSetState
  preview: HTMLElement
  resultPath: string
}): Promise<UiHarnessCaseResult> {
  const { sample, spec, store, setState, preview, resultPath } = params
  const chat = specHasChat(spec)
  resetCaseView(store, resultPath)
  fillCase(store, sample, chat)
  await sleep(50)

  const matchedEndpoint = endpointNameForWorkflow(store, sample.workflowId)
  const routeByWorkflow = Boolean(matchedEndpoint) && endpointCount(store) > 1 && !chat
  const clicked = routeByWorkflow ? false : clickPageRun(preview)
  let started = await waitFor(
    () => {
      const status = runStatus(store)
      return status === 'running' || status === 'done' || status === 'error'
    },
    clicked ? RUN_START_WAIT_MS : 0
  )

  if (!started) {
    const sendActions = chat ? chatSendActions(spec) : []
    if (sendActions.length > 0) {
      await executeActions(sendActions, setState, store)
    } else {
      const runAction = runActionForEndpoint(spec, matchedEndpoint)
      await auroraActions.runEndpoint?.(
        {
          endpoint:
            matchedEndpoint ??
            (typeof runAction?.params?.endpoint === 'string' ? runAction.params.endpoint : undefined),
          target:
            typeof runAction?.params?.target === 'string' ? runAction.params.target : resultPath,
          input: sample.input,
        },
        setState,
        store.getSnapshot()
      )
    }
    started = await waitFor(() => {
      const status = runStatus(store)
      return status === 'running' || status === 'done' || status === 'error'
    }, RUN_START_WAIT_MS)
  }

  if (started) {
    await waitFor(() => {
      const status = runStatus(store)
      return status === 'done' || status === 'error' || status === 'cancelled'
    }, RUN_SETTLE_TIMEOUT_MS)
  }

  await sleep(50)
  const status = runStatus(store)
  const storedOutput =
    readPath(store.getSnapshot(), resultPath) ??
    readPath(store.getSnapshot(), '/data/result') ??
    asRecord(store.getSnapshot().run).output
  const verdict = readUiHarnessIssues({
    sample,
    spec,
    status,
    error: runError(store),
    storedOutput,
    pageText: preview.innerText,
    started,
  })
  const apiFailed = verdict.apiFailed
  const issues = apiFailed
    ? [
        ...verdict.issues,
        `Case "${sample.title}": the workflow call failed: ${runError(store) || 'the run did not succeed'}.`,
      ]
    : verdict.issues
  return {
    title: sample.title,
    invalid: sample.invalid,
    passed: issues.length === 0,
    apiFailed,
    issues,
  }
}

/** Runs the saved cases on the rendered page and returns per-case results. */
export async function runUiHarnessPass(params: {
  spec: Spec
  cases: UiHarnessSourceCase[]
  store: UiHarnessStore
  setState: UiHarnessSetState
  getPreview: () => HTMLElement | null
  resultPath: string
}): Promise<UiHarnessCaseResult[]> {
  const samples = uiHarnessCases(params.cases)
  if (samples.length === 0) return []
  const preview = await waitForPreview(params.getPreview)
  if (!preview) {
    return samples.map((sample) => ({
      title: sample.title,
      invalid: sample.invalid,
      passed: false,
      apiFailed: false,
      issues: [`Case "${sample.title}": the built page did not render.`],
    }))
  }

  if (runStatus(params.store) === 'running') {
    await waitFor(() => runStatus(params.store) !== 'running', RUN_SETTLE_TIMEOUT_MS)
  } else {
    await runInitialLoads(params.spec, params.setState, params.store)
  }

  const results: UiHarnessCaseResult[] = []
  for (const sample of samples) {
    const livePreview = params.getPreview() ?? preview
    results.push(
      await runOneCase({
        sample,
        spec: params.spec,
        store: params.store,
        setState: params.setState,
        preview: livePreview,
        resultPath: params.resultPath,
      })
    )
  }
  return results
}

/** UI repair issues from a harness pass. API failures stay out of the spec repair prompt. */
export function uiHarnessRepairIssues(results: UiHarnessCaseResult[]): string[] {
  return results.flatMap((result) => (result.apiFailed ? [] : result.issues))
}
