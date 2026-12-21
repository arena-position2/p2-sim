'use client'

import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { type AtomProps, pick, Rich, rec, TONE, type Tone, text, toneOf } from '../shared'
import { AtomIcon } from '../shared/icon'

function FeedbackIcon({ tone }: { tone: Tone }) {
  if (tone === 'success') return <CheckCircle2 aria-hidden className='size-3.5 shrink-0' />
  if (tone === 'warning') return <AlertTriangle aria-hidden className='size-3.5 shrink-0' />
  if (tone === 'error') return <XCircle aria-hidden className='size-3.5 shrink-0' />
  return <Info aria-hidden className='size-3.5 shrink-0' />
}

export default function InlineFeedbackMessage({ props }: AtomProps<'inline_feedback_message'>) {
  const raw = rec(props)
  const message = pick(raw, 'message', 'text', 'label')
  if (!message) return null

  const tone = toneOf(props.type ?? raw.variant ?? raw.severity, 'info')
  const iconName = text(props.icon)
  const t = TONE[tone]
  const isUrgent = tone === 'error' || tone === 'warning'

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      className={`inline-flex max-w-full items-start gap-1.5 font-medium text-[13px] leading-snug ${t.text}`}
    >
      <span className='flex h-[1.375em] shrink-0 items-center'>
        {iconName ? <AtomIcon name={iconName} size={14} /> : <FeedbackIcon tone={tone} />}
      </span>
      <span className='min-w-0 break-words'>
        <Rich
          value={message}
          className='text-[13px] text-inherit leading-snug [&>p]:m-0 [&>p]:leading-snug'
        />
      </span>
    </div>
  )
}
