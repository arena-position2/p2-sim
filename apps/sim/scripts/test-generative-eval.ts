/**
 * Generative UI eval. Runs one generator over every case in
 * `lib/arena-generative-ui/eval/cases/*.json` and checks what a visitor would get:
 * catalog validity, the host compile, a server render of every page through
 * `SpecRenderer`, action wiring, required form fields, and the chat composer.
 * Model calls, tokens, and latency are metered from the Anthropic HTTP traffic,
 * so neither generator needs an eval hook.
 *
 * Run from apps/sim:
 *   bun scripts/test-generative-eval.ts --generator=legacy|blocks|blocks-reference [--case=<id>]
 *
 * `legacy` and `blocks` call the real model (ANTHROPIC_API_KEY*). `blocks-reference`
 * compiles deterministic blocks derived from each case and needs no network; it
 * proves the compiler, not the model. Uncovered archetypes are reported as
 * skipped in that mode.
 *
 * Writes the JSON report to GENERATIVE_EVAL_REPORT_PATH when set. Exits 1 when
 * any case fails a check.
 */
import { writeFile } from 'node:fs/promises'
import type { Spec } from '@json-render/core'
import { getErrorMessage } from '@sim/utils/errors'
import { layoutPlanForBinding } from '@/lib/arena-generative-ui/binding-layout-plan'
import { compileBlocks } from '@/lib/arena-generative-ui/blocks/compile'
import {
  ARENA_GENERATIVE_BLOCK_APP_ARCHETYPES,
  type ArenaGenerativeBlock,
  type ArenaGenerativeBlockApp,
} from '@/lib/arena-generative-ui/blocks/schema'
import { arenaGenerativeUiCatalog } from '@/lib/arena-generative-ui/catalog'
import {
  type GenerativeEvalCase,
  loadGenerativeEvalCases,
} from '@/lib/arena-generative-ui/eval/cases'
import { isFormFieldType } from '@/lib/arena-generative-ui/form-fields'
import { generateArenaGenerativeManifest } from '@/lib/arena-generative-ui/generate-manifest'
import type { ArenaGenerativeAppManifest } from '@/lib/arena-generative-ui/types'
import { attachCompiledUx } from '@/lib/arena-generative-ui/ux-compiler'
import { validateArenaGenerativeManifest } from '@/lib/arena-generative-ui/validate-manifest'

interface BunAssetPluginApi {
  plugin(definition: {
    name: string
    setup(build: {
      onLoad(options: { filter: RegExp }, load: () => { contents: string; loader: 'js' }): void
    }): void
  }): void
}

/**
 * `bun` is loaded by a non-literal specifier so its global types (Bun's `fetch`)
 * stay out of the app's type-check, which includes this script.
 */
async function stubAssetImports(): Promise<void> {
  const bunModule = 'bun'
  const { plugin } = (await import(bunModule)) as BunAssetPluginApi
  plugin({
    name: 'generative-eval-stub-assets',
    setup(build) {
      build.onLoad({ filter: /\.(css|svg)$/ }, () => ({
        contents: 'export default ""',
        loader: 'js',
      }))
    },
  })
}

const GENERATORS = ['legacy', 'blocks', 'blocks-reference'] as const
type GeneratorName = (typeof GENERATORS)[number]

/** Planner and intent replies cap at 4096 tokens; generator turns ask for more. */
const PLANNER_MAX_TOKENS = 4_096

interface ModelCall {
  maxTokens: number
  inputTokens: number
  outputTokens: number
}

interface CaseReport {
  id: string
  archetype: string
  status: 'passed' | 'failed' | 'skipped'
  route?: string
  error?: string
  ms: number
  modelCalls: number
  generatorCalls: number
  inputTokens: number
  outputTokens: number
  checks: {
    valid: boolean
    validError?: string
    compiled: boolean
    rendered: boolean
    renderErrors: string[]
    unknownTypes: number
    missingActions: string[]
    missingFields: string[]
    chatWired: boolean | null
  } | null
}

function argValue(name: string): string | undefined {
  const prefix = `--${name}=`
  return process.argv.find((arg) => arg.startsWith(prefix))?.slice(prefix.length)
}

