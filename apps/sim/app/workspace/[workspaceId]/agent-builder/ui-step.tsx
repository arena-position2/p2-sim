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
import { ArrowUp, MessageSquareText, Paperclip, Sparkles, X } from '@sim/emcn/icons'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import { formatResponseMappingMarkdown } from '@/lib/agent-builder/response-mapping'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'
import type {
  AgentBuilderUiResult,
  SaveAgentBuilderUiBody,
} from '@/lib/api/contracts/agent-builder'
import { auroraActions } from '@/lib/app-builder/actions'
import { MAX_REVISION_ATTACHMENTS, prepareRevisionAttachment } from '@/lib/app-builder/attachments'
import { readBindingContractIssues } from '@/lib/app-builder/binding-contract'
import { restoreChatHistory, writeChatHistory } from '@/lib/app-builder/chat-history'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  asRecord,
  describeEndpoint,
  parseWorkflowCurls,
  replaceSimEmailInText,
  splitCurlText,
  textHasWorkflowApi,
  withLoggedInWorkflowEmail,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE, seedStateFromSpec } from '@/lib/app-builder/defaults'
import { initialLoads, resolveLoadInput } from '@/lib/app-builder/initial-load'
import { buildInputContract, readInputContractIssues } from '@/lib/app-builder/input-contract'
import { normalizeAuroraSpec } from '@/lib/app-builder/normalize-spec'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import { MAX_REPAIR_ATTEMPTS, REPAIR_ISSUE_CAP, type RepairRequest } from '@/lib/app-builder/repair'
import {
  HISTORY_CAP,
  type RevisionAttachment,
  readRevisionLine,
  type ThemeOverride,
} from '@/lib/app-builder/revise'
import { dedupeSharedChildren, fixChrome } from '@/lib/app-builder/spec-check'
import {
  bindingContractFromTestCases,
  collectUiTestCases,
  inputFieldsFromTestCases,
  mergeInputFields,
} from '@/lib/app-builder/test-case-samples'
import {
  buildUiContract,
  readUiScreenIssues,
  UI_INTERACTIONS,
  UI_RESULTS,
  type UiInteraction,
  type UiResult,
} from '@/lib/app-builder/ui-contract'
import {
  MAX_UI_HARNESS_REPAIRS,
  runUiHarnessPass,
  type UiHarnessCaseResult,
  uiHarnessRepairIssues,
} from '@/lib/app-builder/ui-harness'
import { setAppBuilderWorkspaceId, uploadAppBuilderFiles } from '@/lib/app-builder/upload'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import type { AgentBuilderTestCasesResult } from '@/app/workspace/[workspaceId]/agent-builder/test-step'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import type { UserFile } from '@/executor/types'
import { useAgentBuilderUi, useSaveAgentBuilderUi } from '@/hooks/queries/agent-builder'

interface DeployResultSummary {
  apiKeyName?: string
  curlCommand: string
  executeStatus: number
  responseBody?: string
  linkedWorkflows?: Array<{
    workflowName: string
    curlCommand: string | null
    executeStatus: number | null
    responseBody?: string
  }>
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
  onRetestWorkflow?: () => Promise<AgentBuilderTestCasesResult | null>
}

async function readErrorMessage(res: Response): Promise<string> {
  const body: unknown = await res.json().catch(() => null)
  const error = asRecord(body).error
  return typeof error === 'string' ? error : `Request failed with status ${res.status}`
}

function settleSpec(spec: Spec, chrome = true): Spec {
  const { spec: fixed } = autoFixSpec(spec)
  const { spec: deduped } = dedupeSharedChildren(fixed)
  const normalized = normalizeAuroraSpec(deduped)
  return chrome ? fixChrome(normalized).spec : normalized
}

const BUILDER_CHAT_PREFIX = 'agent-builder-ui-chat:'

type BuilderChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  attachments?: Array<{ name: string; url?: string; type?: string; key?: string; size?: number }>
}

