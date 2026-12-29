'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  autoFixSpec,
  createSpecStreamCompiler,
  createStateStore,
  type Spec,
} from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { Button, cn, Loader } from '@sim/emcn'
import { ArrowUp, MessageSquareText, Sparkles } from '@sim/emcn/icons'
import { formatResponseMappingMarkdown } from '@/lib/agent-builder/response-mapping'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { testsBlockUi } from '@/lib/agent-builder/test-gate'
import type {
  AgentBuilderTestCasesResult,
  AgentBuilderUiResult,
  SaveAgentBuilderUiBody,
} from '@/lib/api/contracts/agent-builder'
import { buildBindingContract, readBindingContractIssues } from '@/lib/app-builder/binding-contract'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  asRecord,
  describeEndpoint,
  parseWorkflowCurls,
  replaceSimEmailInText,
  splitCurlText,
  textHasWorkflowApi,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE, seedStateFromSpec } from '@/lib/app-builder/defaults'
import { buildInputContract, readInputContractIssues } from '@/lib/app-builder/input-contract'
import { normalizeAuroraSpec } from '@/lib/app-builder/normalize-spec'
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import { MAX_REPAIR_ATTEMPTS, REPAIR_ISSUE_CAP, type RepairRequest } from '@/lib/app-builder/repair'
import { HISTORY_CAP, readRevisionLine, type ThemeOverride } from '@/lib/app-builder/revise'
import { dedupeSharedChildren, fixChrome } from '@/lib/app-builder/spec-check'
import {
  buildUiContract,
  readUiScreenIssues,
  UI_INTERACTIONS,
  UI_RESULTS,
  type UiInteraction,
  type UiResult,
} from '@/lib/app-builder/ui-contract'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import { useAgentBuilderUi, useSaveAgentBuilderUi } from '@/hooks/queries/agent-builder'

interface DeployResultSummary {
  apiKeyName?: string
  curlCommand: string
  executeStatus: number
  responseBody?: string
}

interface UiStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  agentGoal: string
  prdContent: string | null
  deployResult: DeployResultSummary | null
  testCasesResult: AgentBuilderTestCasesResult | null
  savedUi?: AgentBuilderUiResult | null
  sourcesLoading?: boolean
  autoGenerate?: boolean
  staleFromStep?: AgentBuilderStaleStep | null
  onAutoGenerateHandled?: () => void
}

async function readErrorMessage(res: Response): Promise<string> {
  const body: unknown = await res.json().catch(() => null)
  const error = asRecord(body).error
  return typeof error === 'string' ? error : `Request failed with status ${res.status}`
}

function settleSpec(spec: Spec): Spec {
  const { spec: fixed } = autoFixSpec(spec)
  const { spec: deduped } = dedupeSharedChildren(fixed)
  return fixChrome(normalizeAuroraSpec(deduped)).spec
}

function isUsableSpec(spec: Spec | null): spec is Spec {
  return Boolean(spec?.root && spec.elements && Object.keys(spec.elements).length > 0)
}

const INTERACTION_LABELS: Record<UiInteraction, string> = {
  'run-once': 'Form and result',
  workspace: 'Submit and results',
  chat: 'Chat thread',
  records: 'Record table',
  inbox: 'Inbox thread',
  storefront: 'Storefront',
  wizard: 'Wizard',
  calculator: 'Calculator',
  configurator: 'Configurator',
  'ops-room': 'Operations room',
}

const RESULT_LABELS: Record<UiResult, string> = {
  prose: 'Prose',
  summary: 'Summary',
  table: 'Table',
  cards: 'Cards',
  metrics: 'Metrics',
}

function contractErrorMessage(issues: string[]): string {
  if (issues.some((issue) => issue.includes('Form key') || issue.includes('Required input'))) {
    return 'Could not bind the form to the workflow inputs. Check the execute input, then generate again.'
  }
  if (
    issues.some(
      (issue) =>
        issue.includes('row actions') ||
        issue.includes('Chat screen') ||
        issue.includes('Workspace screen')
    )
  ) {
    return 'The generated screen did not match the selected layout. Generate again.'
  }
  return 'Could not bind the UI to the live API response. Paths still do not match the binding contract — fix the workflow Response shape or regenerate after deploy.'
}