function isGeneratorName(value: string): value is GeneratorName {
  return (GENERATORS as readonly string[]).includes(value)
}

const calls: ModelCall[] = []
const pendingUsage: Promise<void>[] = []

function numberAt(record: unknown, key: string): number {
  if (!record || typeof record !== 'object') return 0
  const value = (record as Record<string, unknown>)[key]
  return typeof value === 'number' ? value : 0
}

function recordUsage(call: ModelCall, usage: unknown): void {
  call.inputTokens += numberAt(usage, 'input_tokens') + numberAt(usage, 'cache_read_input_tokens')
  call.inputTokens += numberAt(usage, 'cache_creation_input_tokens')
  call.outputTokens = Math.max(call.outputTokens, numberAt(usage, 'output_tokens'))
}

async function readUsage(response: Response, call: ModelCall): Promise<void> {
  const text = await response.text()
  if (!(response.headers.get('content-type') ?? '').includes('event-stream')) {
    const parsed: unknown = JSON.parse(text)
    if (parsed && typeof parsed === 'object')
      recordUsage(call, (parsed as { usage?: unknown }).usage)
    return
  }
  for (const line of text.split('\n')) {
    if (!line.startsWith('data:')) continue
    const event: unknown = JSON.parse(line.slice(5))
    if (!event || typeof event !== 'object') continue
    const record = event as { type?: unknown; message?: { usage?: unknown }; usage?: unknown }
    if (record.type === 'message_start') recordUsage(call, record.message?.usage)
    if (record.type === 'message_delta') recordUsage(call, record.usage)
  }
}

function requestUrl(input: Parameters<typeof fetch>[0]): string {
  if (typeof input === 'string') return input
  if (input instanceof URL) return input.href
  return input.url
}

const originalFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const response = await originalFetch(input, init)
  if (!requestUrl(input).includes('/v1/messages')) return response
  const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
  const call: ModelCall = {
    maxTokens: numberAt(body, 'max_tokens'),
    inputTokens: 0,
    outputTokens: 0,
  }
  calls.push(call)
  pendingUsage.push(readUsage(response.clone(), call).catch(() => undefined))
  return response
}

