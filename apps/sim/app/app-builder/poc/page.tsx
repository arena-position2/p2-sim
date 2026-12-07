'use client'

import '@/app/app-builder/aurora.css'
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  autoFixSpec,
  createSpecStreamCompiler,
  createStateStore,
  type Spec,
} from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { cn } from '@sim/emcn'
import { a2uiGallerySpec } from '@/components/a2ui/gallery'
import { auroraActions } from '@/lib/app-builder/actions'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  asRecord,
  describeEndpoint,
  parseWorkflowCurls,
  readWorkflowEndpoints,
  splitCurlText,
  type WorkflowEndpoint,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE } from '@/lib/app-builder/defaults'
import {
  FIELD_LABEL_CLASS,
  FIELD_SHELL_CLASS,
  TEXTAREA_SHELL_CLASS,
} from '@/lib/app-builder/fields'
import { initialLoads, resolveLoadInput } from '@/lib/app-builder/initial-load'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import { MAX_REPAIR_ATTEMPTS, REPAIR_ISSUE_CAP, type RepairRequest } from '@/lib/app-builder/repair'
import {
  BUILDER_SESSION_KEY,
  type ChatTurn,
  HISTORY_CAP,
  type RevisionRequest,
  readRevisionLine,
  readStoredSession,
  type ThemeOverride,
  themeVars,
} from '@/lib/app-builder/revise'
import { RUN_IDLE } from '@/lib/app-builder/runtime'
import { TEAM_TODO_PRD_AND_APIS, TEAM_TODO_PROMPT } from '@/lib/app-builder/samples/team-todo'
import {
  dedupeSharedChildren,
  fixActionRows,
  fixChrome,
  fixEventNames,
  readSpecIssues,
} from '@/lib/app-builder/spec-check'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { ReviseChat } from '@/app/app-builder/poc/revise-chat'

const SIM_API_KEY_PLACEHOLDER = 'YOUR_SIM_API_KEY'

const ERROR_CLASS =
  'rounded-2xl border border-[var(--aurora-kd-high-bar)]/40 bg-[var(--aurora-kd-high-bg)] px-4 py-2 text-[13px] text-[var(--aurora-kd-high-text)]'

/** The only user inputs the server receives: the app prompt and the PRD & APIs (which may include cURLs). */
type GeneratePayload = {
  prompt: string
  prdText: string
  repair?: RepairRequest
  revision?: RevisionRequest
}

type StreamWatch = {
  onReply?: (text: string) => void
  onTheme?: (theme: ThemeOverride) => void
}

async function readErrorMessage(res: Response): Promise<string> {
  const body: unknown = await res.json().catch(() => null)
  const error = asRecord(body).error
  return typeof error === 'string' ? error : `Request failed with status ${res.status}`
}

type Settled = { spec: Spec; issues: string[]; fixes: string[] }

/**
 * Applies json-render's deterministic fixes, then lists what still fails validation. Lossy fixes
 * delete references, so they only run once repair attempts are exhausted.
 */
function settle(spec: Spec, lossy: boolean): Settled {
  const { spec: fixed, fixes } = autoFixSpec(spec, { lossy })
  const { spec: deduped, fixes: dedupeFixes } = dedupeSharedChildren(fixed)
  const { spec: renamed, fixes: eventFixes } = fixEventNames(deduped)
  const { spec: laidOut, fixes: rowFixes } = fixActionRows(renamed)
  const { spec: chrome, fixes: chromeFixes } = fixChrome(laidOut)
  return {
    spec: chrome,
    issues: readSpecIssues(chrome),
    fixes: [...fixes, ...dedupeFixes, ...eventFixes, ...rowFixes, ...chromeFixes],
  }
}

function usableSpec(spec: Spec | null): spec is Spec {
  return Boolean(spec?.root && spec.elements && Object.keys(spec.elements).length > 0)
}

type StateStore = ReturnType<typeof createStateStore>

/**
 * Writes a spec's initial state into the live store, one top-level key at a time.
 * `overwrite` replaces keys the store already has (a fresh generation); otherwise only missing keys are filled (a revision keeps user data).
 * Keys from a previous app that the new spec does not define are cleared.
 */
function seedStateFromSpec(
  store: StateStore,
  generated: Record<string, unknown>,
  { overwrite }: { overwrite: boolean }
) {
  const current = store.getSnapshot()
  const updates: Record<string, unknown> = {}
  if (overwrite) {
    for (const key of Object.keys(current)) {
      if (!(key in INITIAL_STATE) && !(key in generated)) updates[`/${key}`] = undefined
    }
  }
  for (const [key, value] of Object.entries(generated)) {
    if (overwrite || current[key] === undefined) updates[`/${key}`] = value
  }
  if (Object.keys(updates).length > 0) store.update(updates)
}

