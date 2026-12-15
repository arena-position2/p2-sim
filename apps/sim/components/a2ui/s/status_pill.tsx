'use client'

import { type AtomProps, bool, color, Pill, pick, rec, type Tone, text, toneOf } from '../shared'
import { AtomIcon } from '../shared/icon'

const SEMANTIC_TONES = new Set([
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'accent',
  'active',
  'inactive',
  'pending',
  'in-progress',
  'in_progress',
  'done',
  'ok',
  'good',
  'danger',
  'critical',
  'warn',
  'running',
  'failed',
  'healthy',
  'degraded',
  'blocked',
  'primary',
])

export default function StatusPill({ props }: AtomProps<'status_pill'>) {
  const raw = rec(props)
  const label = pick(raw, 'label', 'status', 'text', 'title', 'name')
  if (!label) return null

  const icon = text(props.icon)
  const showDot = bool(raw.dot, !icon)
  const colorRaw = text(props.color ?? raw.status).trim()
  const lower = colorRaw.toLowerCase()

  if (!colorRaw || SEMANTIC_TONES.has(lower)) {
    const tone: Tone = lower === 'inactive' ? 'neutral' : toneOf(colorRaw || 'neutral', 'neutral')
    return (
      <span className='inline-flex'>
        <Pill tone={tone} dot={showDot && !icon}>
          {icon ? <AtomIcon name={icon} size={12} /> : null}
          <span>{label}</span>
        </Pill>
      </span>
    )
  }

  const custom = color(colorRaw)
  return (
    <span
      className='inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-2.5 py-0.5 font-semibold text-[11px]'
      style={{
        color: custom,
        background: `color-mix(in srgb, ${custom} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${custom} 32%, transparent)`,
      }}
    >
      {icon ? (
        <AtomIcon name={icon} size={12} />
      ) : showDot ? (
        <span
          aria-hidden
          className='size-1.5 shrink-0 rounded-full'
          style={{ background: custom }}
        />
      ) : null}
      <span className='truncate'>{label}</span>
    </span>
  )
}
