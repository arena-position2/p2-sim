'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  num,
  type Rec,
  text,
} from '../shared'

const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DEFAULT_SCALE = ['var(--aurora-glass2)', '#d0e2ff', '#4589ff', '#0043ce', '#001d6c']

function parseIsoDate(s: string): { year: number; month: number; day: number } | null {
  const m = s.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { year, month, day }
}

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export default function HeatmapCalendar({ props }: AtomProps<'heatmap_calendar'>) {
  const [hovered, setHovered] = useState<{ date: string; count: number } | null>(null)

  const title = text(props.title)
  const unit = text(props.unit).trim()
  const monthsCount = clamp(Math.round(num(props.months, 3)), 1, 12)

  const rawColors = list(props.color_scale)
    .map((c) => text(c).trim())
    .filter(Boolean)
    .map((c) => color(c, ''))
  const palette = rawColors.filter(Boolean).length >= 2 ? rawColors.filter(Boolean) : DEFAULT_SCALE

  const lookup = new Map<string, number>()
  let latestDate: { year: number; month: number; day: number } | null = null

  const rawData = props.data
  if (Array.isArray(rawData)) {
    for (const entry of rawData) {
      if (!isRec(entry)) continue
      const d = text((entry as Rec).date).trim()
      const parsed = parseIsoDate(d)
      if (!parsed) continue
      const val = Math.max(0, num((entry as Rec).count ?? (entry as Rec).value, 0))
      lookup.set(d, (lookup.get(d) ?? 0) + val)
      if (
        !latestDate ||
        parsed.year > latestDate.year ||
        (parsed.year === latestDate.year && parsed.month > latestDate.month) ||
        (parsed.year === latestDate.year &&
          parsed.month === latestDate.month &&
          parsed.day > latestDate.day)
      ) {
        latestDate = parsed
      }
    }
  } else if (isRec(rawData)) {
    for (const [d, v] of Object.entries(rawData)) {
      const parsed = parseIsoDate(d)
      if (!parsed) continue
      const val = Math.max(0, num(v, 0))
      lookup.set(d, val)
      if (
        !latestDate ||
        parsed.year > latestDate.year ||
        (parsed.year === latestDate.year && parsed.month > latestDate.month)
      ) {
        latestDate = parsed
      }
    }
  }

  if (lookup.size === 0 && !title) {
    return (
      <AtomCard>
        <EmptyNote>No calendar activity data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const maxVal = Math.max(1, ...lookup.values())
  const now = new Date()
  const anchorYear = latestDate ? latestDate.year : now.getFullYear()
  const anchorMonth = latestDate ? latestDate.month : now.getMonth() + 1

  const colorFor = (val: number) => {
    if (val <= 0) return palette[0]
    const ratio = val / maxVal
    const idx = Math.min(Math.floor(ratio * (palette.length - 1)) + 1, palette.length - 1)
    return palette[idx]
  }

  const monthBlocks = Array.from({ length: monthsCount }, (_, idx) => {
    const offset = monthsCount - 1 - idx
    let month = anchorMonth - offset
    let year = anchorYear
    while (month <= 0) {
      month += 12
      year -= 1
    }
    const daysInMonth = new Date(year, month, 0).getDate()
    const jsDow = new Date(year, month - 1, 1).getDay()
    const mondayDow = (jsDow + 6) % 7

    const cells: Array<{ date: string; count: number } | null> = Array.from(
      { length: mondayDow },
      () => null
    )
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dStr = isoDate(year, month, day)
      cells.push({ date: dStr, count: lookup.get(dStr) ?? 0 })
    }
    while (cells.length % 7 !== 0) cells.push(null)

    const weeks: Array<Array<{ date: string; count: number } | null>> = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

    return { year, month, label: `${MONTHS[month - 1]} ${year}`, weeks }
  })

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap gap-4 overflow-x-auto pb-1'>
        {monthBlocks.map((m) => (
          <div key={`${m.year}-${m.month}`} className='shrink-0'>
            <div className='mb-1.5 text-center font-medium text-[12px] text-[var(--aurora-text2)]'>
              {m.label}
            </div>
            <div className='grid grid-cols-7 gap-[3px]'>
              {DOW.map((d) => (
                <div
                  key={d}
                  className='w-4 text-center font-medium text-[9px] text-[var(--aurora-text3)]'
                >
                  {d}
                </div>
              ))}
              {m.weeks
                .flat()
                .map((cell, ci) =>
                  cell ? (
                    <button
                      key={cell.date}
                      type='button'
                      title={`${cell.date}: ${cell.count}${unit ? ` ${unit}` : ''}`}
                      aria-label={`${cell.date}: ${cell.count}${unit ? ` ${unit}` : ''}`}
                      onMouseEnter={() => setHovered(cell)}
                      onFocus={() => setHovered(cell)}
                      onMouseLeave={() => setHovered(null)}
                      className='size-4 rounded-[3px] border border-[var(--aurora-line)] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                      style={{ backgroundColor: colorFor(cell.count) }}
                    />
                  ) : (
                    <div key={`empty-${ci}`} className='size-4' />
                  )
                )}
            </div>
          </div>
        ))}
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--aurora-text3)]'>
        <div className='min-h-[16px]'>
          {hovered ? (
            <span>
              <strong className='font-mono font-semibold text-[var(--aurora-text)]'>
                {hovered.date}
              </strong>
              : {hovered.count}
              {unit ? ` ${unit}` : ''}
            </span>
          ) : (
            <span>Hover a day to inspect activity</span>
          )}
        </div>
        <div className='flex items-center gap-1.5'>
          <span>Less</span>
          {palette.map((c, idx) => (
            <span
              key={idx}
              className='inline-block size-3 rounded-[2px] border border-[var(--aurora-line)]'
              style={{ backgroundColor: c }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </AtomCard>
  )
}
