'use client'

import { useId } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  isRec,
  list,
  Meter,
  num,
  optNum,
  Pill,
  pick,
  type Tone,
  text,
} from '../shared'

export default function SentimentSummary({ props }: AtomProps<'sentiment_summary'>) {
  const title = text(props.title)
  const raw = props as Record<string, unknown>
  const sentimentIndex = clamp(Math.round(num(props.sentiment_index ?? raw.positive, 75)), 0, 100)
  const journey = list(props.emotional_journey)
    .map((v) => optNum(v))
    .filter((v): v is number => v !== undefined && Number.isFinite(v))
  const themes = list(props.themes).filter(isRec)
  const uid = useId().replace(/:/g, '')

  const tone: Tone = sentimentIndex >= 70 ? 'success' : sentimentIndex >= 45 ? 'info' : 'warning'
  const statusLabel =
    sentimentIndex >= 70 ? 'Positive' : sentimentIndex >= 45 ? 'Balanced' : 'Attention'

  const arcLen = 110
  const arcOffset = arcLen - (sentimentIndex / 100) * arcLen

  const journeyPath = (() => {
    if (journey.length < 2) return ''
    const w = 260
    const h = 76
    const pad = 8
    return journey
      .map((val, idx) => {
        const x = pad + (idx / (journey.length - 1)) * (w - pad * 2)
        const clamped = clamp(val, -1, 1)
        const y = h / 2 - clamped * (h / 2 - pad)
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  })()

  return (
    <AtomCard
      title={title || 'Sentiment Summary'}
      actions={
        <Pill tone={tone} dot>
          {statusLabel}
        </Pill>
      }
      bodyClassName='flex flex-col gap-4'
    >
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-[150px_minmax(0,1fr)]'>
        <div className='flex flex-col items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3'>
          <svg
            viewBox='0 0 100 64'
            className='h-20 w-28'
            role='img'
            aria-label={`Sentiment index ${sentimentIndex}%`}
          >
            <defs>
              <linearGradient id={`${uid}-g`} x1='0' y1='0' x2='1' y2='0'>
                <stop offset='0%' stopColor='#f59e0b' />
                <stop offset='50%' stopColor='#38bdf8' />
                <stop offset='100%' stopColor='#10b981' />
              </linearGradient>
            </defs>
            <path
              d='M 15 54 A 35 35 0 0 1 85 54'
              fill='none'
              stroke='var(--aurora-track)'
              strokeWidth='8'
              strokeLinecap='round'
            />
            <path
              d='M 15 54 A 35 35 0 0 1 85 54'
              fill='none'
              stroke={`url(#${uid}-g)`}
              strokeWidth='8'
              strokeLinecap='round'
              strokeDasharray={arcLen}
              strokeDashoffset={arcOffset}
            />
            <text
              x='50'
              y='50'
              textAnchor='middle'
              className='fill-[var(--aurora-text)] font-extrabold text-[18px]'
            >
              {sentimentIndex}%
            </text>
          </svg>
          <span className='font-medium text-[11px] text-[var(--aurora-text3)]'>
            Sentiment index
          </span>
        </div>

        <div className='flex min-w-0 flex-col justify-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3'>
          <div className='flex items-center justify-between font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            <span>Emotional Journey</span>
            <span>{journey.length ? `${journey.length} intervals` : 'Index breakdown'}</span>
          </div>
          {journeyPath ? (
            <svg
              viewBox='0 0 260 76'
              className='h-20 w-full'
              role='img'
              aria-label='Emotional journey over time'
            >
              <line
                x1='8'
                y1='38'
                x2='252'
                y2='38'
                stroke='var(--aurora-line2)'
                strokeDasharray='3 3'
              />
              <path
                d={journeyPath}
                fill='none'
                stroke='var(--aurora-c1, var(--aurora-accent))'
                strokeWidth='2.4'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          ) : (
            <div className='flex flex-col gap-2 py-1'>
              <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text2)]'>
                <span>Positive</span>
                <span className='font-mono font-semibold'>{sentimentIndex}%</span>
              </div>
              <Meter value={sentimentIndex} color='var(--aurora-done)' label='Positive sentiment' />
              <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text2)]'>
                <span>Neutral / Negative</span>
                <span className='font-mono font-semibold'>{100 - sentimentIndex}%</span>
              </div>
              <Meter
                value={100 - sentimentIndex}
                color='var(--aurora-warn-text)'
                label='Remaining sentiment'
              />
            </div>
          )}
        </div>
      </div>

      {themes.length > 0 ? (
        <div className='flex flex-col gap-2'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            Key Themes
          </div>
          <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
            {themes.map((t, idx) => {
              const name = pick(t, 'theme', 'label', 'name', 'title') || `Theme ${idx + 1}`
              const mood = text(t.mood)
              const score = optNum(t.score ?? t.count)
              return (
                <div
                  key={idx}
                  className='flex items-center justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px]'
                >
                  <div className='min-w-0'>
                    <div className='truncate font-medium text-[var(--aurora-text)]'>{name}</div>
                    {mood ? (
                      <div className='text-[11px] text-[var(--aurora-text3)]'>{mood}</div>
                    ) : null}
                  </div>
                  {score !== undefined ? <Pill tone='accent'>{Math.round(score)}</Pill> : null}
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
