'use client'

import { cn } from '@sim/emcn'
import {
  type AtomProps,
  animation,
  bool,
  length,
  list,
  MotionStyles,
  optNum,
  TONE,
  text,
} from '../shared'

export default function FeedStatus({ props }: AtomProps<'feed_status'>) {
  const name = text(props.name)
  const label = text(props.label)
  const fontSize = length(props.size, '0.6875rem')

  const dataItems = list(props.data ?? props.items)
  const explicitCount = optNum(props.count)
  const count =
    explicitCount !== undefined ? Math.max(0, Math.round(explicitCount)) : dataItems.length
  const isLive = bool(props.live, count > 0 || text(props.status).toLowerCase() === 'live')

  const tone = isLive ? TONE.success : TONE.error
  const prefix = label || name
  const statusText = isLive ? (count > 0 ? `LIVE (${count})` : 'LIVE') : 'SIM'

  return (
    <span
      data-a2ui-motion
      role='status'
      aria-label={prefix ? `${prefix}: ${statusText}` : statusText}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 align-middle font-mono font-semibold uppercase tracking-[0.08em]',
        tone.bg,
        tone.border,
        tone.text
      )}
      style={{ fontSize }}
    >
      <MotionStyles />
      <span
        aria-hidden
        className={cn('size-1.5 shrink-0 rounded-full', tone.dot)}
        style={{
          animation: isLive ? animation('a2ui-pulse', 1800, 0, 'infinite ease-in-out') : undefined,
        }}
      />
      {prefix ? <span className='max-w-[180px] truncate opacity-85'>{prefix}</span> : null}
      <span>{statusText}</span>
    </span>
  )
}
