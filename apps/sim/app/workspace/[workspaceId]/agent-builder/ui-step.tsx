'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, ChipButtonGroup, ChipButtonGroupItem, cn, Loader } from '@sim/emcn'
import { ArrowUp, MessageSquareText, Sparkles } from '@sim/emcn/icons'
import { getErrorMessage } from '@sim/utils/errors'
import { formatResponseMappingMarkdown } from '@/lib/agent-builder/response-mapping'
import {
  DEFAULT_UI_AGENT_PROVIDER,
  isUiAgentProvider,
  type UiAgentProvider,
} from '@/lib/agent-builder/ui-codegen/provider'
import {
  type AgentDeploySummary,
  agentWorkflowApis,
  endpointsFromText,
  workflowApisCurlText,
} from '@/lib/agent-builder/workflow-apis'
import type { AgentBuilderUiResult } from '@/lib/api/contracts/agent-builder'
import { replaceSimEmailInText, textHasWorkflowApi } from '@/lib/app-builder/curl'
import { useSession } from '@/lib/auth/client'
import { CodeAppFrame } from '@/app/workspace/[workspaceId]/agent-builder/code-app-frame'
import type { AgentBuilderTestCasesResult } from '@/app/workspace/[workspaceId]/agent-builder/test-step'
import { useAgentBuilderUi, useGenerateAgentBuilderUiCode } from '@/hooks/queries/agent-builder'

