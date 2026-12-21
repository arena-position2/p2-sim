'use client'

import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  Pill,
  pick,
  rec,
  records,
  TONE,
  text,
  toneOf,
} from '../shared'

function pulseTone(raw: unknown) {
  const word = text(raw).trim().toLowerCase()
  if (word === 'good' || word === 'up' || word === 'positive') return 'success' as const
  if (word === 'bad' || word === 'down' || word === 'negative') return 'error' as const
  if (word === 'flat' || word === 'neutral') return 'neutral' as const
  return toneOf(raw, 'neutral')
}

export default function StatPulse({ props }: AtomProps<'stat_pulse'>) {
  const title = text(props.title)
  const stamp = text(props.stamp)
  const stats = records(props.stats)
  const trendRec = isRec(props.trend) ? rec(props.trend) : {}
  const rawBars = list(trendRec.bars).slice(0, 6)
  const bars = rawBars.map((v) => Math.max(0, num(v, 0)))
  const labels = list(trendRec.labels).map((l) => text(l))
  const hotIndex = optNum(trendRec.hot_index) ?? -1

  if (!stats.length && !bars.length) {
    return (
      <AtomCard title={title || 'Stat Pulse'}>
        <EmptyNote>No pulse metrics provided.</EmptyNote>
      </AtomCard>
    )
  }

  const maxBar = bars.length ? Math.max(...bars, 1) : 1

  return (
    <AtomCard
      eyebrow={title || 'Stat Pulse'}
      actions={stamp ? <Pill tone='neutral'>{stamp}</Pill> : undefined}
      bodyClassName='flex flex-col gap-5'
    >
      {stats.length > 0 ? (
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
          {stats.map((stat, index) => {
            const tone = pulseTone(stat.tone)
            const delta = text(stat.delta)
            return (
              <div
                key={index}
                className='min-w-0 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3.5'
              >
                <div className='truncate font-bold text-[26px] text-[var(--aurora-text)] leading-tight tracking-[-0.03em]'>
                  {text(stat.value, '—')}
                </div>
                <div className='mt-1 truncate font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
                  {pick(stat, 'label', 'title', 'name')}
                </div>
                {delta ? (
                  <div className={`mt-1.5 truncate font-semibold text-[12px] ${TONE[tone].text}`}>
                    {delta}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}

      {bars.length > 0 ? (
        <div className='flex flex-col gap-2' role='img' aria-label='Trend bar chart'>
          <div className='flex h-24 items-end gap-2.5 px-1 pt-5'>
            {bars.map((val, index) => {
              const pct = Math.max(8, Math.round((val / maxBar) * 100))
              const isHot = index === hotIndex
              return (
                <div
                  key={index}
                  className='flex h-full min-w-0 flex-1 flex-col items-center justify-end'
                >
                  <span
                    className={`mb-1 font-semibold text-[11px] tabular-nums ${
                      isHot ? 'text-[var(--aurora-accent)]' : 'text-[var(--aurora-text3)]'
                    }`}
                  >
                    {val}
                  </span>
                  <div
                    className='w-full rounded-t-md transition-all'
                    style={{
                      height: `${pct}%`,
                      background: isHot ? 'var(--aurora-grad-primary)' : 'var(--aurora-track)',
                    }}
                  />
                </div>
              )
            })}
          </div>
          {labels.length > 0 ? (
            <div className='flex gap-2.5 px-1'>
              {bars.map((_, index) => (
                <div
                  key={index}
                  className='min-w-0 flex-1 truncate text-center font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'
                >
                  {labels[index] ?? ''}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
