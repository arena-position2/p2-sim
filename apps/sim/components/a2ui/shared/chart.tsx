'use client'

import type { ReactElement, ReactNode } from 'react'
import { ResponsiveContainer } from 'recharts'
import { isRec, list, num, type Rec, records, text } from './coerce'
import { seriesColor } from './tone'
import { AtomCard } from './ui'

/** Axis, grid and tooltip props for Recharts on Aurora tokens. */
export const AXIS_PROPS = {
  stroke: 'var(--aurora-line2)',
  tick: { fill: 'var(--aurora-text3)', fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const

export const GRID_PROPS = {
  stroke: 'var(--aurora-line)',
  strokeDasharray: '3 3',
  vertical: false,
} as const

export const TOOLTIP_PROPS = {
  contentStyle: {
    background: 'var(--aurora-panel)',
    border: '1px solid var(--aurora-line)',
    borderRadius: 12,
    color: 'var(--aurora-text)',
    fontSize: 12,
    boxShadow: 'var(--aurora-shadow)',
  },
  labelStyle: { color: 'var(--aurora-text2)' },
  itemStyle: { color: 'var(--aurora-text)' },
  cursor: { fill: 'var(--aurora-glass2)' },
} as const

export const LEGEND_PROPS = {
  wrapperStyle: { fontSize: 12, color: 'var(--aurora-text2)' },
} as const

/** A chart in an Aurora card with a fixed-height responsive plot area. */
export function ChartFrame({
  title,
  subtitle,
  height = 260,
  children,
  footer,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  height?: number
  children: ReactElement
  footer?: ReactNode
}) {
  return (
    <AtomCard title={title || undefined} subtitle={subtitle || undefined} footer={footer}>
      <div style={{ height }} className='w-full min-w-0'>
        <ResponsiveContainer width='100%' height='100%'>
          {children}
        </ResponsiveContainer>
      </div>
    </AtomCard>
  )
}

export type Series = { key: string; name: string; color: string }
export type ChartData = { rows: Rec[]; series: Series[]; categoryKey: string }

/**
 * Normalizes the chart payload shapes a2ui uses into Recharts rows:
 *   { labels: [...], datasets: [{ label, data: [...] }] }        (Chart.js style)
 *   { labels: [...], values: [...] } or { labels, data: [...] }
 *   { data: [{ label, value }] } or { data: [{ x, y }] }
 *   { series: [{ name, data: [...] }], categories | x_labels: [...] }
 *   { data: { "Jan": 3, "Feb": 5 } }
 */
export function chartData(
  props: Rec,
  valueKeys: string[] = ['value', 'y', 'count', 'amount', 'total']
): ChartData {
  const labels = list(props.labels ?? props.categories ?? props.x_labels ?? props.x ?? props.months)
  const datasets = list(props.datasets ?? props.series).filter(isRec)

  if (datasets.length) {
    const length = Math.max(
      labels.length,
      ...datasets.map((set) => list(set.data ?? set.values).length)
    )
    const series = datasets.map((set, index) => ({
      key: `s${index}`,
      name: text(set.label ?? set.name, `Series ${index + 1}`),
      color: text(set.color ?? set.backgroundColor ?? set.borderColor) || seriesColor(index),
    }))
    const rows = Array.from({ length }, (_, row) => {
      const out: Rec = { label: text(labels[row], String(row + 1)) }
      datasets.forEach((set, index) => {
        const point = list(set.data ?? set.values)[row]
        out[`s${index}`] = isRec(point) ? num(point.y ?? point.value) : num(point)
      })
      return out
    })
    return { rows, series, categoryKey: 'label' }
  }

  const raw = props.data ?? props.values ?? props.points ?? props.items
  if (isRec(raw)) {
    return {
      rows: Object.entries(raw).map(([label, value]) => ({ label, s0: num(value) })),
      series: [
        { key: 's0', name: text(props.label ?? props.series_name, 'Value'), color: seriesColor(0) },
      ],
      categoryKey: 'label',
    }
  }

  const items = list(raw)
  if (items.length && items.every((item) => !isRec(item))) {
    return {
      rows: items.map((value, index) => ({
        label: text(labels[index], String(index + 1)),
        s0: num(value),
      })),
      series: [
        { key: 's0', name: text(props.label ?? props.series_name, 'Value'), color: seriesColor(0) },
      ],
      categoryKey: 'label',
    }
  }

  const objects = records(items)
  const numericKeys = new Set<string>()
  for (const item of objects) {
    for (const [key, value] of Object.entries(item)) {
      if (['label', 'name', 'x', 'category', 'date', 'month', 'period', 'color'].includes(key))
        continue
      if (typeof value === 'number' || (typeof value === 'string' && /^-?[\d,.]+%?$/.test(value)))
        numericKeys.add(key)
    }
  }
  const preferred = valueKeys.filter((key) => numericKeys.has(key))
  const keys = preferred.length ? preferred : [...numericKeys]
  const series = keys.map((key, index) => ({
    key,
    name: key === 'value' || key === 'y' ? text(props.label, 'Value') : key,
    color: seriesColor(index),
  }))
  const rows = objects.map((item, index) => {
    const out: Rec = {
      label: text(
        item.label ??
          item.name ??
          item.x ??
          item.category ??
          item.date ??
          item.month ??
          item.period,
        String(index + 1)
      ),
    }
    if (item.color) out.color = item.color
    for (const key of keys) out[key] = num(item[key])
    return out
  })
  return { rows, series, categoryKey: 'label' }
}

/** A compact SVG sparkline path for an array of numbers, in a 0..width by 0..height box. */
export function sparkPath(values: number[], width: number, height: number, pad = 2): string {
  if (values.length < 2) return ''
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return values
    .map((value, index) => {
      const x = pad + (index / (values.length - 1)) * (width - pad * 2)
      const y = height - pad - ((value - min) / span) * (height - pad * 2)
      return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

/** Linear scale from a domain to a range. */
export function scale(value: number, d0: number, d1: number, r0: number, r1: number): number {
  return d1 === d0 ? (r0 + r1) / 2 : r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)
}

/** Up to `count` round tick values covering min..max. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  if (min === max) return [min]
  const step0 = (max - min) / Math.max(1, count)
  const magnitude = 10 ** Math.floor(Math.log10(step0))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= step0) ?? step0
  const ticks: number[] = []
  for (let value = Math.ceil(min / step) * step; value <= max + step * 1e-9; value += step)
    ticks.push(Number(value.toFixed(10)))
  return ticks
}

/** Compact number display: 1200 becomes 1.2K. */
export function compact(value: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value
  )
}
