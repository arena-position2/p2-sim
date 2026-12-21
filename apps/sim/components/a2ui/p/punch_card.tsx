'use client'

import { useState } from 'react'
import { AtomCard, type AtomProps, color, EmptyNote, isRec, list, num, text } from '../shared'

const DEFAULT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function normalizeMatrix(raw: unknown): number[][] {
  if (!Array.isArray(raw) || raw.length === 0) return []

  // 2D matrix: number[][]
  if (Array.isArray(raw[0])) {
    return raw.slice(0, 14).map((row) => {
      if (!Array.isArray(row)) return []
      return row.slice(0, 48).map((v) => Math.max(0, num(v, 0)))
    })
  }

  // Object list: [{ day, hour, count }]
  if (isRec(raw[0])) {
    const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(0))
    for (const item of raw) {
      if (!isRec(item)) continue
      const d = Math.round(num(item.day, -1))
      const h = Math.round(num(item.hour, -1))
      const c = Math.max(0, num(item.count ?? item.value, 0))
      if (d >= 0 && d < 7 && h >= 0 && h < 24) {
        grid[d][h] = c
      }
    }
    return grid
  }

  return []
}

export default function PunchCard({ props }: AtomProps<'punch_card'>) {
  const matrix = normalizeMatrix(props.data)
  const title = text(props.title)
  const subtitle = text(props.subtitle)
  const dotColor = color(props.color, 'var(--aurora-accent)')

  const rawDays = list(props.labels_days)
    .map((d) => text(d))
    .filter(Boolean)
  const dayLabels = rawDays.length ? rawDays : DEFAULT_DAYS

  const [hovered, setHovered] = useState<{ day: string; col: number; val: number } | null>(null)

  if (!matrix.length || !matrix[0]?.length) {
    return (
      <AtomCard title={title || undefined} subtitle={subtitle || undefined}>
        <EmptyNote>No punch card activity data.</EmptyNote>
      </AtomCard>
    )
  }

  const numRows = matrix.length
  const numCols = Math.max(...matrix.map((r) => r.length))

  let maxVal = 0
  for (const row of matrix) {
    for (const val of row) {
      if (val > maxVal) maxVal = val
    }
  }
  const safeMax = maxVal > 0 ? maxVal : 1

  const cellSize = 24
  const cellGap = 4
  const padL = 44
  const padR = 14
  const padT = 26
  const padB = 12
  const width = padL + numCols * cellSize + (numCols - 1) * cellGap + padR
  const height = padT + numRows * cellSize + (numRows - 1) * cellGap + padB

  return (
    <AtomCard
      title={title || undefined}
      subtitle={subtitle || undefined}
      actions={
        <div
          className='flex items-center gap-1.5 font-mono text-[11px] text-[var(--aurora-text3)]'
          aria-hidden
        >
          <span>Less</span>
          <span
            className='inline-block size-1.5 rounded-full'
            style={{ background: dotColor, opacity: 0.3 }}
          />
          <span
            className='inline-block size-2 rounded-full'
            style={{ background: dotColor, opacity: 0.65 }}
          />
          <span
            className='inline-block size-3 rounded-full'
            style={{ background: dotColor, opacity: 1 }}
          />
          <span>More</span>
        </div>
      }
      bodyClassName='flex flex-col gap-2'
    >
      <div className='w-full overflow-x-auto'>
        <svg
          role='img'
          aria-label={title || 'Activity punch card'}
          viewBox={`0 0 ${width} ${height}`}
          className='block h-auto w-full min-w-[460px]'
        >
          {Array.from({ length: numCols }, (_, c) => {
            if (numCols >= 12 && c % 3 !== 0 && c !== numCols - 1) return null
            const x = padL + c * (cellSize + cellGap) + cellSize / 2
            return (
              <text
                key={`x-${c}`}
                x={x}
                y={padT - 10}
                textAnchor='middle'
                fontSize='9'
                fontFamily='monospace'
                fill='var(--aurora-text3)'
              >
                {String(c).padStart(2, '0')}
              </text>
            )
          })}

          {matrix.map((row, rIdx) => {
            const dayLabel = dayLabels[rIdx] ?? `D${rIdx + 1}`
            const cy = padT + rIdx * (cellSize + cellGap) + cellSize / 2
            return (
              <g key={`row-${rIdx}`}>
                <text
                  x={padL - 10}
                  y={cy + 3}
                  textAnchor='end'
                  fontSize='10'
                  fontFamily='monospace'
                  fill='var(--aurora-text2)'
                >
                  {dayLabel}
                </text>
                {Array.from({ length: numCols }, (_, cIdx) => {
                  const val = row[cIdx] ?? 0
                  const cx = padL + cIdx * (cellSize + cellGap) + cellSize / 2
                  const ratio = val / safeMax
                  const radius = val > 0 ? 3 + ratio * 7.5 : 1.75
                  const fillOpacity = val > 0 ? 0.28 + ratio * 0.72 : 0.22
                  const hourLabel = `${String(cIdx).padStart(2, '0')}:00`
                  return (
                    <circle
                      key={`cell-${rIdx}-${cIdx}`}
                      cx={cx}
                      cy={cy}
                      r={Number(radius.toFixed(1))}
                      fill={val > 0 ? dotColor : 'var(--aurora-text3)'}
                      fillOpacity={Number(fillOpacity.toFixed(2))}
                      className='cursor-pointer transition-opacity hover:opacity-100'
                      onMouseEnter={() => setHovered({ day: dayLabel, col: cIdx, val })}
                      onMouseLeave={() => setHovered(null)}
                    >
                      <title>{`${dayLabel} ${hourLabel} — ${Math.round(val).toLocaleString()}`}</title>
                    </circle>
                  )
                })}
              </g>
            )
          })}
        </svg>
      </div>

      <div className='min-h-[18px] font-mono text-[12px] text-[var(--aurora-text3)]'>
        {hovered
          ? `${hovered.day} ${String(hovered.col).padStart(2, '0')}:00 — ${Math.round(hovered.val).toLocaleString()} events`
          : 'Hover a bubble to inspect activity'}
      </div>
    </AtomCard>
  )
}
