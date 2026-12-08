'use client'

import { useState } from 'react'
import { ArrowUpDown } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  optNum,
  pick,
  rec,
  seriesColor,
  text,
} from '../shared'

type SortMode = 'default' | 'desc' | 'asc'

export default function BenchmarkComparison({ props, emit }: AtomProps<'benchmark_comparison'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading')
  const subtitle = pick(raw, 'subtitle', 'description')
  const entries = itemsOf(raw, 'items', 'benchmarks')
  const [sortMode, setSortMode] = useState<SortMode>('default')

  if (!entries.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No benchmarks provided.</EmptyNote>
      </AtomCard>
    )
  }

  const parsed = entries.map((entry, index) => ({
    label: pick(entry, 'label', 'name', 'title') || `Item ${index + 1}`,
    value: num(entry.value, 0),
    maxValue: optNum(entry.max_value),
    unit: text(entry.unit),
    barColor: color(entry.color, seriesColor(index)),
    index,
  }))

  const globalMax = Math.max(...parsed.map((item) => item.value), 1)
  const sorted =
    sortMode === 'default'
      ? parsed
      : [...parsed].sort((a, b) => (sortMode === 'desc' ? b.value - a.value : a.value - b.value))

  const cycleSort = () => {
    setSortMode((prev) => (prev === 'default' ? 'desc' : prev === 'desc' ? 'asc' : 'default'))
    emit('change')
  }

  return (
    <AtomCard
      title={title || 'Benchmark comparison'}
      subtitle={subtitle || undefined}
      actions={
        parsed.length > 1 ? (
          <button
            type='button'
            onClick={cycleSort}
            className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <ArrowUpDown className='size-3' />
            {sortMode === 'default' ? 'Order' : sortMode === 'desc' ? 'High → Low' : 'Low → High'}
          </button>
        ) : undefined
      }
    >
      <div className='space-y-2.5' role='list' aria-label={title || 'Benchmark comparison'}>
        {sorted.map((item) => {
          const maxV = item.maxValue && item.maxValue > 0 ? item.maxValue : globalMax
          const pct = clamp((item.value / maxV) * 100, 0, 100)
          const formatted = Number.isInteger(item.value)
            ? String(item.value)
            : item.value.toFixed(2).replace(/\.?0+$/, '')
          return (
            <div
              key={`${item.label}-${item.index}`}
              role='listitem'
              className='grid grid-cols-[minmax(0,120px)_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-1.5 odd:bg-[var(--aurora-glass2)]'
            >
              <span
                className='truncate font-medium text-[12px] text-[var(--aurora-text2)]'
                title={item.label}
              >
                {item.label}
              </span>
              <div
                role='progressbar'
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={Math.round(maxV)}
                aria-valuenow={Math.round(item.value)}
                className='h-4 w-full overflow-hidden rounded-md bg-[var(--aurora-track)]'
              >
                <div
                  className='h-full rounded-md transition-[width] duration-500 ease-out'
                  style={{ width: `${pct}%`, background: item.barColor }}
                />
              </div>
              <span className='min-w-[56px] text-right font-mono font-semibold text-[12px] text-[var(--aurora-text)]'>
                {formatted}
                {item.unit ? ` ${item.unit}` : ''}
              </span>
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
