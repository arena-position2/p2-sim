'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  Meter,
  num,
  Pill,
  rec,
  TONE,
  type Tone,
  text,
  useCountUp,
} from '../shared'

function formatTokens(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return Math.round(value).toLocaleString('en-US')
}

export default function TokenBudgetMeter({ props }: AtomProps<'token_budget_meter'>) {
  const raw = rec(props)
  const used = Math.max(0, Math.round(num(props.used, 0)))
  const total = Math.max(1, Math.round(num(props.total, 1)))
  const label = text(props.label, 'Context window')
  const model = text(props.model)
  const unit = text(raw.unit, 'tokens')
  const warnAt = clamp(num(props.warn_at, 70), 1, 100)
  const criticalAt = clamp(num(props.critical_at, 90), warnAt, 100)
  const animate = bool(props.animate, false)
  const durationMs = Math.round(clamp(num(props.duration, 2), 0.1, 10) * 1000)

  const [countRef, animatedUsed] = useCountUp(used, animate ? durationMs : 1)
  const shownUsed = animate ? Math.round(animatedUsed) : used
  const pct = clamp((shownUsed / total) * 100, 0, 100)
  const finalPct = clamp((used / total) * 100, 0, 100)

  const tone: Tone = finalPct >= criticalAt ? 'error' : finalPct >= warnAt ? 'warning' : 'success'
  const statusText =
    finalPct >= criticalAt ? 'Critical' : finalPct >= warnAt ? 'Nearing limit' : 'On track'

  return (
    <AtomCard
      title={label}
      subtitle={model || undefined}
      actions={
        <Pill tone={tone} dot>
          {statusText}
        </Pill>
      }
      bodyClassName='flex flex-col gap-2.5'
    >
      <div
        ref={(node) => {
          countRef.current = node
        }}
        data-a2ui-motion={animate ? '' : undefined}
        className='flex flex-wrap items-baseline justify-between gap-2'
      >
        <div className='font-mono font-semibold text-[13px] text-[var(--aurora-text)]'>
          <span>{formatTokens(shownUsed)}</span>
          <span className='font-normal text-[var(--aurora-text3)]'>
            {' '}
            / {formatTokens(total)} {unit}
          </span>
        </div>
        <span className={`font-mono font-semibold text-[12px] ${TONE[tone].text}`}>
          {Math.round(pct)}% used
        </span>
      </div>
      <Meter value={pct} color={TONE[tone].solid} label={label} className='h-2.5' />
    </AtomCard>
  )
}