function isStoredSpec(value: unknown): value is Spec {
  if (typeof value !== 'object' || value === null) return false
  const record = value as { root?: unknown; elements?: unknown }
  return (
    typeof record.root === 'string' &&
    record.root.length > 0 &&
    typeof record.elements === 'object' &&
    record.elements !== null
  )
}

/** Streams one generation. Reply and theme lines are reported; spec patches update the preview. */
async function requestSpec(
  payload: GeneratePayload,
  onPatch: (spec: Spec) => void,
  watch?: StreamWatch
): Promise<{ spec: Spec; sawPatch: boolean }> {
  const res = await fetch('/api/app-builder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok || !res.body) throw new Error(await readErrorMessage(res))

  const compiler = createSpecStreamCompiler<Spec>({ root: '', elements: {} })
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let sawPatch = false
  const takeHeaders = (text: string) => {
    buffer += text
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const header = readRevisionLine(line)
      if (header?.kind === 'reply' && header.text) watch?.onReply?.(header.text)
      if (header?.kind === 'theme') watch?.onTheme?.(header.theme)
    }
  }
  while (true) {
    const { done, value } = await reader.read()
    if (value) {
      const chunk = decoder.decode(value, { stream: !done })
      takeHeaders(chunk)
      const { result, newPatches } = compiler.push(chunk)
      if (newPatches.length > 0) {
        sawPatch = true
        onPatch({ ...result, elements: result.elements ?? {} })
      }
    }
    if (done) {
      const tail = decoder.decode()
      if (tail) {
        takeHeaders(tail)
        const { result, newPatches } = compiler.push(tail)
        if (newPatches.length > 0) {
          sawPatch = true
          onPatch({ ...result, elements: result.elements ?? {} })
        }
      }
      break
    }
  }
  if (buffer.trim()) {
    const header = readRevisionLine(buffer)
    if (header?.kind === 'reply' && header.text) watch?.onReply?.(header.text)
    if (header?.kind === 'theme') watch?.onTheme?.(header.theme)
  }
  return { spec: compiler.getResult(), sawPatch }
}

