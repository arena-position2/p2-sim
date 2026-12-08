'use client'

import { Trophy } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  clamp,
  EmptyNote,
  itemsOf,
  Meter,
  num,
  optNum,
  Pill,
  pick,
  text,
} from '../shared'

const RANK_STYLE = [
  { badge: 'bg-[#facc15]/20 text-[#ca8a04] border-[#facc15]/40', bar: '#eab308', label: '1st' },
  { badge: 'bg-[#94a3b8]/20 text-[#64748b] border-[#94a3b8]/40', bar: '#94a3b8', label: '2nd' },
  { badge: 'bg-[#fb923c]/20 text-[#ea580c] border-[#fb923c]/40', bar: '#f97316', label: '3rd' },
] as const

export default function LeaderboardCard({ props }: AtomProps<'leaderboard_card'>) {
  const title = text(props.title, 'Leaderboard')
  const scoreKey = text(props.score_key)
  const limit = Math.round(clamp(num(props.limit, 10), 1, 20))
  const rawItems = itemsOf(props, 'items', 'rows')

  const entries = rawItems
    .map((item) => {
      const name = pick(item, 'name', 'email', 'label', 'user') || 'Anonymous'
      const scoreVal = optNum(item.score)
      const rawScore = text(item.score)
      const unit = text(item.unit)
      return {
        name,
        avatar: item.avatar ?? item.image,
        scoreNum: scoreVal,
        scoreDisplay: rawScore ? `${rawScore}${unit}` : '—',
      }
    })
    .sort(
      (a, b) => (b.scoreNum ?? Number.NEGATIVE_INFINITY) - (a.scoreNum ?? Number.NEGATIVE_INFINITY)
    )
    .slice(0, limit)

  const topScore = entries.reduce((max, row) => Math.max(max, row.scoreNum ?? 0), 0)

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Trophy aria-hidden className='size-4 text-[var(--aurora-warn-text)]' />
          <span>{title}</span>
        </span>
      }
      actions={scoreKey ? <Pill tone='neutral'>{scoreKey}</Pill> : undefined}
    >
      {!entries.length ? (
        <EmptyNote>No scores yet.</EmptyNote>
      ) : (
        <ol className='flex flex-col gap-2'>
          {entries.map((entry, index) => {
            const top = index < 3 ? RANK_STYLE[index] : null
            const barPct =
              topScore > 0 && entry.scoreNum !== undefined
                ? clamp((entry.scoreNum / topScore) * 100, 0, 100)
                : 0

            return (
              <li
                key={index}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  index === 0
                    ? 'border-[var(--aurora-warn-text)]/30 bg-[var(--aurora-warn-bg)]/35'
                    : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
                }`}
              >
                <span
                  aria-label={`Rank ${index + 1}`}
                  className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full border font-bold text-[11px] tabular-nums ${
                    top
                      ? top.badge
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text3)]'
                  }`}
                >
                  {index + 1}
                </span>
                <Avatar name={entry.name} src={entry.avatar} size={28} />
                <div className='min-w-0 flex-1'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <span className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                      {entry.name}
                    </span>
                    <span className='shrink-0 font-bold font-mono text-[13px] text-[var(--aurora-text)] tabular-nums'>
                      {entry.scoreDisplay}
                    </span>
                  </div>
                  <Meter
                    value={barPct}
                    color={top ? top.bar : 'var(--aurora-accent)'}
                    label={`${entry.name} score`}
                    className='mt-1.5 h-1.5'
                  />
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </AtomCard>
  )
}
