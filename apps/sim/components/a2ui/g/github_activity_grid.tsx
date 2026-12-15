'use client'

import { useMemo, useState } from 'react'
import { Flame, GitCommitHorizontal } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, hash, isRec, num, optNum, Pill, text } from '../shared'

const LEVELS = ['var(--aurora-track)', '#0e4429', '#006d32', '#26a641', '#39d353']

interface GridCell {
  week: number
  day: number
  level: number
  label: string
}

export default function GithubActivityGrid({ props }: AtomProps<'github_activity_grid'>) {
  const rec = props as Record<string, unknown>
  const title = text(props.title, 'GitHub Contribution Activity')
  const username = text(props.username).replace(/^@/, '')
  const totalOpt = optNum(props.total_contributions)
  const streakOpt = optNum(props.streak_days)

  const [hovered, setHovered] = useState<string | null>(null)

  const { cells, weekCount, computedTotal, computedStreak } = useMemo(() => {
    const rawActivity = props.activity ?? rec.weeks
    const out: GridCell[] = []
    let weeks = 28
    let sum = 0

    if (Array.isArray(rawActivity) && rawActivity.length > 0 && Array.isArray(rawActivity[0])) {
      // 2D array of weeks -> days
      weeks = Math.min(53, rawActivity.length)
      rawActivity.slice(0, 53).forEach((week, wi) => {
        if (!Array.isArray(week)) return
        week.slice(0, 7).forEach((day, di) => {
          const count = isRec(day) ? num(day.count ?? day.level, 0) : num(day, 0)
          const date = isRec(day) ? text(day.date) : ''
          const lvl = count <= 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4
          sum += Math.max(0, Math.round(count))
          out.push({
            week: wi,
            day: di,
            level: lvl,
            label: `${date || `Week ${wi + 1}, Day ${di + 1}`}: ${Math.round(count)} contribution${count === 1 ? '' : 's'}`,
          })
        })
      })
    } else if (Array.isArray(rawActivity) && rawActivity.length >= 7) {
      // Flat list of 0..4 levels
      weeks = clamp(Math.ceil(rawActivity.length / 7), 4, 53)
      for (let wi = 0; wi < weeks; wi += 1) {
        for (let di = 0; di < 7; di += 1) {
          const idx = wi * 7 + di
          const raw = idx < rawActivity.length ? num(rawActivity[idx], 0) : 0
          const lvl = clamp(Math.round(raw), 0, 4)
          sum += lvl
          out.push({
            week: wi,
            day: di,
            level: lvl,
            label: `Week ${wi + 1}, Day ${di + 1}: level ${lvl}`,
          })
        }
      }
    } else {
      // Deterministic seeded fallback matching Python renderer when activity is absent or scalar
      const seed = hash(username || title || 'github')
      weeks = 28
      for (let wi = 0; wi < weeks; wi += 1) {
        for (let di = 0; di < 7; di += 1) {
          const idx = wi * 7 + di
          const v = (seed * 31 + idx * 17 + (idx % 5) * 13) % 100
          const lvl = v < 48 ? 0 : v < 68 ? 1 : v < 83 ? 2 : v < 94 ? 3 : 4
          sum += lvl
          out.push({
            week: wi,
            day: di,
            level: lvl,
            label: `Week ${wi + 1}, Day ${di + 1}: level ${lvl}`,
          })
        }
      }
    }

    // Compute longest active streak from cells
    let cur = 0
    let best = 0
    for (const c of out) {
      if (c.level > 0) {
        cur += 1
        if (cur > best) best = cur
      } else {
        cur = 0
      }
    }

    return {
      cells: out,
      weekCount: weeks,
      computedTotal: totalOpt ?? sum,
      computedStreak: streakOpt ?? best,
    }
  }, [props.activity, rec.weeks, streakOpt, title, totalOpt, username])

  const cellSize = 10
  const gap = 3
  const padL = 26
  const svgW = padL + weekCount * (cellSize + gap)
  const svgH = 7 * (cellSize + gap) + 4

  return (
    <AtomCard
      title={title}
      actions={username ? <Pill tone='neutral'>@{username}</Pill> : undefined}
      bodyClassName='flex flex-col gap-3'
    >
      <div className='grid grid-cols-2 gap-2.5'>
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5'>
          <div className='flex items-center gap-1.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            <GitCommitHorizontal aria-hidden className='size-3.5 text-[#26a641]' />
            Contributions
          </div>
          <div className='mt-0.5 font-bold font-mono text-[22px] text-[var(--aurora-text)]'>
            {computedTotal.toLocaleString()}
          </div>
        </div>
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5'>
          <div className='flex items-center gap-1.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            <Flame aria-hidden className='size-3.5 text-[#39d353]' />
            Active Streak
          </div>
          <div className='mt-0.5 font-bold font-mono text-[22px] text-[var(--aurora-text)]'>
            {computedStreak}{' '}
            <span className='font-medium text-[12px] text-[var(--aurora-text2)]'>days</span>
          </div>
        </div>
      </div>

      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3'>
        <svg
          role='img'
          aria-label={`Contribution heatmap across ${weekCount} weeks`}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className='block h-auto w-full min-w-[280px]'
        >
          {[
            [1, 'Mon'],
            [3, 'Wed'],
            [5, 'Fri'],
          ].map(([dayIdx, lbl]) => (
            <text
              key={String(lbl)}
              x={padL - 5}
              y={Number(dayIdx) * (cellSize + gap) + cellSize - 1}
              textAnchor='end'
              fontSize='8'
              fill='var(--aurora-text3)'
            >
              {lbl}
            </text>
          ))}

          {cells.map((cell, i) => (
            <rect
              key={i}
              x={padL + cell.week * (cellSize + gap)}
              y={cell.day * (cellSize + gap)}
              width={cellSize}
              height={cellSize}
              rx={2}
              fill={LEVELS[cell.level] ?? LEVELS[0]}
              onMouseEnter={() => setHovered(cell.label)}
              onMouseLeave={() => setHovered(null)}
            >
              <title>{cell.label}</title>
            </rect>
          ))}
        </svg>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--aurora-text3)]'>
        <span className='truncate'>{hovered ?? 'Hover any day to inspect activity'}</span>
        <div className='flex items-center gap-1'>
          <span>Less</span>
          {LEVELS.map((col, idx) => (
            <span
              key={idx}
              aria-hidden
              className='inline-block size-2.5 rounded-[2px]'
              style={{ background: col }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </AtomCard>
  )
}
