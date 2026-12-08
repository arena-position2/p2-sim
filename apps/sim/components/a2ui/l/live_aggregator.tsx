'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  itemsOf,
  Meter,
  num,
  optNum,
  Pill,
  pick,
  seriesColor,
  text,
} from '../shared'

export default function LiveAggregator({ props }: AtomProps<'live_aggregator'>) {
  const items = itemsOf(props, 'items')
  const title = text(props.title)
  const showValues = bool(props.show_values, true)
  const explicitMax = optNum(props.max_value)

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No aggregation data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const parsed = items.map((item, idx) => {
    const rawVal = item.value ?? item.count ?? item.votes ?? 0
    const value = Math.max(0, num(rawVal, 0))
    const label = pick(item, 'label', 'name', 'title') || `Option ${idx + 1}`
    const barColor = text(item.color) ? color(item.color) : seriesColor(idx)
    return { label, value, barColor }
  })

  const total = parsed.reduce((sum, item) => sum + item.value, 0)
  const autoMax = parsed.reduce((max, item) => Math.max(max, item.value), 0)
  const denominator = explicitMax && explicitMax > 0 ? explicitMax : autoMax > 0 ? autoMax : 1

  return (
    <AtomCard
      title={title || undefined}
      actions={<Pill tone='neutral'>{`${items.length} items`}</Pill>}
      bodyClassName='flex flex-col gap-3'
    >
      {parsed.map((item, idx) => {
        const pct = Math.min(100, (item.value / denominator) * 100)
        const displayVal = Number.isInteger(item.value) ? String(item.value) : item.value.toFixed(1)
        const share = total > 0 ? Math.round((item.value / total) * 100) : 0

        return (
          <div key={`${item.label}-${idx}`} className='min-w-0'>
            <div className='mb-1 flex items-baseline justify-between gap-2 text-[13px]'>
              <span className='min-w-0 truncate font-medium text-[var(--aurora-text)]'>
                {item.label}
              </span>
              {showValues ? (
                <span className='shrink-0 font-mono font-semibold text-[12px] text-[var(--aurora-text2)]'>
                  {displayVal}
                  {total > 0 ? (
                    <span className='ml-1.5 text-[var(--aurora-text3)]'>({share}%)</span>
                  ) : null}
                </span>
              ) : null}
            </div>
            <Meter value={pct} color={item.barColor} label={item.label} />
          </div>
        )
      })}
    </AtomCard>
  )
}