interface DeployResultSummary extends AgentDeploySummary {
  apiKeyName?: string
  executeStatus: number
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

const MAX_PROGRESS_LINES = 200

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
  const [codeHtml, setCodeHtml] = useState<string | null>(null)
  const [codeProgress, setCodeProgress] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [uiProvider, setUiProvider] = useState<UiAgentProvider>(DEFAULT_UI_AGENT_PROVIDER)
  const [error, setError] = useState<string | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(true)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; text: string }>
  >([])
  const chatBottomRef = useRef<HTMLDivElement>(null)
  const chatInputRef = useRef<HTMLTextAreaElement>(null)
  const codeAbortRef = useRef<AbortController | null>(null)
  const autoTriggeredRef = useRef(false)

  const appPath = `/workspace/${workspaceId}/agent-builder/${agentId}/app`
  const uiQuery = useAgentBuilderUi(workspaceId, agentId, Boolean(agentId))
  const resolvedSavedUi = uiQuery.data?.result ?? savedUi
  const savedCodeUi = resolvedSavedUi?.kind === 'code' ? resolvedSavedUi : null
  const [savedPath, setSavedPath] = useState<string | null>(savedCodeUi ? appPath : null)
  const generateCode = useGenerateAgentBuilderUiCode()
  const { data: session, isPending: sessionPending } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''

  const combinedPrdText = useMemo(() => {
    const sections: string[] = []
    if (prdContent?.trim()) {
      sections.push(`# Agent PRD\n\n${prdContent.trim()}`)
    }
    const apis = agentWorkflowApis(agentName, deployResult)
    if (apis.length > 0) {
      const lines = ['# Workflow APIs', '', workflowApisCurlText(apis)]
      for (const api of apis) {
        if (!api.responseBody.trim()) continue
        lines.push('', `## ${api.name}`)
        const mapping = formatResponseMappingMarkdown(api.responseBody)
        if (mapping) lines.push('', mapping)
        lines.push(
          '',
          `Sample Response (HTTP ${api.executeStatus ?? 'unknown'}):`,
          '```json',
          api.responseBody.trim(),
          '```'
        )
      }
      sections.push(lines.join('\n'))
    }
    if (testCasesResult?.docContent?.trim()) {
      sections.push(`# Test Cases\n\n${testCasesResult.docContent.trim()}`)
    }
    return replaceSimEmailInText(sections.join('\n\n---\n\n'), actorEmail)
  }, [actorEmail, agentName, deployResult, prdContent, testCasesResult])

  const codeEndpoints = useMemo(() => endpointsFromText(combinedPrdText), [combinedPrdText])
  const hasUi = Boolean(codeHtml)

  const openChat = useCallback(() => {
    setIsChatOpen(true)
    setError(null)
    requestAnimationFrame(() => {
      chatInputRef.current?.focus()
    })
  }, [])

  useEffect(() => () => codeAbortRef.current?.abort(), [])

  const generateUi = useCallback(
    async (customInstructions?: string) => {
      if (isGenerating || sessionPending) return
      if (textHasWorkflowApi(combinedPrdText) && !actorEmail) {
        setError('A signed-in email is required to call this workflow.')
        return
      }
      const instructions = customInstructions?.trim() ?? ''
      const prompt = [
        `Build an interactive web application UI for "${agentName || 'this agent'}".`,
        agentGoal ? `Goal: ${agentGoal}` : '',
      ]
        .filter(Boolean)
        .join('\n')

      const controller = new AbortController()
      codeAbortRef.current = controller
      setIsGenerating(true)
      setError(null)
      setCodeProgress([])
      try {
        const result = await generateCode.mutateAsync({
          agentId,
          body: {
            workspaceId,
            prompt,
            prdText: combinedPrdText,
            provider: uiProvider,
            ...(instructions ? { instructions } : {}),
          },
          onProgress: (text) =>
            setCodeProgress((prev) => [...prev.slice(-(MAX_PROGRESS_LINES - 1)), text]),
          signal: controller.signal,
        })
        setCodeHtml(result.html)
        setSavedPath(appPath)
        return {
          ok: true as const,
          reply: instructions ? 'Rebuilt the app with your changes.' : undefined,
        }
      } catch (err) {
        const message = getErrorMessage(err, 'Failed to build the UI')
        if (!controller.signal.aborted) setError(message)
        return { ok: false as const, error: message }
      } finally {
        if (codeAbortRef.current === controller) codeAbortRef.current = null
        setIsGenerating(false)
      }
    },
    [
      actorEmail,
      agentGoal,
      agentId,
      agentName,
      appPath,
      combinedPrdText,
      generateCode,
      isGenerating,
      sessionPending,
      uiProvider,
      workspaceId,
    ]
  )

  useEffect(() => {
    if (isGenerating || !savedCodeUi) return
    setCodeHtml((current) => current ?? savedCodeUi.html)
    setSavedPath(appPath)
  }, [appPath, isGenerating, savedCodeUi])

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
    if (savedCodeUi) return
    void generateUi()
  }, [
    autoGenerate,
    generateUi,
    onAutoGenerateHandled,
    savedCodeUi,
    sessionPending,
    sourcesLoading,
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
          <ChipButtonGroup
            value={uiProvider}
            onValueChange={(value) => {
              if (isUiAgentProvider(value)) setUiProvider(value)
            }}
            disabled={isGenerating}
            size='compact'
          >
            <ChipButtonGroupItem value='gemini'>Gemini</ChipButtonGroupItem>
            <ChipButtonGroupItem value='claude'>Claude</ChipButtonGroupItem>
          </ChipButtonGroup>
          {hasUi || chatMessages.length > 0 ? (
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
          ) : (
            <Button
              variant='primary'
              disabled={isGenerating || sourcesLoading || sessionPending}
              onClick={() => void generateUi()}
              className='gap-1.5'
            >
              {isGenerating ? (
                <>
                  <Loader className='size-[14px] animate-spin' />
                  Generating UI...
                </>
              ) : (
                <>
                  <Sparkles className='size-[14px]' />
                  Generate UI
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3'>
          <p className='text-[var(--text-error)] text-small'>{error}</p>
          <Button
            variant='primary'
            onClick={() => {
              if (hasUi || chatMessages.length > 0) {
                openChat()
              } else {
                void generateUi()
              }
            }}
            className='shrink-0'
          >
            {hasUi || chatMessages.length > 0 ? 'Describe changes' : 'Retry'}
          </Button>
        </div>
      )}

      <div className='flex min-h-0 flex-1 overflow-hidden'>
        {isChatOpen && (hasUi || chatMessages.length > 0) && (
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

        <div className='flex min-h-0 flex-1 flex-col'>
          {(sourcesLoading || sessionPending) && !codeHtml ? (
            <div className='flex h-full min-h-[320px] items-center justify-center gap-3 px-6'>
              <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
              <span className='text-[var(--text-primary)] text-small'>
                Loading the PRD and workflow API...
              </span>
            </div>
          ) : isGenerating ? (
            <div className='flex h-full min-h-[320px] items-center justify-center px-6'>
              <div className='flex w-full max-w-lg flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-4'>
                <div className='flex items-center gap-2 text-[var(--text-primary)] text-small'>
                  <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
                  {uiProvider === 'gemini' ? 'Gemini CLI' : 'Claude Code'} is building your app.
                  This takes a few minutes.
                </div>
                <ul className='flex max-h-[280px] flex-col gap-1 overflow-y-auto text-[var(--text-muted)] text-caption'>
                  {codeProgress.slice(-12).map((line, index) => (
                    <li key={`${codeProgress.length}-${index}`} className='truncate'>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : codeHtml ? (
            <>
              {savedPath ? (
                <div className='flex shrink-0 justify-end border-[var(--border)] border-b px-4 py-2'>
                  <a
                    href={savedPath}
                    className='text-[var(--text-secondary)] text-small underline-offset-2 hover:underline'
                  >
                    Open app
                  </a>
                </div>
              ) : null}
              <CodeAppFrame
                html={codeHtml}
                endpoints={codeEndpoints}
                actorEmail={actorEmail}
                className='min-h-0 flex-1'
              />
            </>
          ) : (
            <div className='flex h-full min-h-[320px] items-center justify-center px-6'>
              <p className='text-[var(--text-muted)] text-small'>
                Click Generate UI to build your agent app.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
