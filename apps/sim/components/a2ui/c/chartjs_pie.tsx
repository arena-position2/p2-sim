'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  list,
  num,
  pick,
  rec,
  records,
  seriesColor,
  text,
} from '../shared'
import { TOOLTIP_PROPS } from '../shared/chart'

export default function ChartjsPie({ props }: AtomProps<'chartjs_pie'>) {
  const raw = rec(props)
  const title = text(props.title)
  const variant = text(props.variant, raw.donut === false ? 'pie' : 'donut').toLowerCase()
  const isDonut = variant !== 'pie'
  const showLegend = bool(props.show_legend, true)
  const showLabels = bool(props.show_labels, true)
  const innerLabel = text(raw.inner_label)
  const customColors = list(props.colors)
    .map((c) => text(c))
    .filter(Boolean)

  const slices = records(props.data)
    .map((item, idx) => ({
      label: pick(item, 'label', 'name', 'category') || `Slice ${idx + 1}`,
      value: Math.max(0, num(item.value ?? item.count ?? item.amount)),
      fill: color(item.color ?? customColors[idx], seriesColor(idx)),
    }))
    .filter((s) => s.value > 0)

  const total = slices.reduce((acc, s) => acc + s.value, 0)

  if (slices.length === 0 || total <= 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No pie chart data provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined}>
      <div className='flex flex-col items-center gap-4 sm:flex-row sm:items-center'>
        <div className='relative h-[220px] w-full max-w-[240px] shrink-0'>
          <ResponsiveContainer width='100%' height='100%'>
            <PieChart>
              <Pie
                data={slices}
                dataKey='value'
                nameKey='label'
                cx='50%'
                cy='50%'
                innerRadius={isDonut ? 56 : 0}
                outerRadius={90}
                paddingAngle={slices.length > 1 ? 2 : 0}
                stroke='var(--aurora-card)'
                strokeWidth={2}
                label={
                  showLabels
                    ? ({ percent }: { percent?: number }) =>
                        percent !== undefined && percent >= 0.05
                          ? `${Math.round(percent * 100)}%`
                          : ''
                    : false
                }
                labelLine={false}
              >
                {slices.map((slice, idx) => (
                  <Cell key={idx} fill={slice.fill} />
                ))}
              </Pie>
              <Tooltip
                {...TOOLTIP_PROPS}
                formatter={(val) => {
                  const n = num(val)
                  return [`${n} (${Math.round((n / total) * 100)}%)`, '']
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          {isDonut && innerLabel ? (
            <div className='pointer-events-none absolute inset-0 flex items-center justify-center text-center font-bold text-[13px] text-[var(--aurora-text)]'>
              {innerLabel}
            </div>
          ) : null}
        </div>

        {showLegend ? (
          <ul className='flex min-w-0 flex-1 flex-col gap-2 self-stretch sm:self-center'>
            {slices.map((slice, idx) => {
              const pct = Math.round((slice.value / total) * 100)
              return (
                <li key={idx} className='flex items-center gap-2.5 text-[13px]'>
                  <span
                    className='size-2.5 shrink-0 rounded-sm'
                    style={{ background: slice.fill }}
                  />
                  <span className='min-w-0 flex-1 truncate text-[var(--aurora-text2)]'>
                    {slice.label}
                  </span>
                  <span className='shrink-0 font-mono font-semibold text-[12px] text-[var(--aurora-text)]'>
                    {pct}%
                  </span>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </AtomCard>
  )
}
