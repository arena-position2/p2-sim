'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  autoFixSpec,
  createSpecStreamCompiler,
  createStateStore,
  type Spec,
} from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { Button, Loader } from '@sim/emcn'
import { Sparkles } from '@sim/emcn/icons'
import type {
  AgentBuilderUiResult,
  SaveAgentBuilderUiBody,
} from '@/lib/api/contracts/agent-builder'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  asRecord,
  parseWorkflowCurls,
  replaceSimEmailInText,
  splitCurlText,
  textHasWorkflowApi,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE } from '@/lib/app-builder/defaults'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import { readRevisionLine, type ThemeOverride } from '@/lib/app-builder/revise'
import { dedupeSharedChildren } from '@/lib/app-builder/spec-check'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import type { AgentBuilderTestCasesResult } from '@/app/workspace/[workspaceId]/agent-builder/test-step'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import { useSaveAgentBuilderUi } from '@/hooks/queries/agent-builder'

interface DeployResultSummary {
  apiKeyName?: string
  curlCommand: string
  executeStatus: number
  responseBody: string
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
  onAutoGenerateHandled?: () => void
}

async function readErrorMessage(res: Response): Promise<string> {
  const body: unknown = await res.json().catch(() => null)
  const error = asRecord(body).error
  return typeof error === 'string' ? error : `Request failed with status ${res.status}`
}

function settleSpec(spec: Spec): Spec {
  const { spec: fixed } = autoFixSpec(spec, { lossy: false })
  const { spec: deduped } = dedupeSharedChildren(fixed)
  return deduped
}