export default function AppBuilderPocPage() {
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  const endpoints = useMemo(
    () => readWorkflowEndpoints(asRecord(snapshot.config).endpoints),
    [snapshot.config]
  )

  const [prompt, setPrompt] = useState(TEAM_TODO_PROMPT)
  const [prdText, setPrdText] = useState(TEAM_TODO_PRD_AND_APIS)
  const [curlError, setCurlError] = useState('')
  const [spec, setSpec] = useState<Spec | null>(null)
  const [galleryRange, setGalleryRange] = useState('')
  const [view, setView] = useState<'builder' | 'app'>('builder')
  const [generating, setGenerating] = useState(false)
  const [repairing, setRepairing] = useState(false)
  const [generateError, setGenerateError] = useState('')
  const [specIssues, setSpecIssues] = useState<string[]>([])
  const [messages, setMessages] = useState<ChatTurn[]>([])
  const [theme, setTheme] = useState<ThemeOverride>({})
  const [source, setSource] = useState<'generated' | 'gallery' | null>(null)
  const [hydrated, setHydrated] = useState(false)

  const setState = useMemo<SetState>(
    () => (updater) => {
      const previous = store.getSnapshot()
      const next = updater(previous)
      const changes: Record<string, unknown> = {}
      for (const key of Object.keys(next)) {
        if (next[key] !== previous[key]) changes[`/${key}`] = next[key]
      }
      if (Object.keys(changes).length > 0) store.update(changes)
    },
    [store]
  )

  const actionHandlers = useMemo(
    () =>
      buildHandlers(
        () => setState,
        () => store.getSnapshot()
      ),
    [setState, store]
  )

  /**
   * Extracts any cURL commands from the PRD & APIs text into runtime endpoints. Headers stay in the browser for live calls.
   * Text without cURL commands is allowed (0 endpoints) for UI-only testing.
   */
  const importCurls = useCallback((): WorkflowEndpoint[] | null => {
    const { curls } = splitCurlText(prdText)
    if (!curls.trim()) {
      setCurlError('')
      store.update({ '/config': { endpoints: [] } })
      return []
    }
    if (curls.includes(SIM_API_KEY_PLACEHOLDER)) {
      setCurlError(
        `Replace ${SIM_API_KEY_PLACEHOLDER} in the curl with your Sim API key before generating.`
      )
      return null
    }
    const result = parseWorkflowCurls(curls)
    if (!result.ok) {
      setCurlError(result.error)
      return null
    }
    setCurlError('')
    store.update({ '/config': { endpoints: result.endpoints } })
    return result.endpoints
  }, [prdText, store])

  useEffect(() => {
    const stored = readStoredSession(sessionStorage.getItem(BUILDER_SESSION_KEY))
    if (stored && isStoredSpec(stored.spec)) {
      setMessages(stored.messages)
      setTheme(stored.theme)
      setSpec(fixChrome(stored.spec).spec)
      if (stored.prompt) setPrompt(stored.prompt)
      if (stored.prdText) setPrdText(stored.prdText)
      seedStateFromSpec(store, stored.spec.state ?? {}, { overwrite: true })
      seedStateFromSpec(store, { ...stored.state, run: RUN_IDLE }, { overwrite: true })
      setSource('generated')
      setView('app')
    }
    setHydrated(true)
  }, [store])

  useEffect(() => {
    if (!hydrated || generating || view !== 'app' || !usableSpec(spec)) return
    const loads = initialLoads(spec)
    if (loads.length === 0) return
    let cancelled = false
    void (async () => {
      for (const load of loads) {
        if (cancelled) return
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
    })()
    return () => {
      cancelled = true
    }
  }, [hydrated, generating, view, spec, setState, store])

  useEffect(() => {
    if (!hydrated || source !== 'generated' || !usableSpec(spec) || generating) return
    const save = () => {
      try {
        sessionStorage.setItem(
          BUILDER_SESSION_KEY,
          JSON.stringify({ messages, spec, theme, prompt, prdText, state: store.getSnapshot() })
        )
      } catch {
        // A large spec can exceed the browser quota. The chat still works in this tab.
      }
    }
    save()
    return store.subscribe(save)
  }, [hydrated, source, spec, messages, theme, prompt, prdText, generating, store])

  async function generate() {
    const imported = importCurls()
    if (!imported) return

    setGenerating(true)
    setGenerateError('')
    setSpec(null)
    setSpecIssues([])
    setMessages([])
    setTheme({})
    setSource('generated')
    store.update({ '/run': RUN_IDLE })
    setView('app')
    let receivedPatch = false
    const showPartial = (partial: Spec) => {
      receivedPatch = true
      setSpec(fixChrome(fixActionRows(dedupeSharedChildren(partial).spec).spec).spec)
    }
    // The server gets only the app prompt and PRD & APIs. It parses any curls itself and never sees form state.
    const payload: GeneratePayload = {
      prompt: prompt.trim(),
      prdText: prdText.trim(),
    }
    try {
      let checked = settle((await requestSpec(payload, showPartial)).spec, false)
      for (
        let attempt = 1;
        checked.issues.length > 0 && attempt <= MAX_REPAIR_ATTEMPTS;
        attempt++
      ) {
        setRepairing(true)
        const repair: RepairRequest = {
          issues: checked.issues.slice(0, REPAIR_ISSUE_CAP),
          previousSpec: checked.spec,
        }
        let repaired: Settled
        try {
          repaired = settle(
            (await requestSpec({ ...payload, repair }, showPartial)).spec,
            attempt === MAX_REPAIR_ATTEMPTS
          )
        } catch (error) {
          setGenerateError(
            error instanceof Error ? `Repair failed: ${error.message}` : 'Repair failed.'
          )
          break
        }
        // Keep whichever spec has fewer problems. A repair that makes things worse is discarded.
        if (repaired.issues.length < checked.issues.length) checked = repaired
      }

      // Retries are exhausted: prune references that still dangle. Every applied fix is listed below.
      let final = checked
      if (checked.issues.length > 0) {
        const pruned = settle(checked.spec, true)
        final = {
          spec: pruned.spec,
          issues: pruned.issues,
          fixes: [...checked.fixes, ...pruned.fixes],
        }
      }
      const finished = final.spec
      seedStateFromSpec(store, finished.state ?? {}, { overwrite: true })
      setSpecIssues([...final.issues, ...final.fixes.map((fix) => `Applied fix: ${fix}`)])
      setSpec({ ...finished, elements: finished.elements ?? {} })
    } catch (error) {
      setGenerateError(error instanceof Error ? error.message : 'Could not generate the UI.')
      if (!receivedPatch) setView('builder')
    } finally {
      setRepairing(false)
      setGenerating(false)
    }
  }

  function writeAssistant(content: string) {
    setMessages((prev) => {
      const next = [...prev]
      const last = next[next.length - 1]
      if (last?.role === 'assistant') next[next.length - 1] = { role: 'assistant', content }
      return next
    })
  }

  async function revise(text: string) {
    if (!usableSpec(spec) || generating) return
    const previous = spec
    const history = messages.filter((turn) => turn.content).slice(-HISTORY_CAP)
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: text },
      { role: 'assistant', content: '' },
    ])
    setGenerating(true)
    setGenerateError('')
    setSpecIssues([])
    let reply = ''
    let themeChanged = false
    const watch: StreamWatch = {
      onReply: (next) => {
        reply = next
        writeAssistant(next)
      },
      onTheme: (patch) => {
        if (Object.keys(patch).length === 0) return
        themeChanged = true
        setTheme((current) => ({ ...current, ...patch }))
      },
    }
    const showPartial = (partial: Spec) => {
      setSpec(fixChrome(fixActionRows(dedupeSharedChildren(partial).spec).spec).spec)
    }
    const payload: GeneratePayload = {
      prompt: prompt.trim(),
      prdText: prdText.trim(),
      revision: {
        message: text,
        history,
        theme,
        previousSpec: previous,
      },
    }
    try {
      const first = await requestSpec(payload, showPartial, watch)
      if (!first.sawPatch) {
        setSpec(previous)
        if (!reply)
          writeAssistant(themeChanged ? 'Updated the colors.' : "I couldn't apply that change.")
        return
      }
      let checked = settle(first.spec, false)
      for (
        let attempt = 1;
        checked.issues.length > 0 && attempt <= MAX_REPAIR_ATTEMPTS;
        attempt++
      ) {
        setRepairing(true)
        const repair: RepairRequest = {
          issues: checked.issues.slice(0, REPAIR_ISSUE_CAP),
          previousSpec: checked.spec,
        }
        let repaired: Settled
        try {
          repaired = settle(
            (await requestSpec({ ...payload, repair }, showPartial, watch)).spec,
            attempt === MAX_REPAIR_ATTEMPTS
          )
        } catch (error) {
          writeAssistant(
            error instanceof Error ? `Repair failed: ${error.message}` : 'Repair failed.'
          )
          break
        }
        if (repaired.issues.length < checked.issues.length) checked = repaired
      }
      let final = checked
      if (checked.issues.length > 0) {
        const pruned = settle(checked.spec, true)
        final = {
          spec: pruned.spec,
          issues: pruned.issues,
          fixes: [...checked.fixes, ...pruned.fixes],
        }
      }
      if (!usableSpec(final.spec)) {
        setSpec(previous)
        writeAssistant(
          reply || "That change didn't produce a usable UI, so I kept the previous one."
        )
        return
      }
      const finished = final.spec
      seedStateFromSpec(store, finished.state ?? {}, { overwrite: false })
      setSpecIssues([...final.issues, ...final.fixes.map((fix) => `Applied fix: ${fix}`)])
      setSpec({ ...finished, elements: finished.elements ?? {} })
      if (!reply) writeAssistant('Updated the UI.')
    } catch (error) {
      setSpec(previous)
      writeAssistant(error instanceof Error ? error.message : 'Could not revise the UI.')
    } finally {
      setRepairing(false)
      setGenerating(false)
    }
  }

  const canGenerate = !generating && prompt.trim().length > 0

  if (view === 'app') {
    return (
      <div
        data-aurora-listing=''
        className='dark flex h-dvh w-full flex-col bg-[var(--aurora-bg)] text-[var(--aurora-text)]'
      >
        <div className='aurora-detail flex flex-col md:flex-row' style={{ overflow: 'hidden' }}>
          {source === 'generated' ? (
            <ReviseChat
              messages={messages}
              busy={generating}
              themeActive={Object.keys(theme).length > 0}
              onSend={(text) => void revise(text)}
              onClear={() => {
                setMessages([])
                setTheme({})
              }}
              onResetTheme={() => setTheme({})}
            />
          ) : null}
          <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto'>
            <div className='mx-auto flex w-full min-w-0 max-w-[1280px] flex-col gap-5 px-5 py-6 sm:px-8'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <div className='flex items-center gap-3'>
                  <button
                    type='button'
                    className={AURORA_UI.tab}
                    onClick={() => setView('builder')}
                  >
                    ← Edit inputs
                  </button>
                  {generating ? (
                    <span className='text-[13px] text-[var(--aurora-text3)]'>
                      {repairing
                        ? 'Repairing UI…'
                        : source === 'generated' && messages.length > 0
                          ? 'Updating UI…'
                          : 'Generating UI…'}
                    </span>
                  ) : null}
                </div>
                <button
                  type='button'
                  className={AURORA_UI.buttonSecondary}
                  disabled={!canGenerate}
                  onClick={() => void generate()}
                >
                  {generating ? 'Generating…' : 'Regenerate'}
                </button>
              </div>

              {generateError ? <p className={ERROR_CLASS}>{generateError}</p> : null}

              {specIssues.length > 0 ? (
                <div className='rounded-2xl border border-[var(--aurora-kd-mid-bar)]/40 bg-[var(--aurora-warn-bg)] px-4 py-3 text-[13px] text-[var(--aurora-warn-text)]'>
                  <p className='font-semibold'>Validation notes for the generated spec:</p>
                  <ul className='mt-1 list-disc pl-5'>
                    {specIssues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div style={themeVars(theme) as CSSProperties}>
                {spec ? (
                  <JSONUIProvider
                    store={store}
                    registry={registry}
                    handlers={actionHandlers}
                    functions={auroraComputedFunctions}
                  >
                    <Renderer spec={spec} registry={registry} loading={generating} />
                  </JSONUIProvider>
                ) : (
                  <div className='aurora-g flex min-h-[240px] items-center justify-center rounded-3xl p-8'>
                    <p className='text-[13px] text-[var(--aurora-text3)]'>Generating your app…</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      data-aurora-listing=''
      className='dark flex min-h-dvh w-full flex-col bg-[var(--aurora-bg)] text-[var(--aurora-text)]'
    >
      <div className='aurora-detail'>
        <div className='mx-auto flex w-full min-w-0 max-w-[820px] flex-col gap-5 px-5 py-6 sm:px-8'>
          <header className='flex flex-col gap-2'>
            <p className='text-[13px] text-[var(--aurora-text3)]'>json-render POC</p>
            <h1 className={AURORA_UI.title}>Build an app from a prompt</h1>
            <p className='text-[13px] text-[var(--aurora-text2)]'>
              The app is generated only from the prompt and the PRD &amp; APIs.
            </p>
          </header>

          <section className='aurora-g flex min-w-0 flex-col gap-5 rounded-3xl p-6'>
            <label className='flex flex-col gap-1.5'>
              <span className={FIELD_LABEL_CLASS}>App prompt</span>
              <textarea
                className={TEXTAREA_SHELL_CLASS}
                placeholder='Describe the app you want to build…'
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
              />
            </label>

            <div className='flex flex-col gap-2'>
              <span className={FIELD_LABEL_CLASS}>PRD &amp; APIs</span>
              <textarea
                className={cn(TEXTAREA_SHELL_CLASS, 'min-h-[260px] font-mono text-[12px]')}
                placeholder='Paste the PRD, API notes, and any cURL commands (optional)…'
                value={prdText}
                onChange={(event) => setPrdText(event.target.value)}
              />
              {curlError ? <p className={ERROR_CLASS}>{curlError}</p> : null}
              {endpoints.length > 0 ? (
                <ul className='flex flex-col gap-1 text-[12px] text-[var(--aurora-text2)]'>
                  {endpoints.map((endpoint) => (
                    <li key={endpoint.name} className='break-all'>
                      <span className='font-semibold text-[var(--aurora-text)]'>
                        {endpoint.name}
                      </span>
                      {' · '}
                      {endpoint.method} {describeEndpoint(endpoint).url}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <button
              type='button'
              className={cn(
                AURORA_UI.buttonPrimary,
                'w-full disabled:cursor-not-allowed disabled:opacity-60'
              )}
              disabled={!canGenerate}
              onClick={() => void generate()}
            >
              {generating ? 'Generating…' : 'Generate UI'}
            </button>
            {generateError ? <p className={ERROR_CLASS}>{generateError}</p> : null}
          </section>

          <section className='aurora-g flex min-w-0 flex-wrap items-end gap-3 rounded-3xl p-6'>
            <label className='flex min-w-[160px] flex-1 flex-col gap-1.5'>
              <span className={FIELD_LABEL_CLASS}>A2UI atom gallery (letters, e.g. a-b or s)</span>
              <input
                className={FIELD_SHELL_CLASS}
                placeholder='All letters'
                value={galleryRange}
                onChange={(event) => setGalleryRange(event.target.value)}
              />
            </label>
            <button
              type='button'
              className={AURORA_UI.buttonSecondary}
              onClick={() => {
                setSpecIssues([])
                setGenerateError('')
                setSpec(a2uiGallerySpec(galleryRange))
                setSource('gallery')
                setView('app')
              }}
            >
              Open gallery
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
