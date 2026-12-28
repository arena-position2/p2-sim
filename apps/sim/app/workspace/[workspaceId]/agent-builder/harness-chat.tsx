'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Loader } from '@sim/emcn'
import { ArrowUp } from '@sim/emcn/icons'
import {
  useAgentBuilderHarness,
  useSendAgentBuilderHarness,
} from '@/hooks/queries/agent-builder'

interface HarnessChatProps {
  workspaceId: string
  agentId: string
  disabled?: boolean
  onTurnComplete?: (result: { needsRedeploy: boolean }) => void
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
  const bottomRef = useRef<HTMLDivElement>(null)
  const messages = sendChat.data?.messages ?? chatQuery.data?.messages ?? []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, sendChat.isPending])

  const submit = () => {
    const message = draft.trim()
    if (!message || disabled || sendChat.isPending) return
    setDraft('')
    sendChat.mutate(
      { agentId, workspaceId, message },
      {
        onSuccess: (data) => {
          onTurnComplete?.({ needsRedeploy: data.needsRedeploy })
        },
      }
    )
  }

  return (
    <div className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4'>
      <h2 className='font-medium text-[var(--text-primary)] text-small'>Harness</h2>
      <div className='flex max-h-64 flex-col gap-2 overflow-y-auto'>
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === 'user'
                ? 'self-end rounded-lg bg-[var(--surface-5)] px-3 py-2 text-[var(--text-primary)] text-caption'
                : 'self-start rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text-body)] text-caption'
            }
          >
            {message.text}
          </div>
        ))}
        {sendChat.isPending ? (
          <div className='flex items-center gap-2 text-[var(--text-muted)] text-caption'>
            <Loader className='size-3.5 animate-spin' />
            Updating workflows and tests...
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>
      {sendChat.error ? (
        <p className='text-[var(--text-error)] text-caption'>{sendChat.error.message}</p>
      ) : null}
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
          rows={2}
          disabled={disabled || sendChat.isPending}
          placeholder='Change a workflow, API, or test case'
          className='min-h-[44px] flex-1 resize-none rounded-lg border border-[var(--border)] bg-[var(--surface-5)] px-3 py-2 text-[var(--text-primary)] text-caption placeholder:text-[var(--text-muted)] focus:border-[var(--brand-blue)] focus:outline-none'
        />
        <Button
          variant='primary'
          size='sm'
          disabled={disabled || sendChat.isPending || draft.trim().length === 0}
          onClick={submit}
          aria-label='Send harness message'
        >
          <ArrowUp className='size-[14px]' />
        </Button>
      </div>
    </div>
  )
}
