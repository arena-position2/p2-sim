'use client'

import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  Meter,
  num,
  pick,
  type Rec,
  records,
  text,
} from '../shared'

function toPct(value: unknown, isPercentFlag: boolean): number {
  const raw = num(value, 0)
  const scaled = !isPercentFlag && raw > 0 && raw <= 1 ? raw * 100 : raw
  return Math.round(clamp(scaled, 0, 100))
}

function bandColor(pct: number, override: string): string {
  if (override) return override
  if (pct >= 70) return 'var(--aurora-done)'
  if (pct >= 40) return 'var(--aurora-warn-text)'
  return 'var(--aurora-bad-text)'
}

export default function ConfidenceBar({ props }: AtomProps<'confidence_bar'>) {
  const raw = props as Rec
  const blockLabel = text(props.label)
  const colorOverride = props.color ? color(props.color, '') : ''
  const globalIsPercent = raw.isPercent === true
  const rawItems = Array.isArray(props.items) ? records(props.items).slice(0, 20) : []

  const rows = rawItems.length
    ? rawItems.map((item, idx) => ({
        label: pick(item, 'label', 'name', 'title') || `Item ${idx + 1}`,
        pct: toPct(item.value, item.isPercent === true || globalIsPercent),
      }))
    : [
        {
          label: blockLabel || 'Confidence',
          pct: toPct(props.value, globalIsPercent),
        },
      ]

  return (
    <AtomCard
      title={rawItems.length && blockLabel ? blockLabel : undefined}
      bodyClassName='flex flex-col gap-3'
    >
      {rows.map((row, idx) => {
        const fill = bandColor(row.pct, colorOverride)
        return (
          <div key={idx} className='flex flex-col gap-1.5'>
            <div className='flex items-baseline justify-between gap-2 text-[13px]'>
              <span className='min-w-0 truncate font-medium text-[var(--aurora-text)]'>
                {row.label}
              </span>
              <span className='shrink-0 font-bold font-mono text-[12px]' style={{ color: fill }}>
                {row.pct}%
              </span>
            </div>
            <Meter value={row.pct} color={fill} label={`${row.label}: ${row.pct}%`} />
          </div>
        )
      })}
    </AtomCard>
  )
}