/** Deterministic blocks for a case: what a careful author would pick from the bindings alone. */
function referenceBlocks(evalCase: GenerativeEvalCase): ArenaGenerativeBlockApp {
  const plans = evalCase.bindings.map((binding) => layoutPlanForBinding(binding))
  const title = evalCase.brief.split('.')[0]?.slice(0, 80) || evalCase.id
  const hero: ArenaGenerativeBlock = { kind: 'hero', title }
  const chatPlan = plans.find((plan) => plan.chatProtocol?.input)
  if (chatPlan) {
    const sections: ArenaGenerativeBlock[] = [hero]
    if (chatPlan.formFields.length > 0) {
      sections.push({
        kind: 'actionForm',
        action: chatPlan.key,
        submitLabel: 'Start',
        onSuccess: 'stay',
      })
    }
    sections.push({
      kind: 'chat',
      action: chatPlan.key,
      starterPrompts: ['What can you help with?'],
    })
    return {
      title,
      entryPath: 'home',
      pages: [{ path: 'home', title, archetype: 'task', sections }],
    }
  }

  if (evalCase.expected.archetype === 'dashboard') {
    const plan = plans[0]
    const sections: ArenaGenerativeBlock[] = [hero]
    if (plan.formFields.length > 0) {
      sections.push({
        kind: 'actionForm',
        action: plan.key,
        submitLabel: 'Show',
        onSuccess: 'showResult',
      })
    }
    const list = plan.collections.find((collection) => collection.numericItemFields.length > 0)
    const stats =
      plan.metricPaths.length > 0
        ? plan.metricPaths.slice(0, 4).map((field) => ({ label: field, field }))
        : list
          ? [
              {
                label: `Total ${list.numericItemFields[0]}`,
                field: list.numericItemFields[0],
                aggregate: 'sum' as const,
              },
            ]
          : []
    if (stats.length > 0) sections.push({ kind: 'statRow', action: plan.key, stats })
    if (list) {
      const category = list.itemFields.find((field) => !list.numericItemFields.includes(field))
      if (category) {
        sections.push({
          kind: 'chart',
          action: plan.key,
          chartType: 'bar',
          x: category,
          y: list.numericItemFields.slice(0, 2),
        })
      }
      sections.push({
        kind: 'resourceTable',
        action: plan.key,
        columns: list.itemFields,
        search: false,
        paginate: false,
      })
    }
    return {
      title,
      entryPath: 'home',
      pages: [{ path: 'home', title, archetype: 'dashboard', sections }],
    }
  }

  if (evalCase.expected.archetype === 'collection') {
    const listPlan = plans.find((plan) => plan.collections.length > 0) ?? plans[0]
    const formPlan = plans.find((plan) => plan !== listPlan && plan.formFields.length > 0)
    const detailPlan = plans.find(
      (plan) => plan !== listPlan && plan !== formPlan && plan.recordKeys.length > 0
    )
    const samePage = listPlan.collections.some((collection) => collection.samePageSelect)
    const listSections: ArenaGenerativeBlock[] = []
    if (listPlan.formFields.length > 0) {
      listSections.push({
        kind: 'actionForm',
        action: listPlan.key,
        submitLabel: 'Search',
        onSuccess: 'stay',
      })
    }
    listSections.push({
      kind: 'resourceCards',
      action: listPlan.key,
      search: true,
      paginate: true,
      ...(samePage ? { rowOpens: 'same-page' } : detailPlan ? { rowOpens: 'detail' } : {}),
    })
    if (samePage) listSections.push({ kind: 'detailView', fromSelection: true, title: 'Details' })
    const pages: ArenaGenerativeBlockApp['pages'] = []
    if (formPlan) {
      pages.push({
        path: 'home',
        title,
        archetype: 'task',
        sections: [
          hero,
          { kind: 'actionForm', action: formPlan.key, submitLabel: 'Run', onSuccess: 'showResult' },
        ],
      })
      pages.push({
        path: 'history',
        title: 'History',
        archetype: 'collection',
        sections: listSections,
      })
    } else {
      pages.push({
        path: 'home',
        title,
        archetype: 'collection',
        sections: [hero, ...listSections],
      })
    }
    if (detailPlan && !samePage) {
      pages.push({
        path: 'detail',
        title: 'Details',
        archetype: 'detail',
        sections: [
          { kind: 'detailView', action: detailPlan.key, fromSelection: false, title: 'Details' },
        ],
      })
    }
    return { title, entryPath: 'home', pages }
  }

  const plan = plans[0]
  return {
    title,
    entryPath: 'home',
    pages: [
      {
        path: 'home',
        title,
        archetype: 'task',
        sections: [
          hero,
          {
            kind: 'actionForm',
            action: plan.key,
            submitLabel: 'Run',
            onSuccess: 'navigate:results',
          },
        ],
      },
      {
        path: 'results',
        title: 'Results',
        archetype: 'results',
        sections: [
          ...(plan.collections.length > 0 && plan.collections[0].itemFields.length > 0
            ? [{ kind: 'resultView' as const, action: plan.key, layout: 'table' as const }]
            : []),
          ...(plan.metricPaths.length + plan.stringFieldNames.length > 0 ||
          plan.collections.length === 0
            ? [
                {
                  kind: 'resultView' as const,
                  action: plan.key,
                  layout:
                    plan.kind === 'prose' || plan.kind === 'stream'
                      ? ('prose' as const)
                      : ('keyValue' as const),
                },
              ]
            : []),
        ],
      },
    ],
  }
}

interface GeneratedApp {
  manifest?: ArenaGenerativeAppManifest
  route?: string
  error?: string
}

async function runGenerator(
  name: GeneratorName,
  evalCase: GenerativeEvalCase
): Promise<GeneratedApp> {
  if (name === 'blocks-reference') {
    const manifest = compileBlocks(referenceBlocks(evalCase), evalCase.bindings)
    return { manifest, route: 'blocks' }
  }
  const result = await generateArenaGenerativeManifest({
    userInput: evalCase.brief,
    apiBindings: evalCase.bindings,
    blockGeneration: name === 'blocks',
  })
  if (!result.success || !result.manifest) return { error: result.error ?? 'Generation failed' }
  return { manifest: result.manifest, route: result.generator }
}

