'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { ArrowUp, Check, ChevronDown, ChevronRight, Sparkles } from '@sim/emcn/icons'
import { useQueryClient } from '@tanstack/react-query'
import { useAgentBuilderChat } from '@/hooks/queries/agent-builder'

interface ClarifyChatProps {
  workspaceId: string
  agentId: string
  agentName: string
  agentGoal: string
  shouldAutoStart: boolean
  isGeneratingPrd?: boolean
  hasPrd?: boolean
  workflowId?: string | null
  onAutoStartHandled: () => void
  onGeneratePrd: () => void
  onContinueToTools: () => void
  onOpenWorkflow: (workflowId: string) => void
}

interface ChatMessageItem {
  id: string
  role: 'user' | 'assistant'
  text: string
  thinking?: string
  questions?: string[]
  readyForPrd?: boolean
}

function ThinkingBlock({
  thinking,
  isStreaming = false,
}: {
  thinking: string
  isStreaming?: boolean
}) {
  const [expanded, setExpanded] = useState(isStreaming)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isStreaming) {
      setExpanded(true)
    }
  }, [isStreaming])

  useEffect(() => {
    if (isStreaming && expanded && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight
    }
  }, [thinking, isStreaming, expanded])

  return (
    <div className='rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/60'>
      <button
        type='button'
        onClick={() => setExpanded((prev) => !prev)}
        className='flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--text-muted)] text-caption transition-colors hover:text-[var(--text-primary)]'
      >
        {isStreaming ? (
          <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
        ) : expanded ? (
          <ChevronDown className='size-3.5 shrink-0' />
        ) : (
          <ChevronRight className='size-3.5 shrink-0' />
        )}
        <span className='font-medium'>{isStreaming ? 'Thinking...' : 'Thought process'}</span>
      </button>
      {expanded && (
        <div
          ref={contentRef}
          className='max-h-60 overflow-y-auto whitespace-pre-wrap border-[var(--border)] border-t px-3 py-2.5 text-[var(--text-muted)] text-caption leading-relaxed'
        >
          {thinking}
          {isStreaming && (
            <span className='ml-0.5 inline-block h-3 w-1 animate-pulse bg-[var(--text-muted)] align-middle' />
          )}
        </div>
      )}
    </div>
  )
}

