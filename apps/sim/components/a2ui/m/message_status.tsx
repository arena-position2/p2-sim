'use client'

import { Check, CheckCheck, CircleAlert, Clock, type LucideIcon, RotateCcw } from 'lucide-react'
import { type AtomProps, num, text } from '../shared'

const STATES: Record<string, { icon: LucideIcon; label: string; tone: string }> = {
  sending: { icon: Clock, label: 'Sending', tone: 'text-[var(--aurora-text3)]' },
  sent: { icon: Check, label: 'Sent', tone: 'text-[var(--aurora-text3)]' },
  delivered: { icon: CheckCheck, label: 'Delivered', tone: 'text-[var(--aurora-text3)]' },
  read: { icon: CheckCheck, label: 'Read', tone: 'text-[var(--aurora-accent)]' },
  failed: { icon: CircleAlert, label: 'Not sent', tone: 'text-[var(--aurora-bad-text)]' },
}

export default function MessageStatus({ props, emit }: AtomProps<'message_status'>) {
  const state = text(props.state, 'sent')
  const config = STATES[state] ?? STATES.sent
  const readBy = Math.max(0, Math.round(num(props.read_by)))
  const label = state === 'read' && readBy > 0 ? `Read by ${readBy}` : config.label
  const time = text(props.time)
  const error = text(props.error)
  const Icon = config.icon

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1.5 font-medium text-[11px] ${config.tone}`}
      role='status'
    >
      <Icon aria-hidden className='size-3 shrink-0' />
      <span>{label}</span>
      {time ? <span className='text-[var(--aurora-text3)]'>· {time}</span> : null}
      {state === 'failed' && error ? (
        <span className='text-[var(--aurora-bad-text)]'>{error}</span>
      ) : null}
      {state === 'failed' ? (
        <button
          type='button'
          onClick={() => emit('retry')}
          className='ml-1 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)]'
        >
          <RotateCcw aria-hidden className='size-3' />
          Retry
        </button>
      ) : null}
    </div>
  )
}
