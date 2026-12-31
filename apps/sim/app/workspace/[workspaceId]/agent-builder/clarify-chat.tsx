'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { ArrowUp, Check, ChevronRight, Sparkles } from '@sim/emcn/icons'
import { useQueryClient } from '@tanstack/react-query'
import {
  checklistExamplesComplete,
  checklistNeedsExamplesForm,
  onlyDefaultsRemain,
  type RequirementGap,
  type RequirementsChecklist,
  realValueSpecFromChecklist,
  requirementGaps,
} from '@/lib/agent-builder/requirements'
import type { AgentBuilderStaleStep } from '@/lib/agent-builder/stale-step'
import { ClarifyExamplesForm } from '@/app/workspace/[workspaceId]/agent-builder/clarify-examples-form'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import { useAgentBuilderChat, useAgentBuilderTestCases } from '@/hooks/queries/agent-builder'

interface ClarifyChatProps {
  workspaceId: string
  agentId: string
  agentName: string
  agentGoal: string
  shouldAutoStart: boolean
  isGeneratingPrd?: boolean
  hasPrd?: boolean
  workflowId?: string | null
  staleFromStep?: AgentBuilderStaleStep | null
  /** Later steps and the canvas stay closed until every required tool is connected. */
  toolsReady?: boolean
  onAutoStartHandled: () => void
  onGeneratePrd: (acceptDefaults?: boolean) => void
  onContinueToTools: () => void
  isRecalculatingTools?: boolean
  onRecalculateTools: () => void
  onContinueToAgent: () => void
  onUpdateWorkflow: () => void
  onContinueToTest: () => void
  onRegenerateUi: () => void
  onOpenWorkflow: (workflowId: string) => void
  onPrdUpdated?: (updated: { prdPath: string; fileName: string; content: string }) => void
}

interface ChatMessageItem {
  id: string
  role: 'user' | 'assistant'
  text: string
  thinking?: string
  questions?: string[]
  readyForPrd?: boolean
}

function renderInlineFormatted(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g)
  return parts.map((part, partIdx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={partIdx} className='font-semibold text-[var(--text-primary)]'>
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={partIdx}
          className='rounded bg-[var(--surface-5)] px-1 py-0.5 font-mono text-[var(--text-primary)] text-caption'
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={partIdx} className='italic'>
          {part.slice(1, -1)}
        </em>
      )
    }
    return <span key={partIdx}>{part}</span>
  })
}

function cleanChatText(text: string): string {
  return text
    .replaceAll('[READY_FOR_PRD]', '')
    .replace(/<UPDATED_PRD>[\s\S]*?(?:<\/UPDATED_PRD>|$)/gi, '')
    .replace(/<\/?UPDATED_PRD>/gi, '')
    .replace(/<UPDATED_SPEC>[\s\S]*?(?:<\/UPDATED_SPEC>|$)/gi, '')
    .replace(/<\/?UPDATED_SPEC>/gi, '')
    .trim()
}

function stillOpenMessage(params: {
  openItems: RequirementGap[]
  defaultsOnly: boolean
  examplesMissing: boolean
  formOpen: boolean
  needsForm: boolean
  fieldLabels: string[]
}): string {
  const nextDetail = params.openItems.find((item) => item.id !== 'examples')
  if (nextDetail) return `Answer in chat: ${nextDetail.label}.`
  if (params.examplesMissing) {
    if (params.formOpen) return 'Fill the example runs on the form.'
    if (params.needsForm) return 'Fill the example runs on the form, or click Use a form.'
    const fields =
      params.fieldLabels.length > 0
        ? `${params.fieldLabels.join(', ')}, and the expected result`
        : 'two sample runs and what a good result looks like'
    return `Give two sample runs in chat: ${fields}.`
  }
  if (params.defaultsOnly) {
    return 'These remaining items have defaults you can accept, or answer them in chat.'
  }
  return 'Answer the remaining details in chat.'
}