function ScreenChoice({
  interaction,
  result,
  resultPath,
  includeTable,
  disabled,
  onInteraction,
  onResult,
}: {
  interaction: UiInteraction
  result: UiResult
  resultPath: string
  includeTable: boolean
  disabled: boolean
  onInteraction: (value: UiInteraction) => void
  onResult: (value: UiResult) => void
}) {
  return (
    <div className='flex flex-wrap items-end gap-4'>
      <label className='flex min-w-[12rem] flex-col gap-1 text-[var(--text-muted)] text-caption'>
        Screen
        <select
          value={interaction}
          disabled={disabled}
          onChange={(event) => onInteraction(event.target.value as UiInteraction)}
          className='rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-[var(--text-primary)] text-caption'
        >
          {UI_INTERACTIONS.map((value) => (
            <option key={value} value={value}>
              {INTERACTION_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <label className='flex min-w-[10rem] flex-col gap-1 text-[var(--text-muted)] text-caption'>
        Result
        <select
          value={result}
          disabled={disabled}
          onChange={(event) => onResult(event.target.value as UiResult)}
          className='rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-[var(--text-primary)] text-caption'
        >
          {UI_RESULTS.map((value) => (
            <option key={value} value={value}>
              {RESULT_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <p className='pb-1.5 text-[var(--text-muted)] text-caption'>
        {includeTable ? 'Summary and table' : RESULT_LABELS[result]} at {resultPath}
      </p>
    </div>
  )
}

type AppBuilderPayload = {
  prompt: string
  prdText: string
  responseSample?: string
  uiOverride?: { interaction: UiInteraction; result: UiResult }
  repair?: RepairRequest
  revision?: {
    message: string
    history: Array<{ role: 'user' | 'assistant'; content: string }>
    theme: ThemeOverride
    previousSpec: Spec
  }
}

type StreamWatch = {
  onPatch: (spec: Spec) => void
  onTheme?: (theme: ThemeOverride) => void
}

/** Streams one /api/app-builder generation; patches update the live preview. */
async function streamAppBuilder(
  payload: AppBuilderPayload,
  watch: StreamWatch
): Promise<{ spec: Spec; sawPatch: boolean; reply: string }> {
  // boundary-raw-fetch: /api/app-builder returns a streaming plain-text json-render patch stream
  const response = await fetch('/api/app-builder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok || !response.body) {
    throw new Error(await readErrorMessage(response))
  }

  const compiler = createSpecStreamCompiler<Spec>({ root: '', elements: {} })
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let sawPatch = false
  let reply = ''

  const processHeaders = (text: string) => {
    buffer += text
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const header = readRevisionLine(line)
      if (header?.kind === 'theme') {
        watch.onTheme?.(header.theme)
      } else if (header?.kind === 'reply' && header.text) {
        reply = header.text
      }
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (value) {
      const chunk = decoder.decode(value, { stream: !done })
      processHeaders(chunk)
      const { result, newPatches } = compiler.push(chunk)
      if (newPatches.length > 0) {
        sawPatch = true
        watch.onPatch({ ...result, elements: result.elements ?? {} })
      }
    }
    if (done) {
      const tail = decoder.decode()
      if (tail) {
        processHeaders(tail)
        const { result, newPatches } = compiler.push(tail)
        if (newPatches.length > 0) {
          sawPatch = true
          watch.onPatch({ ...result, elements: result.elements ?? {} })
        }
      }
      break
    }
  }

  if (buffer.trim()) {
    const header = readRevisionLine(buffer)
    if (header?.kind === 'theme') {
      watch.onTheme?.(header.theme)
    } else if (header?.kind === 'reply' && header.text) {
      reply = header.text
    }
  }

  return { spec: compiler.getResult(), sawPatch, reply }
}

function countJsonFields(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>((total, item) => total + countJsonFields(item), 0)
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).reduce<number>(
      (total, item) => total + 1 + countJsonFields(item),
      0
    )
  }
  return 0
}

/**
 * Successful execute body whose bindable output has the most fields.
 * Counts the same root `buildBindingContract` uses (`output`, then normalized),
 * so logs and trace metadata on the envelope cannot outrank a richer payload.
 */
function richestSuccessfulTestOutput(
  result: AgentBuilderTestCasesResult | null
): string | undefined {
  if (!result) return undefined
  let best: { body: string; fields: number } | null = null
  for (const testCase of result.testCases) {
    if (testCase.statusCode < 200 || testCase.statusCode >= 300) continue
    const body = testCase.outputBody.trim()
    if (!body) continue
    let parsed: unknown
    try {
      parsed = JSON.parse(body)
    } catch {
      continue
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) continue
    const record = parsed as Record<string, unknown>
    if (record.success === false) continue
    const root = record.output !== undefined ? record.output : parsed
    const fields = countJsonFields(normalizeUiOutput(root))
    if (fields === 0) continue
    if (!best || fields > best.fields) best = { body, fields }
  }
  return best?.body
}

export function UiStep({
  workspaceId,
  agentId,
  agentName,
  agentGoal,
  prdContent,
  deployResult,
  testCasesResult,
  savedUi = null,
  sourcesLoading = false,
  autoGenerate = false,
  staleFromStep = null,
  onAutoGenerateHandled,
}: UiStepProps) {
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const [spec, setSpec] = useState<Spec | null>(null)
  const [theme, setTheme] = useState<ThemeOverride>({})
  const [interactionChoice, setInteractionChoice] = useState<UiInteraction | null>(null)
  const [resultChoice, setResultChoice] = useState<UiResult | null>(null)
  const themeRef = useRef<ThemeOverride>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationKind, setGenerationKind] = useState<'build' | 'regenerate' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(true)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; text: string }>
  >([])
  const chatBottomRef = useRef<HTMLDivElement>(null)
  const chatInputRef = useRef<HTMLTextAreaElement>(null)
  const previewContainerRef = useRef<HTMLDivElement>(null)
  const appPath = `/apps/${workspaceId}/${agentId}`
  const uiQuery = useAgentBuilderUi(workspaceId, agentId, Boolean(agentId))
  const resolvedSavedUi = uiQuery.data?.result ?? savedUi
  const [savedPath, setSavedPath] = useState<string | null>(resolvedSavedUi ? appPath : null)
  const autoTriggeredRef = useRef(false)
  const uiBlocked = testsBlockUi({
    spec: null,
    staleFromStep,
    testCasesResult,
  })
  const saveUi = useSaveAgentBuilderUi()
  const { data: session, isPending: sessionPending } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''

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

  const combinedPrdText = useMemo(() => {
    const sections: string[] = []
    if (prdContent?.trim()) {
      sections.push(`# Agent PRD\n\n${prdContent.trim()}`)
    }
    if (deployResult?.curlCommand.trim()) {
      const lines = ['# Workflow API', '', '```bash', deployResult.curlCommand.trim(), '```']
      if (deployResult.responseBody?.trim()) {
        const mapping = formatResponseMappingMarkdown(deployResult.responseBody)
        if (mapping) {
          lines.push('', mapping)
        }
        lines.push(
          '',
          `Sample Response (HTTP ${deployResult.executeStatus}):`,
          '```json',
          deployResult.responseBody.trim(),
          '```'
        )
      }
      sections.push(lines.join('\n'))
    }
    if (testCasesResult?.docContent?.trim()) {
      sections.push(`# Test Cases\n\n${testCasesResult.docContent.trim()}`)
    }
    return replaceSimEmailInText(sections.join('\n\n---\n\n'), actorEmail)
  }, [actorEmail, deployResult, prdContent, testCasesResult])

  const screenContract = useMemo(() => {
    const responseSample =
      richestSuccessfulTestOutput(testCasesResult) ||
      deployResult?.responseBody?.trim() ||
      undefined
    const binding = responseSample ? buildBindingContract(responseSample) : null
    return buildUiContract({
      prdText: combinedPrdText,
      bindingContract: binding,
      uiOverride: {
        ...(interactionChoice ? { interaction: interactionChoice } : {}),
        ...(resultChoice ? { result: resultChoice } : {}),
      },
    })
  }, [
    combinedPrdText,
    deployResult?.responseBody,
    interactionChoice,
    resultChoice,
    testCasesResult,
  ])

  const openChat = useCallback(() => {
    setIsChatOpen(true)
    setError(null)
    requestAnimationFrame(() => {
      chatInputRef.current?.focus()
    })
  }, [])

  const generateUi = useCallback(
    async (customInstructions?: string, options?: { rebuild?: boolean }) => {
      if (isGenerating || sessionPending) return
      if (textHasWorkflowApi(combinedPrdText) && !actorEmail) {
        setError('A signed-in email is required to call this workflow.')
        return
      }
      const existingSpecSnapshot = isUsableSpec(spec) ? spec : null
      const previousThemeSnapshot: ThemeOverride = { ...themeRef.current }
      const trimmedInstructions = customInstructions?.trim() ?? ''
      const rebuild = options?.rebuild === true
      const isRevision = Boolean(existingSpecSnapshot && trimmedInstructions && !rebuild)

      // Never rebuild an existing UI without the user's change request — otherwise
      // the builder invents a new layout that ignores what they already have.
      if (existingSpecSnapshot && !trimmedInstructions && !rebuild) {
        setError('Describe the changes you want, then send.')
        openChat()
        return {
          ok: false as const,
          error: 'Describe the changes you want, then send.',
        }
      }

      setGenerationKind(existingSpecSnapshot ? 'regenerate' : 'build')
      setIsGenerating(true)
      setError(null)
      // Fresh generate clears the canvas. Edits keep the current preview and use the revision API.
      if (!isRevision) {
        setSpec(null)
        themeRef.current = {}
        setTheme({})
      }

      const restorePreviousUi = () => {
        if (!isRevision || !existingSpecSnapshot) return
        setSpec(existingSpecSnapshot)
        themeRef.current = previousThemeSnapshot
        setTheme(previousThemeSnapshot)
      }

      try {
        const { curls } = splitCurlText(combinedPrdText)
        let inputFields: { key: string; type: string }[] = []
        if (curls.trim()) {
          const parsed = parseWorkflowCurls(curls)
          if (parsed.ok) {
            store.update({ '/config': { endpoints: parsed.endpoints } })
            inputFields = parsed.endpoints.flatMap(
              (endpoint) => describeEndpoint(endpoint).inputFields
            )
          }
        } else {
          store.update({ '/config': { endpoints: [] } })
        }
        const inputContract = buildInputContract({ prdText: combinedPrdText, inputFields })

        const prompt = isRevision
          ? [
              `Interactive web application UI for "${agentName || 'this agent'}".`,
              agentGoal ? `Goal: ${agentGoal}` : '',
            ]
              .filter(Boolean)
              .join('\n')
          : [
              `Build an interactive web application UI for "${agentName || 'this agent'}".`,
              agentGoal ? `Goal: ${agentGoal}` : '',
            ]
              .filter(Boolean)
              .join('\n')

        const history = chatMessages
          .filter((msg) => msg.text.trim().length > 0)
          .slice(-HISTORY_CAP)
          .map((msg) => ({
            role: msg.role,
            content: msg.text,
          }))

        const responseSample =
          richestSuccessfulTestOutput(testCasesResult) ||
          deployResult?.responseBody?.trim() ||
          undefined
        const bindingContract = responseSample ? buildBindingContract(responseSample) : null

        const basePayload: AppBuilderPayload = {
          prompt,
          prdText: combinedPrdText,
          uiOverride: {
            interaction: screenContract.interaction,
            result: screenContract.result,
          },
          ...(responseSample ? { responseSample } : {}),
        }

        const applyTheme = (next: ThemeOverride) => {
          themeRef.current = isRevision ? { ...themeRef.current, ...next } : next
          setTheme(themeRef.current)
        }

        const streamed = await streamAppBuilder(
          {
            ...basePayload,
            ...(isRevision && existingSpecSnapshot
              ? {
                  revision: {
                    message: trimmedInstructions,
                    history,
                    theme: themeRef.current,
                    previousSpec: existingSpecSnapshot,
                  },
                }
              : {}),
          },
          {
            onPatch: (partial) => setSpec(partial),
            onTheme: applyTheme,
          }
        )

        let reply = streamed.reply
        const sawPatch = streamed.sawPatch

        // No spec patches: color-only success, or a no-op / failed edit — keep current UI.
        if (isRevision && !sawPatch && existingSpecSnapshot) {
          const themeChanged =
            JSON.stringify(themeRef.current) !== JSON.stringify(previousThemeSnapshot)
          if (!themeChanged && !reply) {
            restorePreviousUi()
            return {
              ok: false as const,
              error: "I couldn't apply that change.",
            }
          }
          setSpec(existingSpecSnapshot)
          await saveUi.mutateAsync({
            agentId,
            body: {
              workspaceId,
              spec: existingSpecSnapshot as SaveAgentBuilderUiBody['spec'],
              ...(Object.keys(themeRef.current).length > 0 ? { theme: themeRef.current } : {}),
              prompt: `${prompt}\n\nLatest edit:\n${trimmedInstructions}`,
            },
          })
          setSavedPath(appPath)
          return {
            ok: true as const,
            reply: reply || (themeChanged ? 'Updated the colors.' : 'Updated the UI.'),
          }
        }

        if (!isUsableSpec(streamed.spec)) {
          if (isRevision && existingSpecSnapshot) {
            restorePreviousUi()
            return {
              ok: false as const,
              error: reply || "That change didn't produce a usable UI, so I kept the previous one.",
            }
          }
          throw new Error('No renderable UI was returned by the app builder.')
        }

        const issuesFor = (next: Spec) => [
          ...readBindingContractIssues(next, bindingContract),
          ...readInputContractIssues(next, inputContract),
          ...readUiScreenIssues(next, screenContract),
        ]
        let settled = settleSpec(streamed.spec)
        let contractIssues = issuesFor(settled)

        for (
          let attempt = 1;
          contractIssues.length > 0 && attempt <= MAX_REPAIR_ATTEMPTS;
          attempt++
        ) {
          const repair: RepairRequest = {
            issues: contractIssues.slice(0, REPAIR_ISSUE_CAP),
            previousSpec: settled,
          }
          try {
            const repairedStream = await streamAppBuilder(
              { ...basePayload, repair },
              {
                onPatch: (partial) => setSpec(partial),
                onTheme: applyTheme,
              }
            )
            if (!isUsableSpec(repairedStream.spec)) break
            const repaired = settleSpec(repairedStream.spec)
            const repairedIssues = issuesFor(repaired)
            if (repairedIssues.length < contractIssues.length) {
              settled = repaired
              contractIssues = repairedIssues
              if (repairedStream.reply) reply = repairedStream.reply
            }
          } catch {
            break
          }
        }

        if (contractIssues.length > 0) {
          const bindError = contractErrorMessage(contractIssues)
          if (isRevision && existingSpecSnapshot) {
            restorePreviousUi()
            setError(bindError)
            return { ok: false as const, error: bindError }
          }
          setSpec(null)
          setError(bindError)
          return { ok: false as const, error: bindError }
        }

        setSpec(settled)
        const settledState = (settled as Spec & { state?: Record<string, unknown> }).state
        if (settledState) seedStateFromSpec(store, settledState, { overwrite: !isRevision })
        const saved = await saveUi.mutateAsync({
          agentId,
          body: {
            workspaceId,
            // Spec from json-render has no index signature; the save contract uses zod .passthrough().
            spec: settled as SaveAgentBuilderUiBody['spec'],
            ...(Object.keys(themeRef.current).length > 0 ? { theme: themeRef.current } : {}),
            prompt: isRevision ? `${prompt}\n\nLatest edit:\n${trimmedInstructions}` : prompt,
          },
        })
        if (saved.result) setSavedPath(appPath)
        return { ok: true as const, reply: reply || undefined }
      } catch (err) {
        restorePreviousUi()
        const message = err instanceof Error ? err.message : 'Failed to generate UI'
        setError(message)
        return { ok: false as const, error: message }
      } finally {
        setIsGenerating(false)
        setGenerationKind(null)
      }
    },
    [
      actorEmail,
      agentGoal,
      agentId,
      agentName,
      appPath,
      chatMessages,
      combinedPrdText,
      deployResult?.responseBody,
      isGenerating,
      screenContract,
      testCasesResult,
      openChat,
      saveUi,
      sessionPending,
      spec,
      store,
      workspaceId,
    ]
  )

  useEffect(() => {
    if (spec || isGenerating || !resolvedSavedUi) return
    const { curls } = splitCurlText(combinedPrdText)
    if (curls.trim()) {
      const parsed = parseWorkflowCurls(curls)
      if (parsed.ok) {
        store.update({ '/config': { endpoints: parsed.endpoints } })
      }
    }
    const loaded = fixChrome(normalizeAuroraSpec(resolvedSavedUi.spec as Spec)).spec
    setSpec(loaded)
    const loadedState = (loaded as Spec & { state?: Record<string, unknown> }).state
    if (loadedState) seedStateFromSpec(store, loadedState, { overwrite: true })
    if (resolvedSavedUi.theme) {
      const savedTheme = resolvedSavedUi.theme as ThemeOverride
      themeRef.current = savedTheme
      setTheme(savedTheme)
    }
    setSavedPath(appPath)
  }, [appPath, combinedPrdText, isGenerating, resolvedSavedUi, spec, store])

  useEffect(() => {
    if (
      !autoGenerate ||
      sourcesLoading ||
      sessionPending ||
      uiQuery.isLoading ||
      uiBlocked ||
      autoTriggeredRef.current
    ) {
      return
    }
    autoTriggeredRef.current = true
    onAutoGenerateHandled?.()
  }, [
    autoGenerate,
    onAutoGenerateHandled,
    sessionPending,
    sourcesLoading,
    uiBlocked,
    uiQuery.isLoading,
  ])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages.length, isGenerating])

  const handleSendChat = async () => {
    const trimmed = chatInput.trim()
    if (!trimmed || isGenerating || sessionPending) return
    setChatInput('')
    setChatMessages((prev) => [...prev, { id: `user-${Date.now()}`, role: 'user', text: trimmed }])

    // Pass only the latest message; generateUi sends prior turns as revision.history.
    const result = await generateUi(trimmed)
    if (result?.ok) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: result.reply || 'Updated the UI based on your request.',
        },
      ])
    } else if (result && !result.ok) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: `Could not update UI: ${result.error}`,
        },
      ])
    }
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b px-6 py-3'>
        <div className='min-w-0'>
          <h1 className='truncate text-[var(--text-primary)] text-base tracking-tight'>
            <span className='font-semibold'>UI</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='truncate text-[var(--text-muted)] text-caption'>
            Interactive agent UI generated from your PRD, deployed workflow API, and test cases.
          </p>
        </div>

        <div className='flex shrink-0 items-center gap-2'>
          {isGenerating ? (
            <Button variant='primary' disabled className='gap-1.5'>
              <Loader className='size-[14px] animate-spin' />
              {generationKind === 'regenerate' ? 'Regenerating UI...' : 'Building UI...'}
            </Button>
          ) : isUsableSpec(spec) || chatMessages.length > 0 ? (
            <>
              {isUsableSpec(spec) ? (
                <Button
                  variant='outline'
                  size='sm'
                  disabled={sourcesLoading || sessionPending}
                  onClick={() => void generateUi(undefined, { rebuild: true })}
                  className='gap-1.5'
                >
                  <Sparkles className='size-[14px]' />
                  Regenerate UI
                </Button>
              ) : null}
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  if (isChatOpen) {
                    setIsChatOpen(false)
                    return
                  }
                  openChat()
                }}
                className='gap-1.5'
              >
                <MessageSquareText className='size-[14px]' />
                {isChatOpen ? 'Hide chat' : 'Show chat'}
              </Button>
            </>
          ) : (
            <Button
              variant='primary'
              disabled={sourcesLoading || sessionPending || uiBlocked}
              onClick={() => void generateUi()}
              className='gap-1.5'
            >
              <Sparkles className='size-[14px]' />
              Generate UI
            </Button>
          )}
        </div>
      </div>

      {!sourcesLoading && !sessionPending ? (
        <div className='shrink-0 border-[var(--border)] border-b px-6 py-3'>
          <ScreenChoice
            interaction={screenContract.interaction}
            result={screenContract.result}
            resultPath={screenContract.resultPath}
            includeTable={screenContract.includeTable}
            disabled={isGenerating}
            onInteraction={setInteractionChoice}
            onResult={setResultChoice}
          />
        </div>
      ) : null}

      {staleFromStep && isUsableSpec(spec) ? (
        <div className='shrink-0 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3 text-[var(--text-primary)] text-small'>
          {staleStepMessage(staleFromStep)}
        </div>
      ) : null}

      {error && (
        <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3'>
          <p className='text-[var(--text-error)] text-small'>{error}</p>
          <Button
            variant='primary'
            onClick={() => {
              if (isUsableSpec(spec) || chatMessages.length > 0) {
                openChat()
              } else {
                void generateUi()
              }
            }}
            className='shrink-0'
          >
            {isUsableSpec(spec) || chatMessages.length > 0 ? 'Describe changes' : 'Retry'}
          </Button>
        </div>
      )}

      <div className='flex min-h-0 flex-1 overflow-hidden'>
        {isChatOpen && (isUsableSpec(spec) || chatMessages.length > 0) && (
          <aside className='flex h-full w-[340px] shrink-0 flex-col border-[var(--border)] border-r bg-[var(--bg)]'>
            <div className='shrink-0 border-[var(--border)] border-b px-4 py-3'>
              <p className='font-medium text-[var(--text-primary)] text-small'>Edit UI</p>
            </div>

            <div className='min-h-0 flex-1 overflow-y-auto px-4 py-4'>
              {chatMessages.length === 0 ? (
                <div className='flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-3.5 text-[var(--text-muted)] text-caption leading-relaxed'>
                  <p className='font-medium text-[var(--text-secondary)]'>
                    Describe a change, then send:
                  </p>
                  <p>• &ldquo;Make it a two-column layout with results on the right&rdquo;</p>
                  <p>• &ldquo;Add a search/filter bar above the table&rdquo;</p>
                  <p>• &ldquo;Keep the current layout, but use a cleaner card header&rdquo;</p>
                </div>
              ) : (
                <div className='flex flex-col gap-3'>
                  {chatMessages.map((msg) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className='flex justify-end'>
                        <div className='max-w-[85%] rounded-2xl rounded-br-md bg-[var(--surface-5)] px-3.5 py-2.5 text-[var(--text-primary)] text-caption leading-relaxed'>
                          <p className='whitespace-pre-wrap'>{msg.text}</p>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className='flex items-start gap-2'>
                        <div className='mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--text-icon)]'>
                          <Sparkles className='size-3' />
                        </div>
                        <p className='pt-0.5 text-[var(--text-body)] text-caption leading-relaxed'>
                          {msg.text}
                        </p>
                      </div>
                    )
                  )}
                  {isGenerating && (
                    <div className='flex items-center gap-2 text-[var(--text-muted)] text-caption'>
                      <Loader className='size-3.5 animate-spin' />
                      <span>Updating UI...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>
              )}
            </div>

            <div className='shrink-0 border-[var(--border)] border-t p-3'>
              <div className='flex items-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 transition-colors focus-within:border-[var(--text-muted)]'>
                <textarea
                  ref={chatInputRef}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      void handleSendChat()
                    }
                  }}
                  placeholder='Describe what to change...'
                  rows={5}
                  disabled={isGenerating}
                  className='min-w-0 flex-1 resize-none bg-transparent px-1 py-0.5 text-[var(--text-primary)] text-caption leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none'
                />
                <button
                  type='button'
                  disabled={!chatInput.trim() || isGenerating || sessionPending}
                  onClick={() => void handleSendChat()}
                  aria-label='Apply UI changes'
                  className={cn(
                    'flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-caption transition-colors',
                    chatInput.trim() && !isGenerating && !sessionPending
                      ? 'bg-[var(--text-primary)] text-[var(--bg)] hover:opacity-90'
                      : 'cursor-not-allowed bg-[var(--surface-5)] text-[var(--text-muted)]'
                  )}
                >
                  <ArrowUp className='size-3.5' />
                </button>
              </div>
            </div>
          </aside>
        )}

        <div className='min-h-0 flex-1 overflow-y-auto'>
          {(sourcesLoading || sessionPending) && !isUsableSpec(spec) ? (
            <div className='flex h-full min-h-[320px] items-center justify-center gap-3 px-6'>
              <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
              <span className='text-[var(--text-primary)] text-small'>
                Loading the PRD and workflow API...
              </span>
            </div>
          ) : isUsableSpec(spec) ? (
            <div className='relative min-h-full'>
              <AuroraSpecFrame theme={theme}>
                {savedPath ? (
                  <div className='mb-4 flex justify-end'>
                    <a
                      href={savedPath}
                      className='text-[13px] text-[var(--aurora-accent)] underline-offset-2 hover:underline'
                      onClick={(event) => {
                        if (
                          staleFromStep &&
                          !window.confirm('This app is out of date. Open it anyway?')
                        ) {
                          event.preventDefault()
                        }
                      }}
                    >
                      {staleFromStep ? 'Open app (out of date)' : 'Open app'}
                    </a>
                  </div>
                ) : null}
                <div ref={previewContainerRef}>
                  <JSONUIProvider
                    registry={registry}
                    store={store}
                    handlers={actionHandlers}
                    functions={auroraComputedFunctions}
                  >
                    <Renderer spec={spec} registry={registry} loading={isGenerating} />
                  </JSONUIProvider>
                </div>
              </AuroraSpecFrame>
              {isGenerating ? (
                <div className='absolute inset-0 z-10 flex items-center justify-center bg-[var(--bg)]/85 px-6'>
                  <ThinkingStatus
                    variant='ui'
                    isStreaming
                    className='w-full max-w-md bg-[var(--bg)]'
                  />
                </div>
              ) : null}
            </div>
          ) : isGenerating ? (
            <div className='flex h-full min-h-[320px] items-center justify-center px-6'>
              <ThinkingStatus variant='ui' isStreaming className='w-full max-w-md bg-[var(--bg)]' />
            </div>
          ) : (
            <div className='flex h-full min-h-[320px] flex-col items-center justify-center gap-4 px-6'>
              {staleFromStep ? (
                <p className='max-w-md text-center text-[var(--text-primary)] text-small'>
                  {staleStepMessage(staleFromStep)}
                </p>
              ) : null}
              {staleFromStep === 'ui' ? (
                <Button
                  variant='primary'
                  disabled={sourcesLoading || sessionPending}
                  onClick={() => void generateUi(undefined, { rebuild: true })}
                  className='gap-1.5'
                >
                  <Sparkles className='size-[14px]' />
                  Regenerate UI
                </Button>
              ) : (
                <p className='max-w-md text-center text-[var(--text-muted)] text-small'>
                  Confirm the screen, then click Generate UI.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
