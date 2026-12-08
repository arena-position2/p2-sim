'use client'

import { AtomCard, type AtomProps, bool, color, optNum, text } from '../shared'

const CURRENCY_CODES = new Set([
  'EUR',
  'USD',
  'GBP',
  'CHF',
  'JPY',
  'CAD',
  'AUD',
  'NZD',
  'SEK',
  'NOK',
])

function formatQuantity(value: number | undefined, unit: string): string {
  if (value === undefined) return '—'
  const rounded = Math.abs(value - Math.round(value)) < 0.005
  const formatted = rounded
    ? Math.round(value).toLocaleString('en-US')
    : value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (!unit) return formatted
  const trimmed = unit.trim()
  const isSymbolPrefix = !/^\s/.test(unit) && unit.length <= 3 && !/^[a-zA-Z]+$/.test(trimmed)
  if (isSymbolPrefix) return `${unit}${formatted}`
  if (!/^\s/.test(unit) && CURRENCY_CODES.has(trimmed.toUpperCase()))
    return `${trimmed.toUpperCase()} ${formatted}`
  return `${formatted}${unit}`
}

export default function ActualVsEstimate({ props }: AtomProps<'actual_vs_estimate'>) {
  const label = text(props.label)
  const actual = optNum(props.actual)
  const estimate = optNum(props.estimate)
  const unit = text(props.unit)
  const showTotal = bool(props.show_total, true)
  const actualLabel = text(props.actual_label, 'Actual')
  const estimateLabel = text(props.estimate_label, 'Estimated')
  const totalLabel = text(props.total_label, 'Committed')
  const caption = text(props.caption)
  const accent = color(props.accent, 'var(--aurora-accent)')

  if (!label && actual === undefined && estimate === undefined) return null

  const total = actual !== undefined && estimate !== undefined ? actual + estimate : undefined
  const showBar =
    total !== undefined &&
    total > 0 &&
    actual !== undefined &&
    actual >= 0 &&
    estimate !== undefined &&
    estimate >= 0
  const actualPct = showBar ? Math.min(100, Math.max(0, (actual / total) * 100)) : 0

  return (
    <AtomCard
      eyebrow={label || undefined}
      footer={
        caption ? (
          <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>{caption}</p>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3.5'
    >
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
        <div className='min-w-0 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-3'>
          <div className='truncate font-mono font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            {actualLabel}
          </div>
          <div className='mt-1 truncate font-bold font-mono text-[22px] text-[var(--aurora-text)] tabular-nums leading-tight'>
            {formatQuantity(actual, unit)}
          </div>
        </div>
        <div className='min-w-0 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-3'>
          <div className='truncate font-mono font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            {estimateLabel}
          </div>
          <div className='mt-1 truncate font-bold font-mono text-[22px] text-[var(--aurora-text2)] tabular-nums leading-tight'>
            {formatQuantity(estimate, unit)}
          </div>
        </div>
        {showTotal && total !== undefined ? (
          <div className='min-w-0 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-3'>
            <div className='truncate font-mono font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
              {totalLabel}
            </div>
            <div
              className='mt-1 truncate font-bold font-mono text-[22px] tabular-nums leading-tight'
              style={{ color: accent }}
            >
              {formatQuantity(total, unit)}
            </div>
          </div>
        ) : null}
      </div>

      {showBar ? (
        <div className='flex flex-col gap-1.5'>
          <div
            role='img'
            aria-label={`${Math.round(actualPct)}% ${actualLabel.toLowerCase()}, ${Math.round(100 - actualPct)}% ${estimateLabel.toLowerCase()}`}
            className='flex h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
          >
            <div
              className='h-full transition-[width] duration-500'
              style={{ width: `${actualPct}%`, background: accent }}
            />
            <div
              className='h-full bg-[var(--aurora-line2)] transition-[width] duration-500'
              style={{ width: `${100 - actualPct}%` }}
            />
          </div>
          <div className='flex justify-between font-mono text-[11px] text-[var(--aurora-text3)]'>
            <span>{Math.round(actualPct)}% known</span>
            <span>{Math.round(100 - actualPct)}% projected</span>
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
