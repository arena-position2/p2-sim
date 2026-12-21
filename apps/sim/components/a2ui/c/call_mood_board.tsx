'use client'

import { Sparkles } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  Meter,
  num,
  pick,
  Rich,
  seriesColor,
  TONE,
  text,
  toneOf,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function CallMoodBoard({ props }: AtomProps<'call_mood_board'>) {
  const title = text(props.title)
  const moods = list(props.moods).filter(isRec)
  const themes = list(props.themes).filter(isRec)
  const summary = text(props.summary)

  if (moods.length === 0 && themes.length === 0 && !summary) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No call moods or themes to display.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={
        title ? (
          <span className='inline-flex items-center gap-2'>
            <Sparkles className='size-4 text-[var(--aurora-accent)]' aria-hidden />
            {title}
          </span>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-4'
    >
      {moods.length > 0 ? (
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'>
          {moods.map((m, idx) => {
            const label = pick(m, 'mood', 'label', 'name') || `Mood ${idx + 1}`
            const intensity = clamp(num(m.intensity ?? m.value ?? m.score, 50), 0, 100)
            const moodColor = color(m.color, seriesColor(idx))
            const icon = text(m.icon)
            return (
              <div
                key={idx}
                className='flex flex-col gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3'
              >
                <div className='flex items-center justify-between gap-2'>
                  <span className='inline-flex min-w-0 items-center gap-2 font-semibold text-[13px] text-[var(--aurora-text)]'>
                    {icon ? (
                      <AtomIcon name={icon} size={15} />
                    ) : (
                      <span
                        aria-hidden
                        className='size-2 shrink-0 rounded-full'
                        style={{ background: moodColor }}
                      />
                    )}
                    <span className='truncate'>{label}</span>
                  </span>
                  <span
                    className='shrink-0 font-bold font-mono text-[12px]'
                    style={{ color: moodColor }}
                  >
                    {Math.round(intensity)}%
                  </span>
                </div>
                <Meter value={intensity} color={moodColor} label={label} />
              </div>
            )
          })}
        </div>
      ) : null}

      {themes.length > 0 ? (
        <div className='flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3.5'>
          {themes.map((t, idx) => {
            const term = pick(t, 'term', 'label', 'name', 'keyword')
            if (!term) return null
            const weight = clamp(num(t.weight ?? t.count, 50), 10, 100)
            const sentiment = text(t.sentiment, 'neutral')
            const tone = toneOf(
              sentiment,
              sentiment.toLowerCase() === 'neutral' ? 'info' : 'neutral'
            )
            const style = TONE[tone]
            const fontSize = Math.round(12 + (weight / 100) * 5)
            return (
              <span
                key={idx}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${style.bg} ${style.border} ${style.text}`}
                style={{ fontSize }}
              >
                {term}
                {t.count !== undefined ? (
                  <span className='font-mono text-[11px] opacity-75'>{num(t.count)}</span>
                ) : null}
              </span>
            )
          })}
        </div>
      ) : null}

      {summary ? (
        <div className='rounded-r-xl border-[var(--aurora-accent)] border-l-[3px] bg-[var(--aurora-glass2)] px-4 py-3 text-[13px] text-[var(--aurora-text2)] italic'>
          <Rich value={summary} className='text-[13px] text-[var(--aurora-text2)]' />
        </div>
      ) : null}
    </AtomCard>
  )
}
