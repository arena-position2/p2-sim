'use client'

import { cn } from '@sim/emcn'
import { AlertCircle, AlertTriangle, Info } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  Pill,
  pick,
  Rich,
  rec,
  TONE,
  type Tone,
  text,
  toneOf,
} from '../shared'
import { AtomIcon } from '../shared/icon'

function resolveTone(raw: Record<string, unknown>): Tone {
  const urgency = text(raw.urgency ?? raw.level ?? raw.severity).toLowerCase()
  if (!urgency) return 'warning'
  if (urgency === 'low') return 'info'
  if (urgency === 'medium') return 'warning'
  if (urgency === 'high' || urgency === 'critical' || urgency === 'urgent') return 'error'
  return toneOf(urgency, 'warning')
}

function DefaultIcon({ tone }: { tone: Tone }) {
  if (tone === 'error') return <AlertCircle className='size-5' />
  if (tone === 'info') return <Info className='size-5' />
  return <AlertTriangle className='size-5' />
}

export default function ActionRequiredCard({ props, emit }: AtomProps<'action_required_card'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'label', 'name')
  const description = pick(raw, 'description', 'text', 'body', 'content')
  const actionLabel = text(props.action_label)
  const actionUrl = props.action_url
  const icon = text(props.icon)
  const deadline = text(raw.deadline ?? raw.due)
  const tone = resolveTone(raw)
  const t = TONE[tone]

  if (!title && !description && !actionLabel) return null

  return (
    <AtomCard className={cn('border-l-4', t.border)} style={{ borderLeftColor: t.solid }}>
      <div className='flex min-w-0 items-start gap-3.5'>
        <div
          className={cn(
            'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border',
            t.bg,
            t.border,
            t.text
          )}
        >
          {icon ? <AtomIcon name={icon} size={18} /> : <DefaultIcon tone={tone} />}
        </div>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3 className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
              {title || 'Action Required'}
            </h3>
            {deadline ? <Pill tone={tone}>Due: {deadline}</Pill> : null}
          </div>
          {description ? (
            <Rich
              value={description}
              className='mt-1.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
            />
          ) : null}
          {actionLabel ? (
            <div className='mt-3.5'>
              <ActionLink
                label={actionLabel}
                href={actionUrl}
                variant='primary'
                onClick={() => emit('press')}
              />
            </div>
          ) : null}
        </div>
      </div>
    </AtomCard>
  )
}