function elementsOf(spec: Spec): Array<{ type: string; props: Record<string, unknown> }> {
  return Object.values(spec.elements ?? {}).map((element) => ({
    type: element.type,
    props: (element.props ?? {}) as Record<string, unknown>,
  }))
}

type RenderPage = (
  spec: Spec,
  uxPlan: NonNullable<ArenaGenerativeAppManifest['compiled']>['uxPlan']
) => string

async function loadRenderer(): Promise<RenderPage> {
  await stubAssetImports()
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { SpecRenderer } = await import('@/app/(interfaces)/gui-apps/[identifier]/spec-renderer')
  const noop = () => undefined
  return (spec, uxPlan) =>
    renderToString(
      createElement(SpecRenderer, {
        spec,
        state: {},
        pending: false,
        uxPlan,
        onNavigate: noop,
        onRunAction: async () => undefined,
        onSelectItem: noop,
        onClearItem: noop,
        onClearSelection: noop,
        onCancelPending: noop,
      })
    )
}

function checkManifest(
  evalCase: GenerativeEvalCase,
  manifest: ArenaGenerativeAppManifest,
  render: RenderPage
): NonNullable<CaseReport['checks']> {
  const { compiled: _compiled, blocks: _blocks, ...source } = manifest
  const validation = validateArenaGenerativeManifest(source, { apiBindings: evalCase.bindings })
  const stored = attachCompiledUx(manifest, evalCase.bindings)
  const pages = stored.compiled?.pages ?? {}
  const uxPlan = stored.compiled?.uxPlan ?? { actions: {}, fallbackLoading: {} }
  const compiledValid = Object.values(pages).every(
    (page) => arenaGenerativeUiCatalog.validate(page.spec).success
  )

  const renderErrors: string[] = []
  let unknownTypes = 0
  for (const page of Object.values(pages)) {
    try {
      const html = render(page.spec, uxPlan)
      unknownTypes += html.split('data-testid="unknown-catalog-type"').length - 1
    } catch (error) {
      renderErrors.push(`${page.path}: ${getErrorMessage(error)}`)
    }
  }

  const referenced = new Set<string>()
  const fieldNames = new Set<string>()
  let chatWired = false
  const chatKeys = new Set(
    evalCase.bindings.filter((binding) => binding.chatProtocol?.input).map((binding) => binding.key)
  )
  for (const page of Object.values(pages)) {
    for (const id of page.onLoad ?? []) referenced.add(id)
    for (const element of elementsOf(page.spec)) {
      const actionId = element.props.actionId
      if (typeof actionId === 'string' && actionId) referenced.add(actionId)
      if (isFormFieldType(element.type) && typeof element.props.name === 'string') {
        fieldNames.add(element.props.name)
      }
      if (element.type === 'Chat' && typeof actionId === 'string') {
        const apiKey = stored.actions[actionId]?.apiKey
        if (apiKey && chatKeys.has(apiKey)) chatWired = true
      }
    }
  }
  const wiredKeys = new Set(
    [...referenced]
      .map((id) => stored.actions[id]?.apiKey)
      .filter((key): key is string => Boolean(key))
  )

  return {
    valid: validation.success,
    ...(validation.success ? {} : { validError: validation.error }),
    compiled: compiledValid,
    rendered: renderErrors.length === 0,
    renderErrors,
    unknownTypes,
    missingActions: evalCase.expected.actions.filter((key) => !wiredKeys.has(key)),
    missingFields: evalCase.expected.fields.filter((name) => !fieldNames.has(name)),
    chatWired: evalCase.expected.chat ? chatWired : null,
  }
}

function checksPass(checks: NonNullable<CaseReport['checks']>): boolean {
  return (
    checks.valid &&
    checks.compiled &&
    checks.rendered &&
    checks.unknownTypes === 0 &&
    checks.missingActions.length === 0 &&
    checks.missingFields.length === 0 &&
    checks.chatWired !== false
  )
}

function percentile(values: number[], fraction: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((left, right) => left - right)
  return sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))] ?? 0
}