function renderFormattedText(text: string) {
  const clean = cleanChatText(text)
  const lines = clean.split('\n')

  return lines.map((line, index) => {
    const trimmed = line.trim()
    if (!trimmed) {
      return <span key={index} className='block h-2' />
    }
    if (trimmed.startsWith('### ')) {
      return (
        <span
          key={index}
          className={cn('block font-semibold text-[var(--text-primary)]', index > 0 && 'mt-2')}
        >
          {renderInlineFormatted(trimmed.slice(4))}
        </span>
      )
    }
    if (trimmed.startsWith('## ')) {
      return (
        <span
          key={index}
          className={cn(
            'block font-semibold text-[var(--text-primary)] text-small',
            index > 0 && 'mt-2'
          )}
        >
          {renderInlineFormatted(trimmed.slice(3))}
        </span>
      )
    }
    if (trimmed.startsWith('# ')) {
      return (
        <span
          key={index}
          className={cn(
            'block font-semibold text-[var(--text-primary)] text-base',
            index > 0 && 'mt-2'
          )}
        >
          {renderInlineFormatted(trimmed.slice(2))}
        </span>
      )
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <span key={index} className={cn('flex items-start gap-2', index > 0 && 'mt-1')}>
          <span className='mt-2 size-1 shrink-0 rounded-full bg-[var(--text-muted)]' />
          <span>{renderInlineFormatted(trimmed.slice(2))}</span>
        </span>
      )
    }
    const numbered = /^(\d+)\.\s+(.*)$/.exec(trimmed)
    if (numbered) {
      return (
        <span key={index} className={cn('flex items-start gap-2', index > 0 && 'mt-1')}>
          <span className='shrink-0 font-medium text-[var(--text-muted)]'>{numbered[1]}.</span>
          <span>{renderInlineFormatted(numbered[2])}</span>
        </span>
      )
    }
    return (
      <span key={index} className={cn(index > 0 && 'mt-1 block')}>
        {renderInlineFormatted(trimmed)}
      </span>
    )
  })
}

