'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  optNum,
  Pill,
  pick,
  rec,
  type Tone,
} from '../shared'

interface DayEntry {
  status: number | null
  date: string
}

function parseDays(raw: unknown): DayEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.slice(-240).map((item, idx) => {
    const rawStatus = isRec(item) ? item.status : item
    let status: number | null = null
    if (rawStatus === true) status = 1
    else if (rawStatus === false) status = 0
    else {
      const n = optNum(rawStatus)
      status = n === undefined ? null : n
    }
    const date = isRec(item)
      ? pick(item, 'date', 'label', 'day') || `Day ${idx + 1}`
      : `Day ${idx + 1}`
    return { status, date }
  })
}

function dayMeta(status: number | null): { color: string; label: string; tone: Tone } {
  if (status === null) return { color: 'var(--aurora-track)', label: 'No data', tone: 'neutral' }
  if (status >= 1) return { color: 'var(--aurora-done)', label: 'Operational', tone: 'success' }
  if (status >= 0.5) return { color: 'var(--aurora-warn-text)', label: 'Degraded', tone: 'warning' }
  return { color: 'var(--aurora-bad-text)', label: 'Outage', tone: 'error' }
}

export default function UptimeTimeline({ props }: AtomProps<'uptime_timeline'>) {
  const raw = rec(props)
  const label = pick(raw, 'label', 'title', 'service', 'name')
  const period = pick(raw, 'period', 'window', 'range')
  const rawPct = optNum(props.uptime ?? raw.uptime_percent)
  const pct = rawPct !== undefined ? clamp(rawPct, 0, 100) : undefined
  const days = parseDays(props.days)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (!days.length && pct === undefined && !label) {
    return <EmptyNote>No uptime data provided.</EmptyNote>
  }

  const pctTone: Tone =
    pct === undefined ? 'neutral' : pct >= 99 ? 'success' : pct >= 95 ? 'warning' : 'error'
  const activeDay = activeIndex !== null ? days[activeIndex] : undefined
  const activeMeta = activeDay ? dayMeta(activeDay.status) : undefined

  return (
    <AtomCard
      title={label || 'Uptime'}
      subtitle={period || undefined}
      actions={
        pct !== undefined ? (
          <Pill tone={pctTone} dot>
            {pct.toFixed(2)}%
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-2.5'
    >
      {days.length > 0 ? (
        <div
          role='list'
          aria-label={`${label || 'Uptime'}${pct !== undefined ? ` ${pct.toFixed(2)}%` : ''}${period ? `, ${period}` : ''}`}
          className='flex h-8 w-full items-stretch gap-[2px] overflow-hidden rounded-lg bg-[var(--aurora-inset)] p-1'
        >
          {days.map((day, idx) => {
            const meta = dayMeta(day.status)
            const selected = activeIndex === idx
            return (
              <button
                key={idx}
                type='button'
                aria-label={`${day.date}: ${meta.label}`}
                title={`${day.date} — ${meta.label}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex((prev) => (prev === idx ? null : prev))}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex((prev) => (prev === idx ? null : prev))}
                className='min-w-[2px] flex-1 cursor-pointer rounded-[2px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                style={{
                  background: meta.color,
                  opacity: activeIndex === null || selected ? 1 : 0.5,
                }}
              />
            )
          })}
        </div>
      ) : (
        <div className='h-6 w-full rounded-lg bg-[var(--aurora-track)]' />
      )}

      <div className='flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
        {activeDay && activeMeta ? (
          <span className='inline-flex items-center gap-2 text-[var(--aurora-text2)]'>
            <span className='font-medium text-[var(--aurora-text)]'>{activeDay.date}</span>
            <Pill tone={activeMeta.tone} dot>
              {activeMeta.label}
            </Pill>
          </span>
        ) : (
          <span>
            {days.length > 0
              ? `${days.length} ${days.length === 1 ? 'day' : 'days'} tracked`
              : 'No daily history'}
          </span>
        )}
        <div className='flex items-center gap-3'>
          <span className='inline-flex items-center gap-1'>
            <span aria-hidden className='size-2 rounded-full bg-[var(--aurora-done)]' />
            Operational
          </span>
          <span className='inline-flex items-center gap-1'>
            <span aria-hidden className='size-2 rounded-full bg-[var(--aurora-warn-text)]' />
            Degraded
          </span>
          <span className='inline-flex items-center gap-1'>
            <span aria-hidden className='size-2 rounded-full bg-[var(--aurora-bad-text)]' />
            Outage
          </span>
        </div>
      </div>
    </AtomCard>
  )
}