function renderFormattedText(text: string) {
  const clean = text.replaceAll('[READY_FOR_PRD]', '').trim()
  const lines = clean.split('\n')

  return lines.map((line, index) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    return (
      <span key={index} className={cn(index > 0 && 'block', line.trim() === '' && 'h-2')}>
        {parts.map((part, partIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={partIdx} className='font-semibold text-[var(--text-primary)]'>
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={partIdx}>{part}</span>
          )
        )}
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
  onAutoStartHandled,
  onGeneratePrd,
  onContinueToTools,
  onOpenWorkflow,
}: ClarifyChatProps) {
  const queryClient = useQueryClient()
  const [input, setInput] = useState('')
  const [localMessages, setLocalMessages] = useState<ChatMessageItem[]>([])
  const [streamingText, setStreamingText] = useState('')
  const [streamingThinking, setStreamingThinking] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamError, setStreamError] = useState<string | null>(null)
  const [readyForPrd, setReadyForPrd] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const autoStartedRef = useRef(false)
  const hydratedAgentRef = useRef<string | null>(null)
  const hadConversationRef = useRef(false)

  const chatQuery = useAgentBuilderChat(workspaceId, agentId)

  useEffect(() => {
    if (chatQuery.data && hydratedAgentRef.current !== agentId && !isStreaming) {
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
      setReadyForPrd(chatQuery.data.readyForPrd)
    }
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
              if (event.conversationId) resolvedConversationId = event.conversationId
              if (event.currentStage) resolvedStage = event.currentStage
            } else if (event.type === 'error') {
              throw new Error(event.message || 'Streaming failed')
            }
          }
        }

        const cleanFinal = fullText.replaceAll('[READY_FOR_PRD]', '').trim()
        const cleanThinking = fullThinking.trim() || undefined
        const assistantMsgItem: ChatMessageItem = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: cleanFinal,
          thinking: cleanThinking,
          readyForPrd: finalReady,
        }

        setLocalMessages((prev) => {
          const next = [...prev, assistantMsgItem]
          const nowIso = new Date().toISOString()
          queryClient.setQueryData(['agent-builder', 'chat', workspaceId, agentId], {
            conversationId: resolvedConversationId ?? chatQuery.data?.conversationId ?? null,
            currentStage: resolvedStage,
            readyForPrd: finalReady,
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
    [agentGoal, agentId, agentName, isStreaming, queryClient, workspaceId]
  )

  useEffect(() => {
    if (shouldAutoStart && !autoStartedRef.current) {
      autoStartedRef.current = true
      onAutoStartHandled()
      void sendStreamingMessage()
    }
  }, [shouldAutoStart, onAutoStartHandled, sendStreamingMessage])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages.length, streamingText, streamingThinking, isStreaming])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return
    setInput('')
    void sendStreamingMessage(trimmed)
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='shrink-0 border-[var(--border)] border-b px-7 py-2'>
        <div className='max-w-[840px]'>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Clarify &amp; plan</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            Answer a few quick questions so we have everything needed to generate your Agent PRD.
          </p>
        </div>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto px-7 py-6'>
        <div className='max-w-[840px]'>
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
                      {msg.thinking && <ThinkingBlock thinking={msg.thinking} />}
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

              {isStreaming && (
                <div className='flex items-start gap-3'>
                  <div className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--text-icon)]'>
                    {streamingText ? (
                      <Sparkles className='size-[14px]' />
                    ) : (
                      <Loader className='size-[14px] animate-spin' />
                    )}
                  </div>
                  <div className='flex min-w-0 flex-1 flex-col gap-3 text-[var(--text-body)] text-sm leading-relaxed'>
                    {streamingThinking && (
                      <ThinkingBlock thinking={streamingThinking} isStreaming={!streamingText} />
                    )}
                    {streamingText ? (
                      <div>
                        {renderFormattedText(streamingText)}
                        <span className='ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-[var(--text-muted)] align-middle' />
                      </div>
                    ) : !streamingThinking ? (
                      <span className='text-[var(--text-muted)]'>Thinking...</span>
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
        <div className='flex max-w-[840px] flex-col gap-3'>
          {streamError && <p className='text-[var(--text-error)] text-caption'>{streamError}</p>}

          {readyForPrd || hasPrd ? (
            <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
              <div className='flex items-center gap-3'>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                  <Check className='size-4' />
                </span>
                <div className='flex flex-col gap-0.5'>
                  <p className='font-medium text-[var(--text-primary)] text-small'>
                    {workflowId
                      ? 'Workflow created'
                      : hasPrd
                        ? 'Agent PRD generated'
                        : 'Ready to generate your Agent PRD'}
                  </p>
                  <p className='text-[var(--text-muted)] text-caption'>
                    {workflowId
                      ? 'Your agent workflow is ready to inspect and run.'
                      : hasPrd
                        ? 'Continue to review and connect required tools for your workflow.'
                        : 'All required details have been captured from your answers.'}
                  </p>
                </div>
              </div>
              {workflowId ? (
                <Button
                  variant='primary'
                  onClick={() => onOpenWorkflow(workflowId)}
                  className='shrink-0 gap-1.5'
                >
                  <Sparkles className='size-[14px]' />
                  Open Workflow
                </Button>
              ) : hasPrd ? (
                <Button variant='primary' onClick={onContinueToTools} className='shrink-0 gap-1.5'>
                  <Sparkles className='size-[14px]' />
                  Continue to Tools
                </Button>
              ) : (
                <Button
                  variant='primary'
                  disabled={isGeneratingPrd}
                  onClick={onGeneratePrd}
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
              )}
            </div>
          ) : (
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
                placeholder='Reply to continue...'
                rows={2}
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
          )}
        </div>
      </div>
    </div>
  )
}