export function ClarifyChat({
  workspaceId,
  agentId,
  agentName,
  agentGoal,
  shouldAutoStart,
  isGeneratingPrd = false,
  hasPrd = false,
  workflowId = null,
  staleFromStep = null,
  toolsReady = false,
  onAutoStartHandled,
  onGeneratePrd,
  onContinueToTools,
  isRecalculatingTools = false,
  onRecalculateTools,
  onContinueToAgent,
  onUpdateWorkflow,
  onContinueToTest,
  onRegenerateUi,
  onOpenWorkflow,
  onPrdUpdated,
}: ClarifyChatProps) {
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const [localMessages, setLocalMessages] = useState<ChatMessageItem[]>([])
  const [streamingText, setStreamingText] = useState('')
  const [streamingThinking, setStreamingThinking] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamError, setStreamError] = useState<string | null>(null)
  const [readyForPrd, setReadyForPrd] = useState(false)
  const [userRequestedForm, setUserRequestedForm] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const autoStartedRef = useRef(false)
  const hydratedAgentRef = useRef<string | null>(null)
  const hadConversationRef = useRef(false)

  const chatQuery = useAgentBuilderChat(workspaceId, agentId)
  const testCasesQuery = useAgentBuilderTestCases(workspaceId, agentId)

  useEffect(() => {
    if (!chatQuery.data || isStreaming) return
    if (hydratedAgentRef.current !== agentId) {
      hydratedAgentRef.current = agentId
      hadConversationRef.current = Boolean(chatQuery.data.conversationId)
      setLocalMessages(
        chatQuery.data.messages.map((m) => ({
          id: m.id,
          role: m.role,
          text: m.text,
          thinking: m.thinking,
          questions: m.questions,
          readyForPrd: m.readyForPrd,
        }))
      )
    }
    setReadyForPrd(chatQuery.data.readyForPrd)
  }, [agentId, chatQuery.data, isStreaming])

  const sendStreamingMessage = useCallback(
    async (userMessage?: string) => {
      if (isStreaming) return
      hydratedAgentRef.current = agentId
      setStreamError(null)
      setIsStreaming(true)
      setStreamingText('')
      setStreamingThinking('')

      const displayQuery =
        userMessage?.trim() || `I want to build an agent named "${agentName}". Goal: ${agentGoal}`
      const userMsgId = `user-${Date.now()}`
      const userMsgItem: ChatMessageItem = {
        id: userMsgId,
        role: 'user',
        text: displayQuery,
      }

      setLocalMessages((prev) => [...prev, userMsgItem])

      try {
        // boundary-raw-fetch: streaming SSE response from agent-builder chat endpoint
        const response = await fetch(`/api/agent-builder/${agentId}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workspaceId,
            ...(userMessage ? { message: userMessage } : {}),
          }),
        })

        if (!response.ok || !response.body) {
          throw new Error(`Request failed (${response.status})`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let fullText = ''
        let fullThinking = ''
        let finalReady = false
        let finalRequirements = chatQuery.data?.requirements ?? null
        let examplesRecap: string | undefined
        let resolvedConversationId: string | null = null
        let resolvedStage = 'CONVERSATION_STARTED'

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const events = buffer.split('\n\n')
          buffer = events.pop() ?? ''

          for (const rawEvent of events) {
            const line = rawEvent.trim()
            if (!line.startsWith('data:')) continue
            const jsonStr = line.slice(5).trim()
            if (!jsonStr) continue

            const event = JSON.parse(jsonStr) as {
              type: string
              content?: string
              text?: string
              thinking?: string
              readyForPrd?: boolean
              conversationId?: string
              currentStage?: string
              message?: string
              updatedPrd?: { prdPath: string; fileName: string; content: string }
              requirements?: RequirementsChecklist
              recap?: string
            }

            if (event.type === 'meta') {
              if (event.conversationId) resolvedConversationId = event.conversationId
              if (event.currentStage) resolvedStage = event.currentStage
            } else if (event.type === 'thinking' && event.content) {
              fullThinking += event.content
              setStreamingThinking(fullThinking)
            } else if (event.type === 'text' && event.content) {
              fullText += event.content
              setStreamingText(fullText)
            } else if (event.type === 'done') {
              fullText = event.text ?? fullText
              fullThinking = event.thinking ?? fullThinking
              finalReady = Boolean(event.readyForPrd)
              if (event.requirements) finalRequirements = event.requirements
              if (event.recap) examplesRecap = event.recap
              if (event.conversationId) resolvedConversationId = event.conversationId
              if (event.currentStage) resolvedStage = event.currentStage
              if (event.updatedPrd) onPrdUpdated?.(event.updatedPrd)
            } else if (event.type === 'error') {
              throw new Error(event.message || 'Streaming failed')
            }
          }
        }

        const cleanFinal = cleanChatText(fullText)
        const cleanThinking = fullThinking.trim() || undefined
        const assistantMsgItem: ChatMessageItem = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: cleanFinal,
          thinking: cleanThinking,
          readyForPrd: finalReady,
        }

        setLocalMessages((prev) => {
          const next = [
            ...prev,
            assistantMsgItem,
            ...(examplesRecap
              ? [
                  {
                    id: `examples-recap-${Date.now()}`,
                    role: 'assistant' as const,
                    text: examplesRecap,
                  },
                ]
              : []),
          ]
          const nowIso = new Date().toISOString()
          queryClient.setQueryData(['agent-builder', 'chat', workspaceId, agentId], {
            conversationId: resolvedConversationId ?? chatQuery.data?.conversationId ?? null,
            currentStage: resolvedStage,
            readyForPrd: finalReady,
            requirements: finalRequirements,
            messages: next.map((m) => ({
              id: m.id,
              role: m.role,
              text: m.text,
              thinking: m.thinking,
              questions: m.questions,
              readyForPrd: m.readyForPrd,
              createdAt: nowIso,
            })),
          })
          return next
        })
        setStreamingText('')
        setStreamingThinking('')
        setReadyForPrd(finalReady)

        if (!hadConversationRef.current && resolvedConversationId) {
          hadConversationRef.current = true
          void queryClient.invalidateQueries({
            queryKey: ['agent-builder', 'detail', workspaceId, agentId],
          })
        }
      } catch (err) {
        setStreamError(err instanceof Error ? err.message : 'Failed to stream response')
      } finally {
        setIsStreaming(false)
      }
    },
    [
      agentGoal,
      agentId,
      agentName,
      chatQuery.data?.conversationId,
      chatQuery.data?.requirements,
      isStreaming,
      onPrdUpdated,
      queryClient,
      workspaceId,
    ]
  )

  useEffect(() => {
    if (shouldAutoStart && !autoStartedRef.current) {
      autoStartedRef.current = true
      onAutoStartHandled()
      void sendStreamingMessage()
    }
  }, [shouldAutoStart, onAutoStartHandled, sendStreamingMessage])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return
    setInput('')
    void sendStreamingMessage(trimmed)
  }

  const requirements = chatQuery.data?.requirements ?? null
  const openItems = requirements
    ? requirementGaps(requirements, { acceptDefaults: false, goals: agentGoal })
    : []
  const defaultsOnly = requirements ? onlyDefaultsRemain(requirements, agentGoal) : false
  const exampleSpec = requirements ? realValueSpecFromChecklist(requirements, agentGoal) : null
  const examplesSaved = requirements ? checklistExamplesComplete(requirements, agentGoal) : false
  const needsForm = requirements ? checklistNeedsExamplesForm(requirements, agentGoal) : false
  const showExamplesForm = Boolean(
    requirements &&
      exampleSpec &&
      requirements.inputs &&
      requirements.inputs.length > 0 &&
      !hasPrd &&
      !examplesSaved &&
      (needsForm || userRequestedForm)
  )
  const stillOpen = stillOpenMessage({
    openItems,
    defaultsOnly,
    examplesMissing: Boolean(requirements) && !examplesSaved,
    formOpen: showExamplesForm,
    needsForm,
    fieldLabels: (requirements?.inputs ?? [])
      .filter((input) => input.required)
      .map((input) => input.label),
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages.length, streamingText, streamingThinking, isStreaming, showExamplesForm])

  const toolsAction = { label: 'Continue to Tools', onClick: onContinueToTools }
  const nextAction: { label: string; onClick: () => void; disabled?: boolean } | null = !hasPrd
    ? null
    : staleFromStep === 'prd'
      ? { label: 'Regenerate PRD', onClick: () => onGeneratePrd(), disabled: isGeneratingPrd }
      : staleFromStep === 'tools'
        ? {
            label: isRecalculatingTools ? 'Recalculating tools...' : 'Recalculate tools',
            onClick: onRecalculateTools,
            disabled: isRecalculatingTools,
          }
        : !toolsReady
          ? toolsAction
          : staleFromStep === 'workflow'
            ? { label: 'Update workflow', onClick: onUpdateWorkflow }
            : staleFromStep === 'test'
              ? { label: 'Continue to test', onClick: onContinueToTest }
              : staleFromStep === 'ui'
                ? { label: 'Regenerate UI', onClick: onRegenerateUi }
                : workflowId
                  ? { label: 'Continue to Agent', onClick: onContinueToAgent }
                  : toolsAction

  return (
    <div className='flex h-full min-h-0 w-full flex-col'>
      <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b px-7 py-2'>
        <div className='min-w-0'>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Clarify &amp; plan</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            {hasPrd
              ? 'Ask questions or request tweaks to the PRD, or continue to connect tools.'
              : 'Answer a few quick questions so we have everything needed to generate your Agent PRD.'}
          </p>
        </div>
        {nextAction ? (
          <div className='flex shrink-0 items-center gap-2'>
            {workflowId ? (
              <Button
                variant='outline'
                disabled={!toolsReady}
                onClick={() => onOpenWorkflow(workflowId)}
                className='shrink-0 px-4 py-2.5 text-small'
              >
                Open Workflow
              </Button>
            ) : null}
            <div className='flex flex-col items-end gap-1'>
              <Button
                variant='primary'
                disabled={nextAction.disabled}
                onClick={nextAction.onClick}
                className='gap-2 px-5 py-2.5 text-small'
              >
                {nextAction.label}
                <ChevronRight className='size-4' />
              </Button>
              {nextAction === toolsAction ? (
                <p className='text-[var(--text-muted)] text-caption'>
                  Next: connect required tools
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto px-7 py-6'>
        <div className='w-full'>
          {chatQuery.isLoading && localMessages.length === 0 && !isStreaming ? (
            <div className='flex items-center gap-2.5 py-12 text-[var(--text-muted)] text-small'>
              <Loader className='size-4 animate-spin' />
              <span>Loading conversation...</span>
            </div>
          ) : (
            <div className='flex flex-col gap-5'>
              {localMessages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className='flex justify-end'>
                    <div className='max-w-[80%] rounded-2xl rounded-br-md bg-[var(--surface-5)] px-4 py-3 text-[var(--text-primary)] text-small leading-relaxed'>
                      <p className='whitespace-pre-wrap'>{msg.text}</p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className='flex items-start gap-3'>
                    <div className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--text-icon)]'>
                      <Sparkles className='size-[14px]' />
                    </div>
                    <div className='flex min-w-0 flex-1 flex-col gap-3 text-[var(--text-body)] text-sm leading-relaxed'>
                      {msg.thinking && <ThinkingStatus variant='clarify' thinking={msg.thinking} />}
                      <div>{renderFormattedText(msg.text)}</div>
                      {msg.questions && msg.questions.length > 0 && (
                        <ol className='flex flex-col gap-2.5'>
                          {msg.questions.map((question, idx) => (
                            <li
                              key={idx}
                              className='flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-4 py-3'
                            >
                              <span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] font-medium text-[var(--text-muted)] text-caption'>
                                {idx + 1}
                              </span>
                              <span className='text-[var(--text-body)] text-small leading-relaxed'>
                                {question}
                              </span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  </div>
                )
              )}

              {showExamplesForm && exampleSpec && requirements?.inputs ? (
                <ClarifyExamplesForm
                  key={`${agentId}-${requirements.inputs.map((input) => input.key).join(',')}`}
                  workspaceId={workspaceId}
                  agentId={agentId}
                  spec={exampleSpec}
                  inputs={requirements.inputs}
                  savedExamples={requirements.examples}
                  proposedExamples={requirements.proposedExamples}
                  inputFolderId={testCasesQuery.data?.result?.inputFolderId ?? null}
                  disabled={isStreaming || isGeneratingPrd}
                  onSaved={(recap, nextReady) => {
                    setUserRequestedForm(false)
                    setReadyForPrd(nextReady)
                    setLocalMessages((prev) => [
                      ...prev,
                      {
                        id: `examples-recap-${Date.now()}`,
                        role: 'assistant',
                        text: recap,
                      },
                    ])
                  }}
                />
              ) : null}

              {isStreaming && (
                <div className='flex items-start gap-3'>
                  <div className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--text-icon)]'>
                    <Sparkles className='size-[14px]' />
                  </div>
                  <div className='flex min-w-0 flex-1 flex-col gap-3 text-[var(--text-body)] text-sm leading-relaxed'>
                    <ThinkingStatus
                      variant='clarify'
                      thinking={streamingThinking}
                      isStreaming={!streamingText}
                    />
                    {streamingText ? (
                      <div>
                        {renderFormattedText(streamingText)}
                        <span className='ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-[var(--text-muted)] align-middle' />
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      <div className='shrink-0 border-[var(--border)] border-t bg-[var(--bg)] px-7 py-4'>
        <div className='flex w-full flex-col gap-3'>
          {streamError && <p className='text-[var(--text-error)] text-caption'>{streamError}</p>}
          {chatQuery.data?.requirementsError ? (
            <p className='text-[var(--text-error)] text-caption'>
              {chatQuery.data.requirementsError}
            </p>
          ) : null}

          {readyForPrd && !hasPrd ? (
            <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
              <div className='flex items-center gap-3'>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                  <Check className='size-4' />
                </span>
                <div className='flex flex-col gap-0.5'>
                  <p className='font-medium text-[var(--text-primary)] text-small'>
                    Ready to generate your Agent PRD
                  </p>
                  <p className='text-[var(--text-muted)] text-caption'>
                    All required details have been captured from your answers.
                  </p>
                </div>
              </div>
              <Button
                variant='primary'
                disabled={isGeneratingPrd}
                onClick={() => onGeneratePrd()}
                className='shrink-0 gap-1.5'
              >
                {isGeneratingPrd ? (
                  <>
                    <Loader className='size-[14px] animate-spin' />
                    Generating PRD...
                  </>
                ) : (
                  <>
                    <Sparkles className='size-[14px]' />
                    Generate PRD
                  </>
                )}
              </Button>
            </div>
          ) : null}

          {openItems.length > 0 && !readyForPrd && !hasPrd && !isStreaming ? (
            <div className='flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] px-3 py-2'>
              <p className='min-w-0 text-[var(--text-body)] text-caption'>{stillOpen}</p>
              <div className='flex shrink-0 items-center gap-2'>
                {requirements && !examplesSaved && !showExamplesForm && exampleSpec ? (
                  <Button
                    variant='outline'
                    disabled={isGeneratingPrd}
                    onClick={() => setUserRequestedForm(true)}
                    className='shrink-0'
                  >
                    Use a form
                  </Button>
                ) : null}
                {defaultsOnly ? (
                  <Button
                    variant='primary'
                    disabled={isGeneratingPrd}
                    onClick={() => onGeneratePrd(true)}
                    className='shrink-0 gap-1.5'
                  >
                    {isGeneratingPrd ? (
                      <Loader className='size-[14px] animate-spin' />
                    ) : (
                      <Sparkles className='size-[14px]' />
                    )}
                    Accept defaults and generate
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className='flex items-end gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 transition-colors focus-within:border-[var(--text-muted)]'>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={
                hasPrd
                  ? 'Ask questions about the PRD or request changes...'
                  : readyForPrd
                    ? 'Add anything else before you generate the PRD...'
                    : 'Reply to continue...'
              }
              rows={readyForPrd && !hasPrd ? 2 : 5}
              className='min-w-0 flex-1 resize-none bg-transparent px-1 py-1 text-[var(--text-primary)] text-small leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none'
            />
            <button
              type='button'
              disabled={!input.trim() || isStreaming}
              onClick={handleSend}
              aria-label='Send response'
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-caption transition-colors',
                input.trim() && !isStreaming
                  ? 'bg-[var(--text-primary)] text-[var(--bg)] hover:opacity-90'
                  : 'cursor-not-allowed bg-[var(--surface-5)] text-[var(--text-muted)]'
              )}
            >
              <span>Send</span>
              <ArrowUp className='size-3.5' />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