async function main(): Promise<void> {
  const generatorArg = argValue('generator') ?? 'blocks-reference'
  if (!isGeneratorName(generatorArg)) {
    throw new Error(`--generator must be one of ${GENERATORS.join(', ')}`)
  }
  const only = argValue('case')
  const cases = loadGenerativeEvalCases().filter((evalCase) => !only || evalCase.id === only)
  const render = await loadRenderer()
  const covered = new Set<string>(ARENA_GENERATIVE_BLOCK_APP_ARCHETYPES)
  const startedAt = new Date().toISOString()
  const reports: CaseReport[] = []

  for (const evalCase of cases) {
    if (generatorArg === 'blocks-reference' && !covered.has(evalCase.expected.archetype)) {
      reports.push({
        id: evalCase.id,
        archetype: evalCase.expected.archetype,
        status: 'skipped',
        route: 'legacy',
        ms: 0,
        modelCalls: 0,
        generatorCalls: 0,
        inputTokens: 0,
        outputTokens: 0,
        checks: null,
      })
      continue
    }
    const firstCall = calls.length
    const started = performance.now()
    let generated: GeneratedApp
    try {
      generated = await runGenerator(generatorArg, evalCase)
    } catch (error) {
      generated = { error: getErrorMessage(error) }
    }
    const ms = Math.round(performance.now() - started)
    await Promise.all(pendingUsage)
    const caseCalls = calls.slice(firstCall)
    const checks = generated.manifest ? checkManifest(evalCase, generated.manifest, render) : null
    const report: CaseReport = {
      id: evalCase.id,
      archetype: evalCase.expected.archetype,
      status: checks && checksPass(checks) ? 'passed' : 'failed',
      ...(generated.route ? { route: generated.route } : {}),
      ...(generated.error ? { error: generated.error } : {}),
      ms,
      modelCalls: caseCalls.length,
      generatorCalls: caseCalls.filter((call) => call.maxTokens > PLANNER_MAX_TOKENS).length,
      inputTokens: caseCalls.reduce((sum, call) => sum + call.inputTokens, 0),
      outputTokens: caseCalls.reduce((sum, call) => sum + call.outputTokens, 0),
      checks,
    }
    reports.push(report)
    process.stdout.write(
      `${report.status.padEnd(7)} ${evalCase.id} route=${report.route ?? '-'} ${ms}ms calls=${report.modelCalls}${
        report.error ? ` error=${report.error}` : ''
      }${checks && !checksPass(checks) ? ` checks=${JSON.stringify(checks)}` : ''}\n`
    )
  }

  const ran = reports.filter((report) => report.status !== 'skipped')
  const passedChecks = ran.filter((report) => report.checks)
  const latencies = ran.map((report) => report.ms)
  const summary = {
    cases: reports.length,
    ran: ran.length,
    skipped: reports.length - ran.length,
    passed: ran.filter((report) => report.status === 'passed').length,
    generated: passedChecks.length,
    valid: passedChecks.filter((report) => report.checks?.valid).length,
    firstAttemptValid: passedChecks.filter(
      (report) => report.checks?.valid && report.generatorCalls <= 1
    ).length,
    rendered: passedChecks.filter((report) => report.checks?.rendered).length,
    wired: passedChecks.filter((report) => report.checks?.missingActions.length === 0).length,
    fieldsCovered: passedChecks.filter((report) => report.checks?.missingFields.length === 0)
      .length,
    blocksRouted: ran.filter((report) => report.route === 'blocks').length,
    modelCalls: ran.reduce((sum, report) => sum + report.modelCalls, 0),
    inputTokens: ran.reduce((sum, report) => sum + report.inputTokens, 0),
    outputTokens: ran.reduce((sum, report) => sum + report.outputTokens, 0),
    p50Ms: percentile(latencies, 0.5),
    p90Ms: percentile(latencies, 0.9),
  }
  const failed = summary.passed < summary.ran
  if (failed) process.exitCode = 1
  const report = {
    suite: 'generative-eval',
    generator: generatorArg,
    status: failed ? 'failed' : 'passed',
    startedAt,
    finishedAt: new Date().toISOString(),
    summary,
    cases: reports,
  }
  process.stdout.write(`${JSON.stringify(summary)}\n`)
  if (process.env.GENERATIVE_EVAL_REPORT_PATH) {
    await writeFile(process.env.GENERATIVE_EVAL_REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`)
  }
}

await main()
