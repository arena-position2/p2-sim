'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@sim/emcn'
import { ArrowUp } from 'lucide-react'
import type { ChatTurn } from '@/lib/app-builder/revise'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'

const STARTERS = [
  'Use a warmer palette',
  'Replace the table with cards',
  'Redesign this page',
] as const

type ReviseChatProps = {
  messages: ChatTurn[]
  busy: boolean
  themeActive: boolean
  onSend: (text: string) => void
  onClear: () => void
  onResetTheme: () => void
}

export function ReviseChat({
  messages,
  busy,
  themeActive,
  onSend,
  onClear,
  onResetTheme,
}: ReviseChatProps) {
  const [draft, setDraft] = useState('')
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = scroller.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, busy])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    setDraft('')
    onSend(trimmed)
  }

  return (
    <aside className='flex max-h-[46vh] min-h-[240px] w-full shrink-0 flex-col border-[var(--aurora-line)] border-b bg-[var(--aurora-glass)] md:h-full md:max-h-none md:min-h-0 md:w-[340px] md:border-r md:border-b-0'>
      <header className='flex items-start justify-between gap-2 px-4 py-3'>
        <div className='min-w-0'>
          <p className='font-semibold text-[13px] text-[var(--aurora-text)]'>Revise</p>
          <p className='text-[12px] text-[var(--aurora-text3)]'>Chat keeps this UI in memory</p>
        </div>
        <div className='flex shrink-0 items-center gap-1'>
          {themeActive ? (
            <button type='button' className={AURORA_UI.buttonTertiary} onClick={onResetTheme}>
              Reset colors
            </button>
          ) : null}
          {messages.length > 0 ? (
            <button type='button' className={AURORA_UI.buttonTertiary} onClick={onClear}>
              Clear
            </button>
          ) : null}
        </div>
      </header>

      <div
        ref={scroller}
        className='flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-3'
        aria-live='polite'
      >
        {messages.length === 0 ? (
          <div className='flex flex-col items-start gap-2'>
            <p className='text-[12px] text-[var(--aurora-text3)]'>
              Ask for a color, a component swap, or a new layout.
            </p>
            {STARTERS.map((starter) => (
              <button
                key={starter}
                type='button'
                className={AURORA_UI.tab}
                disabled={busy}
                onClick={() => send(starter)}
              >
                {starter}
              </button>
            ))}
          </div>
        ) : (
          messages.map((message, index) => {
            const pending =
              busy &&
              index === messages.length - 1 &&
              message.role === 'assistant' &&
              !message.content
            return (
              <div
                key={`${message.role}-${index}`}
                className={cn(
                  'max-w-[92%] rounded-2xl px-3 py-2 text-[13px] leading-snug',
                  message.role === 'user'
                    ? 'self-end bg-[image:var(--aurora-grad-primary)] text-white'
                    : 'self-start bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
                )}
              >
                {pending ? 'Updating the UI…' : message.content}
              </div>
            )
          })
        )}
      </div>

      <form
        className='p-3'
        onSubmit={(event) => {
          event.preventDefault()
          send(draft)
        }}
      >
        <div className='flex items-end gap-2 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-2'>
          <textarea
            rows={2}
            value={draft}
            disabled={busy}
            placeholder='Change a component, the colors, or the whole UI…'
            className='max-h-28 min-h-9 w-full flex-1 resize-none bg-transparent text-[13px] text-[var(--aurora-text)] outline-none placeholder:text-[var(--aurora-text3)] disabled:opacity-60'
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send(draft)
              }
            }}
          />
          <button
            type='submit'
            aria-label='Send'
            disabled={busy || !draft.trim()}
            className={cn(AURORA_UI.buttonPrimary, 'size-9 px-0')}
          >
            <ArrowUp aria-hidden className='size-4' />
          </button>
        </div>
      </form>
    </aside>
  )
}