function readBuilderChat(agentId: string): BuilderChatMessage[] {
  try {
    const raw = localStorage.getItem(`${BUILDER_CHAT_PREFIX}${agentId}`)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      if (!item || typeof item !== 'object') return []
      const record = item as Record<string, unknown>
      if (record.role !== 'user' && record.role !== 'assistant') return []
      if (typeof record.id !== 'string' || typeof record.text !== 'string') return []
      const attachments = Array.isArray(record.attachments)
        ? record.attachments.flatMap((attachment) => {
            if (!attachment || typeof attachment !== 'object') return []
            const file = attachment as Record<string, unknown>
            if (typeof file.name !== 'string' || !file.name) return []
            return [
              {
                name: file.name,
                ...(typeof file.url === 'string' ? { url: file.url } : {}),
                ...(typeof file.type === 'string' ? { type: file.type } : {}),
                ...(typeof file.key === 'string' ? { key: file.key } : {}),
                ...(typeof file.size === 'number' ? { size: file.size } : {}),
              },
            ]
          })
        : []
      return [
        {
          id: record.id,
          role: record.role,
          text: record.text,
          ...(attachments.length > 0 ? { attachments } : {}),
        },
      ]
    })
  } catch {
    return []
  }
}

function writeBuilderChat(agentId: string, messages: BuilderChatMessage[]): void {
  try {
    localStorage.setItem(`${BUILDER_CHAT_PREFIX}${agentId}`, JSON.stringify(messages))
  } catch {}
}

function priorRevisionAttachments(messages: BuilderChatMessage[]): RevisionAttachment[] {
  const attachments = new Map<string, RevisionAttachment>()
  for (const message of messages) {
    for (const attachment of message.attachments ?? []) {
      const id = attachment.key || attachment.url || attachment.name
      attachments.set(id, {
        name: attachment.name,
        type: attachment.type ?? '',
        ...(attachment.size !== undefined ? { size: attachment.size } : {}),
        ...(attachment.url ? { url: attachment.url } : {}),
        ...(attachment.key ? { key: attachment.key } : {}),
      })
    }
  }
  return [...attachments.values()]
}

function isUsableSpec(spec: Spec | null): spec is Spec {
  return Boolean(spec?.root && spec.elements && Object.keys(spec.elements).length > 0)
}

function previewEndpoints(curlText: string, email: string) {
  const parsed = parseWorkflowCurls(curlText)
  if (!parsed.ok) return null
  return parsed.endpoints.map((endpoint) => ({
    ...endpoint,
    headers: email
      ? withLoggedInWorkflowEmail(endpoint.url, endpoint.headers, email)
      : endpoint.headers,
  }))
}

const INTERACTION_LABELS: Record<UiInteraction, string> = {
  'run-once': 'Form and result',
  chat: 'Chat thread',
  records: 'Record table',
  wizard: 'Wizard',
  'ops-room': 'Operations room',
  custom: 'Custom layout',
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
  workspaceId: string
  responseSample?: string
  testCases?: Array<{
    title: string
    description: string
    inputPayload: string
    statusCode: number
    outputBody: string
    workflowId?: string
  }>
  uiOverride?: { interaction: UiInteraction; result: UiResult }
  repair?: RepairRequest
  revision?: {
    message: string
    history: Array<{ role: 'user' | 'assistant'; content: string }>
    theme: ThemeOverride
    previousSpec: Spec
    attachments?: RevisionAttachment[]
  }
}

type PendingAttachment = {
  id: string
  file: File
  uploaded: UserFile
}

type StreamWatch = {
  onPatch: (spec: Spec) => void
  onTheme?: (theme: ThemeOverride) => void
}

/** Streams one /api/app-builder generation; patches update the live preview. */
async function streamAppBuilder(
  payload: AppBuilderPayload,
  watch: StreamWatch
): Promise<{ spec: Spec; sawPatch: boolean; reply: string; talk: boolean }> {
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
  let talk = false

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
      } else if (header?.kind === 'mode' && header.talk) {
        talk = true
      }
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (value) {
      const chunk = decoder.decode(value, { stream: !done })
      processHeaders(chunk)
      const { result, newPatches } = compiler.push(chunk)
      if (newPatches.length > 0 && !talk) {
        sawPatch = true
        watch.onPatch({ ...result, elements: result.elements ?? {} })
      }
    }
    if (done) {
      const tail = decoder.decode()
      if (tail) {
        processHeaders(tail)
        const { result, newPatches } = compiler.push(tail)
        if (newPatches.length > 0 && !talk) {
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
    } else if (header?.kind === 'mode' && header.talk) {
      talk = true
    }
  }

  return { spec: compiler.getResult(), sawPatch: talk ? false : sawPatch, reply, talk }
}

