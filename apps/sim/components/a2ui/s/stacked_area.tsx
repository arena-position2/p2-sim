'use client'

import { Area, AreaChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from 'recharts'
import { AtomCard, type AtomProps, color, EmptyNote, num, rec, text } from '../shared'
import {
  AXIS_PROPS,
  ChartFrame,
  chartData,
  GRID_PROPS,
  LEGEND_PROPS,
  TOOLTIP_PROPS,
} from '../shared/chart'

type StackOffset = 'none' | 'expand' | 'silhouette' | 'wiggle'

function parseOffset(value: unknown): StackOffset {
  const word = text(value).trim().toLowerCase()
  if (word === 'expand' || word === 'silhouette' || word === 'wiggle') return word
  return 'none'
}

export default function StackedArea({ props }: AtomProps<'stacked_area'>) {
  const raw = rec(props)
  const title = text(props.title)
  const layout = text(props.layout, 'area').trim().toLowerCase() === 'bars' ? 'bars' : 'area'
  const offset = parseOffset(props.offset)

  const normalized = chartData(raw)
  const series = normalized.series.slice(0, 12).map((s) => ({
    ...s,
    color: color(s.color, s.color),
  }))
  const rows = normalized.rows.slice(0, 60).map((row) => {
    const clean: Record<string, unknown> = { [normalized.categoryKey]: row[normalized.categoryKey] }
    for (const s of series) {
      clean[s.key] = Math.max(0, num(row[s.key], 0))
    }
    return clean
  })

  if (!rows.length || !series.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No stacked area data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const hiddenTable = (
    <table className='sr-only'>
      <thead>
        <tr>
          <th>Category</th>
          {series.map((s) => (
            <th key={s.key}>{s.name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={idx}>
            <td>{text(row[normalized.categoryKey])}</td>
            {series.map((s) => (
              <td key={s.key}>{num(row[s.key], 0)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )

  if (layout === 'bars') {
    const totals = rows.map((row) => series.reduce((sum, s) => sum + num(row[s.key], 0), 0))
    const maxTotal = Math.max(...totals, 1)

    return (
      <AtomCard title={title || undefined}>
        <div className='flex flex-col gap-3'>
          {rows.map((row, idx) => {
            const label = text(row[normalized.categoryKey])
            return (
              <div key={idx} className='flex flex-col gap-1'>
                <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text2)]'>
                  <span className='truncate font-medium'>{label}</span>
                  <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>
                    {totals[idx]}
                  </span>
                </div>
                <div className='flex h-5 w-full overflow-hidden rounded-md bg-[var(--aurora-track)]'>
                  {series.map((s) => {
                    const v = num(row[s.key], 0)
                    const pct = (v / maxTotal) * 100
                    if (pct <= 0) return null
                    return (
                      <div
                        key={s.key}
                        title={`${s.name}: ${v}`}
                        style={{ width: `${pct.toFixed(2)}%`, background: s.color }}
                        className='h-full transition-[width] duration-300'
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
          <div className='mt-1 flex flex-wrap gap-3'>
            {series.map((s) => (
              <span
                key={s.key}
                className='inline-flex items-center gap-1.5 text-[12px] text-[var(--aurora-text2)]'
              >
                <span
                  aria-hidden='true'
                  className='size-2.5 rounded-sm'
                  style={{ background: s.color }}
                />
                {s.name}
              </span>
            ))}
          </div>
        </div>
        {hiddenTable}
      </AtomCard>
    )
  }

  const showYAxis = offset === 'none' || offset === 'expand'

  return (
    <>
      <ChartFrame title={title || undefined} height={280}>
        <AreaChart
          data={rows}
          stackOffset={offset}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid {...GRID_PROPS} />
          <XAxis dataKey={normalized.categoryKey} {...AXIS_PROPS} />
          {showYAxis ? (
            <YAxis
              {...AXIS_PROPS}
              width={44}
              tickFormatter={
                offset === 'expand' ? (v: number) => `${Math.round(v * 100)}%` : undefined
              }
            />
          ) : null}
          <Tooltip {...TOOLTIP_PROPS} />
          <Legend {...LEGEND_PROPS} />
          {series.map((s) => (
            <Area
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.name}
              stackId='1'
              stroke={s.color}
              fill={s.color}
              fillOpacity={0.55}
              strokeWidth={1.75}
            />
          ))}
        </AreaChart>
      </ChartFrame>
      {hiddenTable}
    </>
  )
}
