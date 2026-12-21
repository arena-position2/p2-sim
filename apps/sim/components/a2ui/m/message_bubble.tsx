'use client'

import { cn } from '@sim/emcn'
import { Check, CheckCheck } from 'lucide-react'
import { type AtomProps, text } from '../shared'

function Receipt({ status }: { status: string }) {
  if (status === 'read') return <CheckCheck aria-label='Read' className='size-3.5 text-white' />
  if (status === 'delivered')
    return <CheckCheck aria-label='Delivered' className='size-3.5 text-white/70' />
  return <Check aria-label='Sent' className='size-3.5 text-white/70' />
}

export default function MessageBubble({ props }: AtomProps<'message_bubble'>) {
  const body = text(props.text)
  const sender = text(props.sender)
  const time = text(props.time)
  const out = text(props.direction).trim().toLowerCase() === 'out'
  const status = text(props.status).trim().toLowerCase()

  return (
    <div className={cn('flex w-full min-w-0', out ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[78%] rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed',
          out
            ? 'rounded-br-md bg-[var(--aurora-accent)] text-white'
            : 'rounded-bl-md border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
        )}
      >
        {sender && !out ? (
          <div className='mb-0.5 font-semibold text-[11px] text-[var(--aurora-c1)]'>{sender}</div>
        ) : null}
        <div className='whitespace-pre-wrap break-words'>{body}</div>
        {time || (out && status) ? (
          <div
            className={cn(
              'mt-1 flex items-center justify-end gap-1 text-[10.5px]',
              out ? 'text-white/75' : 'text-[var(--aurora-text3)]'
            )}
          >
            {time ? <span>{time}</span> : null}
            {out && status ? <Receipt status={status} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