function uiCasesFromResult(result: AgentBuilderTestCasesResult | null, prdText: string) {
  return collectUiTestCases({ testCases: result?.testCases, prdText })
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
  onRetestWorkflow,
}: UiStepProps) {
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const [spec, setSpec] = useState<Spec | null>(null)
  const [theme, setTheme] = useState<ThemeOverride>({})
  const [interactionChoice, setInteractionChoice] = useState<UiInteraction | null>(null)
  const [resultChoice, setResultChoice] = useState<UiResult | null>(null)
  const themeRef = useRef<ThemeOverride>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationKind, setGenerationKind] = useState<
    'build' | 'regenerate' | 'chat' | 'verify' | null
  >(null)
  const [harnessResults, setHarnessResults] = useState<UiHarnessCaseResult[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(true)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<BuilderChatMessage[]>([])
  const [chatAgentId, setChatAgentId] = useState<string | null>(null)
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const chatBottomRef = useRef<HTMLDivElement>(null)
  const chatInputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewContainerRef = useRef<HTMLDivElement>(null)
  const appPath = `/apps/${workspaceId}/${agentId}`
  const uiQuery = useAgentBuilderUi(workspaceId, agentId, Boolean(agentId))
  const resolvedSavedUi = uiQuery.data?.result ?? savedUi
  const [savedPath, setSavedPath] = useState<string | null>(resolvedSavedUi ? appPath : null)
  const autoTriggeredRef = useRef(false)
  const reopenHarnessRef = useRef(false)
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
    const curlText = joinDeployCurls({
      curlCommand: deployResult?.curlCommand,
      linkedWorkflows: deployResult?.linkedWorkflows,
    })
    if (curlText.trim()) {
      const lines = ['# Workflow API', '', '```bash', curlText.trim(), '```']
      if (deployResult?.responseBody?.trim()) {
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
      for (const linked of deployResult?.linkedWorkflows ?? []) {
        if (!linked.responseBody?.trim()) continue
        lines.push(
          '',
          `${linked.workflowName} sample response (HTTP ${linked.executeStatus ?? 'unknown'}):`,
          '```json',
          linked.responseBody.trim(),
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
    const { contract: binding } = bindingContractFromTestCases(
      uiCasesFromResult(testCasesResult, combinedPrdText),
      deployResult?.responseBody?.trim() || undefined
    )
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
    async (
      customInstructions?: string,
      options?: {
        rebuild?: boolean
        attachments?: RevisionAttachment[]
        uiOverride?: { interaction: UiInteraction; result: UiResult }
      }
    ) => {
      if (isGenerating || sessionPending) return
      if (!deployResult?.curlCommand.trim()) {
        setError('Deploy the workflow API before generating the UI.')
        return { ok: false as const, error: 'Deploy the workflow API before generating the UI.' }
      }
      if (
        (testCasesResult?.harness?.leftover.length ?? 0) > 0 ||
        Boolean(testCasesResult?.testCases.some((item) => caseFailedUnexpectedly(item)))
      ) {
        setError('Fix the failed test cases before generating the UI.')
        return {
          ok: false as const,
          error: 'Fix the failed test cases before generating the UI.',
        }
      }
      if (textHasWorkflowApi(combinedPrdText) && !actorEmail) {
        setError('A signed-in email is required to call this workflow.')
        return
      }
      const existingSpecSnapshot = isUsableSpec(spec) ? spec : null
      const previousThemeSnapshot: ThemeOverride = { ...themeRef.current }
      const trimmedInstructions = customInstructions?.trim() ?? ''
      const currentAttachments = options?.attachments ?? []
      const mergedAttachments = new Map<string, RevisionAttachment>()
      for (const attachment of [...priorRevisionAttachments(chatMessages), ...currentAttachments]) {
        mergedAttachments.set(attachment.key || attachment.url || attachment.name, attachment)
      }
      const attachments = [...mergedAttachments.values()].slice(-MAX_REVISION_ATTACHMENTS)
      const rebuild = options?.rebuild === true
      const isRevision = Boolean(
        existingSpecSnapshot && (trimmedInstructions || currentAttachments.length > 0) && !rebuild
      )
      const uiOverride = options?.uiOverride ?? {
        interaction: screenContract.interaction,
        result: screenContract.result,
      }

      // Never rebuild an existing UI without the user's change request — otherwise
      // the builder invents a new layout that ignores what they already have.
      if (
        existingSpecSnapshot &&
        !trimmedInstructions &&
        currentAttachments.length === 0 &&
        !rebuild
      ) {
        setError('Ask a question or describe a change, then send.')
        openChat()
        return {
          ok: false as const,
          error: 'Ask a question or describe a change, then send.',
        }
      }

      setGenerationKind(isRevision ? 'chat' : existingSpecSnapshot ? 'regenerate' : 'build')
      setIsGenerating(true)
      setError(null)
      setHarnessResults(null)
      reopenHarnessRef.current = true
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
          const endpoints = previewEndpoints(curls, actorEmail)
          if (endpoints) {
            store.update({ '/config': { endpoints } })
            inputFields = endpoints.flatMap((endpoint) => describeEndpoint(endpoint).inputFields)
          }
        } else {
          store.update({ '/config': { endpoints: [] } })
        }
        const testCases = uiCasesFromResult(testCasesResult, combinedPrdText)
        const { contract: bindingContract, selection } = bindingContractFromTestCases(
          testCases,
          deployResult?.responseBody?.trim() || undefined
        )
        inputFields = mergeInputFields(inputFields, inputFieldsFromTestCases(testCases))
        const inputContract = buildInputContract({ prdText: combinedPrdText, inputFields })
        const screenCheckContract = buildUiContract({
          prdText: combinedPrdText,
          bindingContract,
          uiOverride,
        })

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
          selection.samples[0] || deployResult?.responseBody?.trim() || undefined

        const basePayload: AppBuilderPayload = {
          prompt,
          prdText: combinedPrdText,
          workspaceId,
          uiOverride,
          ...(responseSample ? { responseSample } : {}),
          ...(testCases.length > 0 ? { testCases } : {}),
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
                    message: trimmedInstructions || 'See the attached files.',
                    history,
                    theme: themeRef.current,
                    previousSpec: existingSpecSnapshot,
                    attachments,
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

        if (isRevision && streamed.talk && existingSpecSnapshot) {
          restorePreviousUi()
          return {
            ok: true as const,
            reply: reply || 'Left the UI as it is.',
          }
        }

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
          if (themeChanged) {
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
          }
          return {
            ok: true as const,
            reply: reply || (themeChanged ? 'Updated the colors.' : 'Left the UI as it is.'),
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
          ...(isRevision ? [] : readUiScreenIssues(next, screenCheckContract)),
        ]
        let settled = settleSpec(streamed.spec, !isRevision)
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
              {
                ...basePayload,
                repair,
                ...(isRevision && existingSpecSnapshot
                  ? {
                      revision: {
                        message: trimmedInstructions || 'See the attached files.',
                        history,
                        theme: themeRef.current,
                        previousSpec: existingSpecSnapshot,
                        attachments: attachments.map((attachment) => ({
                          name: attachment.name,
                          type: attachment.type,
                          size: attachment.size,
                          url: attachment.url,
                          key: attachment.key,
                          text: attachment.text,
                        })),
                      },
                    }
                  : {}),
              },
              {
                onPatch: (partial) => setSpec(partial),
                onTheme: applyTheme,
              }
            )
            if (!isUsableSpec(repairedStream.spec)) break
            const repaired = settleSpec(repairedStream.spec, !isRevision)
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
        restoreChatHistory(store, agentId)

        const sourceCases = (cases: AgentBuilderTestCasesResult['testCases'] | undefined) =>
          (cases ?? []).map((sample) => ({
            title: sample.title,
            description: sample.description,
            inputPayload: sample.inputPayload,
            statusCode: sample.statusCode,
            outputBody: sample.outputBody,
            ...(sample.workflowId ? { workflowId: sample.workflowId } : {}),
          }))
        let uiCases = sourceCases(testCasesResult?.testCases)
        let liveResults: UiHarnessCaseResult[] = []
        let liveIssues: string[] = []
        if (uiCases.length > 0) {
          setGenerationKind('verify')
          let liveSpec = settled
          liveResults = await runUiHarnessPass({
            spec: liveSpec,
            cases: uiCases,
            store,
            setState,
            getPreview: () => previewContainerRef.current,
            resultPath: screenCheckContract.resultPath,
          })
          liveIssues = uiHarnessRepairIssues(liveResults)
          for (
            let attempt = 1;
            liveIssues.length > 0 && attempt <= MAX_UI_HARNESS_REPAIRS;
            attempt++
          ) {
            const repair: RepairRequest = {
              issues: liveIssues.slice(0, REPAIR_ISSUE_CAP),
              previousSpec: liveSpec,
            }
            try {
              const previousResults = liveResults
              const repairedStream = await streamAppBuilder(
                { ...basePayload, repair },
                {
                  onPatch: (partial) => setSpec(partial),
                  onTheme: applyTheme,
                }
              )
              if (!isUsableSpec(repairedStream.spec)) break
              const repaired = settleSpec(repairedStream.spec, !isRevision)
              if (issuesFor(repaired).length > 0) break
              liveSpec = repaired
              setSpec(repaired)
              const repairedState = (repaired as Spec & { state?: Record<string, unknown> }).state
              if (repairedState) seedStateFromSpec(store, repairedState, { overwrite: true })
              restoreChatHistory(store, agentId)
              liveResults = await runUiHarnessPass({
                spec: repaired,
                cases: uiCases,
                store,
                setState,
                getPreview: () => previewContainerRef.current,
                resultPath: screenCheckContract.resultPath,
              })
              const repairedLiveIssues = uiHarnessRepairIssues(liveResults)
              if (repairedLiveIssues.length < liveIssues.length) {
                liveIssues = repairedLiveIssues
                settled = repaired
                if (repairedStream.reply) reply = repairedStream.reply
              } else {
                setSpec(settled)
                liveSpec = settled
                liveResults = previousResults
                const settledStateRestore = (settled as Spec & { state?: Record<string, unknown> })
                  .state
                if (settledStateRestore) {
                  seedStateFromSpec(store, settledStateRestore, { overwrite: true })
                }
              }
            } catch {
              break
            }
          }
          if (liveResults.some((result) => result.apiFailed) && onRetestWorkflow) {
            const retested = await onRetestWorkflow()
            if (retested?.testCases.length) {
              uiCases = sourceCases(retested.testCases)
              liveResults = await runUiHarnessPass({
                spec: settled,
                cases: uiCases,
                store,
                setState,
                getPreview: () => previewContainerRef.current,
                resultPath: screenCheckContract.resultPath,
              })
              liveIssues = uiHarnessRepairIssues(liveResults)
            }
          }
          setHarnessResults(liveResults)
          if (liveIssues.length > 0) {
            setError(liveIssues[0] ?? 'The built page failed a live test case.')
          } else if (liveResults.some((result) => result.apiFailed)) {
            setError('A live page run failed because the workflow call failed.')
          }
        }

        const saved = await saveUi.mutateAsync({
          agentId,
          body: {
            workspaceId,
            // Spec from json-render has no index signature; the save contract uses zod .passthrough().
            spec: settled as SaveAgentBuilderUiBody['spec'],
            ...(Object.keys(themeRef.current).length > 0 ? { theme: themeRef.current } : {}),
            prompt: isRevision ? `${prompt}\n\nLatest edit:\n${trimmedInstructions}` : prompt,
            ...(liveResults.length > 0 ? { harnessResults: liveResults } : {}),
          },
        })
        if (saved.result) setSavedPath(appPath)
        if (liveIssues.length > 0 || liveResults.some((result) => result.apiFailed)) {
          return {
            ok: false as const,
            error: liveIssues[0] ?? 'A live page run failed because the workflow call failed.',
          }
        }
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
      deployResult?.curlCommand,
      deployResult?.responseBody,
      isGenerating,
      onRetestWorkflow,
      screenContract,
      setState,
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
      const endpoints = previewEndpoints(curls, actorEmail)
      if (endpoints) store.update({ '/config': { endpoints } })
    }
    const loaded = normalizeAuroraSpec(resolvedSavedUi.spec as Spec)
    setSpec(loaded)
    const loadedState = (loaded as Spec & { state?: Record<string, unknown> }).state
    if (loadedState) seedStateFromSpec(store, loadedState, { overwrite: true })
    restoreChatHistory(store, agentId)
    if (resolvedSavedUi.theme) {
      const savedTheme = resolvedSavedUi.theme as ThemeOverride
      themeRef.current = savedTheme
      setTheme(savedTheme)
    }
    if (resolvedSavedUi.harnessResults) setHarnessResults(resolvedSavedUi.harnessResults)
    setSavedPath(appPath)
  }, [actorEmail, agentId, appPath, combinedPrdText, isGenerating, resolvedSavedUi, spec, store])

  useEffect(() => {
    if (
      !autoGenerate ||
      sourcesLoading ||
      sessionPending ||
      uiQuery.isLoading ||
      autoTriggeredRef.current
    ) {
      return
    }
    autoTriggeredRef.current = true
    onAutoGenerateHandled?.()
    if (!isUsableSpec(spec) && !resolvedSavedUi) {
      void generateUi()
    }
  }, [
    autoGenerate,
    generateUi,
    onAutoGenerateHandled,
    resolvedSavedUi,
    sessionPending,
    sourcesLoading,
    spec,
    uiQuery.isLoading,
  ])

  useEffect(() => {
    if (!isUsableSpec(spec) || isGenerating || !deployResult?.curlCommand.trim()) return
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
  }, [deployResult?.curlCommand, deployResult?.linkedWorkflows, isGenerating, setState, spec, store])

  useEffect(() => {
    if (
      reopenHarnessRef.current ||
      autoGenerate ||
      isGenerating ||
      sourcesLoading ||
      sessionPending ||
      !isUsableSpec(spec) ||
      !deployResult?.curlCommand.trim() ||
      !testCasesResult?.testCases.length
    ) {
      return
    }
    reopenHarnessRef.current = true
    void (async () => {
      setIsGenerating(true)
      setGenerationKind('verify')
      setError(null)
      try {
        const results = await runUiHarnessPass({
          spec,
          cases: testCasesResult.testCases,
          store,
          setState,
          getPreview: () => previewContainerRef.current,
          resultPath: screenContract.resultPath,
        })
        let liveResults = results
        if (liveResults.some((result) => result.apiFailed) && onRetestWorkflow) {
          const retested = await onRetestWorkflow()
          if (retested?.testCases.length) {
            liveResults = await runUiHarnessPass({
              spec,
              cases: retested.testCases,
              store,
              setState,
              getPreview: () => previewContainerRef.current,
              resultPath: screenContract.resultPath,
            })
          }
        }
        setHarnessResults(liveResults)
        const issues = uiHarnessRepairIssues(liveResults)
        if (issues.length > 0) {
          setError(issues[0] ?? 'The built page failed a live test case.')
        } else if (liveResults.some((result) => result.apiFailed)) {
          setError('A live page run failed because the workflow call failed.')
        }
        if (isUsableSpec(spec)) {
          await saveUi.mutateAsync({
            agentId,
            body: {
              workspaceId,
              spec: spec as SaveAgentBuilderUiBody['spec'],
              ...(Object.keys(themeRef.current).length > 0 ? { theme: themeRef.current } : {}),
              harnessResults: liveResults,
            },
          })
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to run the UI cases.')
      } finally {
        setIsGenerating(false)
        setGenerationKind(null)
      }
    })()
  }, [
    agentId,
    autoGenerate,
    deployResult?.curlCommand,
    isGenerating,
    onRetestWorkflow,
    saveUi,
    screenContract.resultPath,
    sessionPending,
    sourcesLoading,
    spec,
    store,
    testCasesResult,
    workspaceId,
    setState,
  ])

  useEffect(() => {
    setAppBuilderWorkspaceId(workspaceId)
  }, [workspaceId])

  useEffect(() => {
    setChatMessages(readBuilderChat(agentId))
    setChatAgentId(agentId)
  }, [agentId])

  useEffect(() => {
    if (chatAgentId !== agentId) return
    writeBuilderChat(agentId, chatMessages)
  }, [agentId, chatAgentId, chatMessages])

  useEffect(() => {
    return store.subscribe(() => {
      writeChatHistory(agentId, store.getSnapshot())
    })
  }, [agentId, store])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages.length, isGenerating])

  const addChatFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || isGenerating || isUploading) return
    const room = MAX_REVISION_ATTACHMENTS - pendingAttachments.length
    if (room <= 0) return
    setIsUploading(true)
    try {
      const chosen = Array.from(files).slice(0, room)
      const next: PendingAttachment[] = []
      for (const file of chosen) {
        const uploaded = await uploadAppBuilderFiles([file])
        const match = uploaded[0]
        if (!match) continue
        next.push({ id: `${file.name}-${file.size}-${file.lastModified}`, file, uploaded: match })
      }
      if (next.length > 0) setPendingAttachments((prev) => [...prev, ...next])
      if (next.length < chosen.length) setError('Some files could not be uploaded.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSendChat = async () => {
    const trimmed = chatInput.trim()
    if (
      (!trimmed && pendingAttachments.length === 0) ||
      isGenerating ||
      sessionPending ||
      isUploading
    )
      return
    const sending = pendingAttachments
    const attachments = await Promise.all(
      sending.map((item) => prepareRevisionAttachment(item.file, item.uploaded))
    )
    const names = sending.map((item) => item.uploaded.name)
    const text = [trimmed, names.length > 0 ? `Attached: ${names.join(', ')}` : '']
      .filter(Boolean)
      .join('\n')
    setChatInput('')
    setChatMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
        attachments: sending.map((item) => ({
          name: item.uploaded.name,
          url: item.uploaded.url,
          type: item.uploaded.type,
          key: item.uploaded.key,
          size: item.uploaded.size,
        })),
      },
    ])

    const result = await generateUi(trimmed, { attachments })
    if (result?.ok) {
      setPendingAttachments([])
      setChatMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: result.reply || 'Left the UI as it is.',
        },
      ])
    } else if (result && !result.ok) {
      setChatInput(trimmed)
      setChatMessages((prev) => [
        ...prev.slice(0, -1),
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: result.error,
        },
      ])
    } else {
      setChatInput(trimmed)
      setChatMessages((prev) => prev.slice(0, -1))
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
          {isGenerating && generationKind !== 'chat' ? (
            <Button variant='primary' disabled className='gap-1.5'>
              <Loader className='size-[14px] animate-spin' />
              {generationKind === 'verify'
                ? 'Checking UI...'
                : generationKind === 'regenerate'
                  ? 'Regenerating UI...'
                  : 'Building UI...'}
            </Button>
          ) : isUsableSpec(spec) || chatMessages.length > 0 ? (
            <>
              {isUsableSpec(spec) ? (
                <Button
                  variant='outline'
                  size='sm'
                  disabled={sourcesLoading || sessionPending || isGenerating}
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
              disabled={
                sourcesLoading ||
                sessionPending ||
                !deployResult?.curlCommand.trim() ||
                (testCasesResult?.harness?.leftover.length ?? 0) > 0 ||
                Boolean(testCasesResult?.testCases.some((item) => caseFailedUnexpectedly(item)))
              }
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
            onInteraction={(value) => {
              setInteractionChoice(value)
              if (isUsableSpec(spec)) {
                void generateUi(undefined, {
                  rebuild: true,
                  uiOverride: { interaction: value, result: screenContract.result },
                })
              }
            }}
            onResult={(value) => {
              setResultChoice(value)
              if (isUsableSpec(spec)) {
                void generateUi(undefined, {
                  rebuild: true,
                  uiOverride: { interaction: screenContract.interaction, result: value },
                })
              }
            }}
          />
        </div>
      ) : null}

      {staleFromStep && isUsableSpec(spec) ? (
        <div className='shrink-0 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3 text-[var(--text-primary)] text-small'>
          {staleStepMessage(staleFromStep)}
        </div>
      ) : null}

      {harnessResults && harnessResults.length > 0 ? (
        <div className='flex shrink-0 flex-wrap gap-2 border-[var(--border)] border-b px-6 py-3'>
          {harnessResults.map((result) => (
            <span
              key={result.title}
              className='rounded-full border border-[var(--border)] bg-[var(--surface-5)] px-2 py-0.5 font-medium text-[var(--text-secondary)] text-caption'
            >
              {result.title}: {result.passed ? 'Passed' : 'Failed'}
            </span>
          ))}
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
                  <p>• &ldquo;What does this screen show?&rdquo;</p>
                </div>
              ) : (
                <div className='flex flex-col gap-3'>
                  {chatMessages.map((msg) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className='flex justify-end'>
                        <div className='max-w-[85%] rounded-2xl rounded-br-md bg-[var(--surface-5)] px-3.5 py-2.5 text-[var(--text-primary)] text-caption leading-relaxed'>
                          <p className='whitespace-pre-wrap'>{msg.text}</p>
                          {msg.attachments && msg.attachments.length > 0 ? (
                            <div className='mt-2 flex flex-wrap gap-1.5'>
                              {msg.attachments.map((attachment) =>
                                attachment.url && attachment.type?.startsWith('image/') ? (
                                  <img
                                    key={`${attachment.name}-${attachment.url}`}
                                    src={attachment.url}
                                    alt={attachment.name}
                                    className='h-16 w-16 rounded-md object-cover'
                                  />
                                ) : (
                                  <span
                                    key={`${attachment.name}-${attachment.url ?? ''}`}
                                    className='rounded-md border border-[var(--border)] px-2 py-1'
                                  >
                                    {attachment.name}
                                  </span>
                                )
                              )}
                            </div>
                          ) : null}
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
                      <span>Working...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>
              )}
            </div>

            <div className='shrink-0 border-[var(--border)] border-t p-3'>
              {pendingAttachments.length > 0 ? (
                <div className='mb-2 flex flex-wrap gap-1.5'>
                  {pendingAttachments.map((item) => (
                    <span
                      key={item.id}
                      className='flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-5)] px-2 py-1 text-[var(--text-primary)] text-caption'
                    >
                      <span className='max-w-[10rem] truncate'>{item.uploaded.name}</span>
                      <button
                        type='button'
                        aria-label={`Remove ${item.uploaded.name}`}
                        onClick={() =>
                          setPendingAttachments((prev) =>
                            prev.filter((entry) => entry.id !== item.id)
                          )
                        }
                        className='text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      >
                        <X className='size-3' />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <div className='flex items-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 transition-colors focus-within:border-[var(--text-muted)]'>
                <input
                  ref={fileInputRef}
                  type='file'
                  multiple
                  className='hidden'
                  onChange={(event) => void addChatFiles(event.target.files)}
                />
                <button
                  type='button'
                  disabled={
                    isGenerating ||
                    isUploading ||
                    pendingAttachments.length >= MAX_REVISION_ATTACHMENTS
                  }
                  onClick={() => fileInputRef.current?.click()}
                  aria-label='Attach files'
                  className='flex shrink-0 items-center rounded-lg px-2 py-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <Paperclip className='size-3.5' />
                </button>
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
                  placeholder='Ask or describe a change...'
                  rows={5}
                  disabled={isGenerating}
                  className='min-w-0 flex-1 resize-none bg-transparent px-1 py-0.5 text-[var(--text-primary)] text-caption leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none'
                />
                <button
                  type='button'
                  disabled={
                    (!chatInput.trim() && pendingAttachments.length === 0) ||
                    isGenerating ||
                    sessionPending ||
                    isUploading
                  }
                  onClick={() => void handleSendChat()}
                  aria-label='Send'
                  className={cn(
                    'flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-caption transition-colors',
                    (chatInput.trim() || pendingAttachments.length > 0) &&
                      !isGenerating &&
                      !sessionPending &&
                      !isUploading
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
                    <Renderer
                      spec={spec}
                      registry={registry}
                      loading={
                        isGenerating && generationKind !== 'chat' && generationKind !== 'verify'
                      }
                    />
                  </JSONUIProvider>
                </div>
              </AuroraSpecFrame>
              {isGenerating && generationKind !== 'chat' && generationKind !== 'verify' ? (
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
