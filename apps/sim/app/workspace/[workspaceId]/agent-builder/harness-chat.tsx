'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Loader } from '@sim/emcn'
import { ArrowUp, Square } from '@sim/emcn/icons'
import {
  HarnessActivity,
  type HarnessActivityItem,
} from '@/app/workspace/[workspaceId]/agent-builder/harness-activity'
import { useAgentBuilderHarness, useSendAgentBuilderHarness } from '@/hooks/queries/agent-builder'

interface HarnessChatProps {
  workspaceId: string
  agentId: string
  disabled?: boolean
  onTurnComplete?: (result: { needsRedeploy: boolean }) => void
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}

export function HarnessChat({
  workspaceId,
  agentId,
  disabled = false,
  onTurnComplete,
}: HarnessChatProps) {
  const chatQuery = useAgentBuilderHarness(workspaceId, agentId)
  const sendChat = useSendAgentBuilderHarness()
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState('')
  const [activity, setActivity] = useState<HarnessActivityItem[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const stopped = sendChat.isError && isAbortError(sendChat.error)
  const messages = stopped
    ? (chatQuery.data?.messages ?? [])
    : (sendChat.data?.messages ?? chatQuery.data?.messages ?? [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, sendChat.isPending, activity.length, thinking])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const submit = () => {
    const message = draft.trim()
    if (!message || disabled || sendChat.isPending) return
    setDraft('')
    setThinking('')
    setActivity([])
    const controller = new AbortController()
    abortRef.current = controller
    sendChat.mutate(
      {
        agentId,
        workspaceId,
        message,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === 'thinking_delta' && event.content) {
            setThinking((prev) => prev + event.content)
          } else if (event.type === 'tool_call_start' && event.toolCallId && event.toolName) {
            const toolCallId = event.toolCallId
            const toolName = event.toolName
            setActivity((prev) => [
              ...prev,
              {
                id: toolCallId,
                toolName,
                args: event.args,
                status: 'running',
              },
            ])
          } else if (event.type === 'tool_call_result' && event.toolCallId) {
            setActivity((prev) =>
              prev.map((item) =>
                item.id === event.toolCallId
                  ? {
                      ...item,
                      status: event.success ? 'success' : 'error',
                      result: event.result,
                    }
                  : item
              )
            )
          }
        },
      },
      {
        onSuccess: (data) => {
          onTurnComplete?.({ needsRedeploy: data.needsRedeploy })
        },
        onError: (error) => {
          if (!isAbortError(error)) return
          sendChat.reset()
        },
        onSettled: () => {
          if (abortRef.current === controller) abortRef.current = null
        },
      }
    )
  }

  const stop = () => {
    abortRef.current?.abort()
  }

  return (
    <aside className='flex h-full w-[340px] shrink-0 flex-col border-[var(--border)] border-l bg-[var(--bg)]'>
      <div className='shrink-0 border-[var(--border)] border-b px-4 py-3'>
        <p className='font-medium text-[var(--text-primary)] text-small'>Harness</p>
      </div>
      <div className='min-h-0 flex-1 overflow-y-auto px-4 py-4'>
        <div className='flex flex-col gap-2'>
          {messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === 'user'
                  ? 'max-w-[85%] self-end rounded-2xl rounded-br-md bg-[var(--surface-5)] px-3.5 py-2.5 text-[var(--text-primary)] text-caption leading-relaxed'
                  : 'max-w-[85%] self-start rounded-2xl rounded-bl-md border border-[var(--border)] px-3.5 py-2.5 text-[var(--text-body)] text-caption leading-relaxed'
              }
            >
              <p className='whitespace-pre-wrap'>{message.text}</p>
            </div>
          ))}
          {sendChat.isPending ? <HarnessActivity thinking={thinking} items={activity} /> : null}
          {sendChat.isPending && activity.length === 0 && !thinking ? (
            <div className='flex items-center gap-2 text-[var(--text-muted)] text-caption'>
              <Loader className='size-3.5 animate-spin' />
              Updating workflows and tests...
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>
      </div>
      {sendChat.error && !stopped ? (
        <p className='shrink-0 px-4 text-[var(--text-error)] text-caption'>
          {sendChat.error.message}
        </p>
      ) : null}
      <div className='shrink-0 border-[var(--border)] border-t p-3'>
        <div className='flex items-end gap-2'>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                submit()
              }
            }}
            rows={3}
            disabled={disabled || sendChat.isPending}
            placeholder='Change a workflow, API, or test case'
            className='min-h-[44px] flex-1 resize-none rounded-lg border border-[var(--border)] bg-[var(--surface-5)] px-3 py-2 text-[var(--text-primary)] text-caption placeholder:text-[var(--text-muted)] focus:border-[var(--brand-blue)] focus:outline-none'
          />
          {sendChat.isPending ? (
            <Button variant='default' size='sm' onClick={stop} aria-label='Stop harness chat'>
              <Square className='size-[14px]' />
            </Button>
          ) : (
            <Button
              variant='primary'
              size='sm'
              disabled={disabled || draft.trim().length === 0}
              onClick={submit}
              aria-label='Send harness message'
            >
              <ArrowUp className='size-[14px]' />
            </Button>
          )}
        </div>
      </div>
    </aside>
  )
}
