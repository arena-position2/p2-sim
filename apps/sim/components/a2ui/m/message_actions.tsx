'use client'

import { useState } from 'react'
import { Copy, type LucideIcon, Pencil, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { type AtomProps, list, text } from '../shared'

const MESSAGE_EVENTS = ['copy', 'retry', 'edit', 'good', 'bad'] as const
type MessageEvent = (typeof MESSAGE_EVENTS)[number]

const isMessageEvent = (name: string): name is MessageEvent =>
  (MESSAGE_EVENTS as readonly string[]).includes(name)

const ACTIONS: Record<MessageEvent, { label: string; icon: LucideIcon }> = {
  copy: { label: 'Copy', icon: Copy },
  retry: { label: 'Retry', icon: RotateCcw },
  edit: { label: 'Edit', icon: Pencil },
  good: { label: 'Good response', icon: ThumbsUp },
  bad: { label: 'Bad response', icon: ThumbsDown },
}

export default function MessageActions({ props, emit }: AtomProps<'message_actions'>) {
  const requested = list(props.actions)
    .map((item) => text(item))
    .filter(isMessageEvent)
  const names: readonly MessageEvent[] = requested.length ? requested : MESSAGE_EVENTS
  const [feedback, setFeedback] = useState(text(props.selected))

  const run = async (name: MessageEvent) => {
    if (name === 'copy') {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text(props.text))
        }
      } catch {
        // Clipboard may be unavailable in restricted contexts; the event still fires.
      }
    }
    if (name === 'good' || name === 'bad') setFeedback(name)
    emit(name)
  }

  return (
    <div
      role='toolbar'
      aria-label='Message actions'
      className='flex flex-wrap items-center gap-0.5'
    >
      {names.map((name) => {
        const { label, icon: Icon } = ACTIONS[name]
        const pressed = (name === 'good' || name === 'bad') && feedback === name
        return (
          <button
            key={name}
            type='button'
            aria-label={label}
            aria-pressed={name === 'good' || name === 'bad' ? pressed : undefined}
            title={label}
            onClick={() => void run(name)}
            className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-text)] ${
              pressed ? 'text-[var(--aurora-accent)]' : 'text-[var(--aurora-text3)]'
            }`}
          >
            <Icon aria-hidden className='size-3.5' />
          </button>
        )
      })}
    </div>
  )
}
