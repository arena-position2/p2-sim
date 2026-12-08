'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { type AtomProps, bool, pick, rec, TONE, type Tone, text, toneOf } from '../shared'
import { AtomIcon } from '../shared/icon'

function DefaultIcon({ tone }: { tone: Tone }) {
  if (tone === 'success') return <CheckCircle2 aria-hidden className='size-4 shrink-0' />
  if (tone === 'warning') return <AlertTriangle aria-hidden className='size-4 shrink-0' />
  if (tone === 'error') return <XCircle aria-hidden className='size-4 shrink-0' />
  return <Info aria-hidden className='size-4 shrink-0' />
}

export default function InlineAlert({ props, emit }: AtomProps<'inline_alert'>) {
  const [dismissed, setDismissed] = useState(false)
  const raw = rec(props)
  const message = pick(raw, 'message', 'text', 'title')
  const detail = pick(raw, 'detail', 'description', 'subtext')
  const tone = toneOf(props.variant ?? raw.severity ?? raw.tone, 'info')
  const iconName = text(props.icon)
  const dismissible = bool(raw.dismissible, false)

  if (dismissed || (!message && !detail)) return null

  const t = TONE[tone]
  const isUrgent = tone === 'error' || tone === 'warning'

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      className={`inline-flex max-w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 ${t.bg} ${t.border} ${t.text}`}
    >
      <span className='mt-0.5 shrink-0'>
        {iconName ? <AtomIcon name={iconName} size={16} /> : <DefaultIcon tone={tone} />}
      </span>
      <div className='min-w-0 flex-1'>
        {message ? <div className='font-semibold text-[13px] leading-snug'>{message}</div> : null}
        {detail ? (
          <div className='mt-0.5 text-[12px] leading-relaxed opacity-85'>{detail}</div>
        ) : null}
      </div>
      {dismissible ? (
        <button
          type='button'
          aria-label='Dismiss alert'
          onClick={() => {
            setDismissed(true)
            emit('press')
          }}
          className='ml-1 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <X aria-hidden className='size-3.5' />
        </button>
      ) : null}
    </div>
  )
}