function isUsableSpec(spec: Spec | null): spec is Spec {
  return Boolean(spec?.root && spec.elements && Object.keys(spec.elements).length > 0)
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
  onAutoGenerateHandled,
}: UiStepProps) {
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const [spec, setSpec] = useState<Spec | null>(null)
  const [theme, setTheme] = useState<ThemeOverride>({})
  const themeRef = useRef<ThemeOverride>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const appPath = `/workspace/${workspaceId}/agent-builder/${agentId}/app`
  const [savedPath, setSavedPath] = useState<string | null>(savedUi ? appPath : null)
  const autoTriggeredRef = useRef(false)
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

  const generateUi = useCallback(async () => {
    if (isGenerating || sessionPending) return
    if (textHasWorkflowApi(combinedPrdText) && !actorEmail) {
      setError('A signed-in email is required to call this workflow.')
      return
    }
    setIsGenerating(true)
    setError(null)
    setSpec(null)
    themeRef.current = {}
    setTheme({})

    try {
      const { curls } = splitCurlText(combinedPrdText)
      if (curls.trim()) {
        const parsed = parseWorkflowCurls(curls)
        if (parsed.ok) {
          store.update({ '/config': { endpoints: parsed.endpoints } })
        }
      } else {
        store.update({ '/config': { endpoints: [] } })
      }

      const prompt = [
        `Build an interactive web application UI for "${agentName || 'this agent'}".`,
        agentGoal ? `Goal: ${agentGoal}` : '',
      ]
        .filter(Boolean)
        .join(' ')

      // boundary-raw-fetch: /api/app-builder returns a streaming plain-text json-render patch stream
      const response = await fetch('/api/app-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          prdText: combinedPrdText,
        }),
      })

      if (!response.ok || !response.body) {
        throw new Error(await readErrorMessage(response))
      }

      const compiler = createSpecStreamCompiler<Spec>({ root: '', elements: {} })
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      const processHeaders = (text: string) => {
        buffer += text
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          const header = readRevisionLine(line)
          if (header?.kind === 'theme') {
            themeRef.current = header.theme
            setTheme(header.theme)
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
            setSpec({ ...result, elements: result.elements ?? {} })
          }
        }
        if (done) {
          const tail = decoder.decode()
          if (tail) {
            processHeaders(tail)
            const { result, newPatches } = compiler.push(tail)
            if (newPatches.length > 0) {
              setSpec({ ...result, elements: result.elements ?? {} })
            }
          }
          break
        }
      }

      if (buffer.trim()) {
        const header = readRevisionLine(buffer)
        if (header?.kind === 'theme') {
          themeRef.current = header.theme
          setTheme(header.theme)
        }
      }

      const finalSpec = compiler.getResult()
      if (!isUsableSpec(finalSpec)) {
        throw new Error('No renderable UI was returned by the app builder.')
      }
      const settled = settleSpec(finalSpec)
      setSpec(settled)
      const saved = await saveUi.mutateAsync({
        agentId,
        body: {
          workspaceId,
          // Spec from json-render has no index signature; the save contract uses zod .passthrough().
          spec: settled as SaveAgentBuilderUiBody['spec'],
          ...(Object.keys(themeRef.current).length > 0 ? { theme: themeRef.current } : {}),
          prompt,
        },
      })
      if (saved.result) setSavedPath(appPath)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate UI')
    } finally {
      setIsGenerating(false)
    }
  }, [
    actorEmail,
    agentGoal,
    agentId,
    agentName,
    appPath,
    combinedPrdText,
    isGenerating,
    saveUi,
    sessionPending,
    store,
    workspaceId,
  ])

  useEffect(() => {
    if (autoGenerate || spec || isGenerating || !savedUi) return
    setSpec(savedUi.spec as Spec)
    if (savedUi.theme) {
      const savedTheme = savedUi.theme as ThemeOverride
      themeRef.current = savedTheme
      setTheme(savedTheme)
    }
    setSavedPath(appPath)
  }, [agentId, appPath, autoGenerate, isGenerating, savedUi, spec, workspaceId])

  useEffect(() => {
    if (!autoGenerate || sourcesLoading || sessionPending || autoTriggeredRef.current) return
    autoTriggeredRef.current = true
    onAutoGenerateHandled?.()
    void generateUi()
  }, [autoGenerate, generateUi, onAutoGenerateHandled, sessionPending, sourcesLoading])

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

        <Button
          variant='primary'
          disabled={isGenerating || sourcesLoading || sessionPending}
          onClick={() => void generateUi()}
          className='shrink-0 gap-1.5'
        >
          {isGenerating ? (
            <>
              <Loader className='size-[14px] animate-spin' />
              Generating UI...
            </>
          ) : (
            <>
              <Sparkles className='size-[14px]' />
              {spec ? 'Regenerate UI' : 'Generate UI'}
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3'>
          <p className='text-[var(--text-error)] text-small'>{error}</p>
          <Button variant='primary' onClick={() => void generateUi()} className='shrink-0'>
            Retry
          </Button>
        </div>
      )}

      <div className='min-h-0 flex-1 overflow-y-auto'>
        {(sourcesLoading || sessionPending) && !isUsableSpec(spec) ? (
          <div className='flex h-full min-h-[320px] items-center justify-center gap-3 px-6'>
            <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
            <span className='text-[var(--text-primary)] text-small'>
              Loading the PRD and workflow API...
            </span>
          </div>
        ) : isGenerating && !isUsableSpec(spec) ? (
          <div className='flex h-full min-h-[320px] items-center justify-center gap-3 px-6'>
            <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
            <span className='text-[var(--text-primary)] text-small'>
              Generating interactive UI from your PRD, API, and test docs...
            </span>
          </div>
        ) : isUsableSpec(spec) ? (
          <AuroraSpecFrame theme={theme}>
            {savedPath ? (
              <div className='mb-4 flex justify-end'>
                <a
                  href={savedPath}
                  className='text-[13px] text-[var(--aurora-accent)] underline-offset-2 hover:underline'
                >
                  Open app
                </a>
              </div>
            ) : null}
            <JSONUIProvider
              registry={registry}
              store={store}
              handlers={actionHandlers}
              functions={auroraComputedFunctions}
            >
              <Renderer spec={spec} registry={registry} loading={isGenerating} />
            </JSONUIProvider>
          </AuroraSpecFrame>
        ) : (
          <div className='flex h-full min-h-[320px] items-center justify-center px-6'>
            <p className='text-[var(--text-muted)] text-small'>
              Click Generate UI to create your interactive agent interface.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
