'use client'

import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  num,
  optNum,
  Pill,
  pick,
  records,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'
import { weatherMeta } from './_tz4-weather'

export default function WeatherOutlook({ props }: AtomProps<'weather_outlook'>) {
  const title = text(props.title, 'OUTLOOK')
  const city = text(props.city)
  const days = records(props.days)

  if (!days.length) {
    return (
      <AtomCard eyebrow={title} actions={city ? <Pill tone='neutral'>{city}</Pill> : undefined}>
        <EmptyNote>No forecast days provided.</EmptyNote>
      </AtomCard>
    )
  }

  const scaleRec = isRec(props.scale) ? props.scale : null
  const dayLos = days.map((d) => optNum(d.lo)).filter((v): v is number => v !== undefined)
  const dayHis = days.map((d) => optNum(d.hi)).filter((v): v is number => v !== undefined)
  const autoMin = dayLos.length ? Math.floor(Math.min(...dayLos) / 5) * 5 : 10
  const autoMax = dayHis.length ? Math.ceil(Math.max(...dayHis) / 5) * 5 : 35

  const loBound =
    scaleRec && optNum(scaleRec.min) !== undefined ? num(scaleRec.min, autoMin) : autoMin
  const hiBound =
    scaleRec && optNum(scaleRec.max) !== undefined
      ? num(scaleRec.max, autoMax)
      : Math.max(autoMax, loBound + 5)
  const span = Math.max(1, hiBound - loBound)

  const pos = (v: number) => clamp(((v - loBound) / span) * 100, 0, 100)

  const gridLines: number[] = []
  const startGrid = Math.ceil(loBound / 5) * 5
  for (let g = startGrid; g <= hiBound; g += 5) {
    gridLines.push(g)
  }

  return (
    <AtomCard
      eyebrow={title}
      actions={city ? <Pill tone='neutral'>{city}</Pill> : undefined}
      footer={
        <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text3)]'>
          <span>
            Shared scale {Math.round(loBound)}–{Math.round(hiBound)}°
          </span>
          <span>5° gridlines</span>
        </div>
      }
    >
      <div className='divide-y divide-[var(--aurora-line)]'>
        {days.map((day, index) => {
          const lo = num(day.lo, loBound)
          const hi = num(day.hi, hiBound)
          const left = pos(Math.min(lo, hi))
          const right = pos(Math.max(lo, hi))
          const width = Math.max(right - left, 4)
          const precip = clamp(Math.round(num(day.precip, 0)), 0, 100)
          const wet = precip >= 50
          const meta = weatherMeta(day.code)

          return (
            <div key={index} className='flex items-center gap-2 py-3 first:pt-1 last:pb-1 sm:gap-3'>
              <div className='w-12 shrink-0 sm:w-14'>
                <div className='truncate font-bold text-[13px] text-[var(--aurora-text)] tracking-[0.03em]'>
                  {pick(day, 'label', 'day', 'name') || `Day ${index + 1}`}
                </div>
                {text(day.date) ? (
                  <div className='truncate text-[11px] text-[var(--aurora-text3)]'>
                    {text(day.date)}
                  </div>
                ) : null}
              </div>

              <div
                className='flex w-8 shrink-0 items-center justify-center'
                style={{ color: meta.color }}
              >
                <AtomIcon name={meta.icon} size={20} />
              </div>

              <div className='flex min-w-0 flex-1 items-center gap-2'>
                <span className='w-8 shrink-0 text-right font-mono font-semibold text-[12px] text-[var(--aurora-c2)] tabular-nums'>
                  {Math.round(lo)}°
                </span>
                <div className='relative h-6 min-w-0 flex-1 rounded-md bg-[var(--aurora-track)]/40'>
                  {gridLines.map((g) => (
                    <span
                      key={g}
                      aria-hidden
                      className='pointer-events-none absolute inset-y-0 border-[var(--aurora-line)] border-l'
                      style={{ left: `${pos(g).toFixed(1)}%` }}
                    />
                  ))}
                  <div
                    className='absolute top-1 h-4 rounded-full'
                    style={{
                      left: `${left.toFixed(1)}%`,
                      width: `${Math.min(100 - left, width).toFixed(1)}%`,
                      background:
                        'linear-gradient(90deg, var(--aurora-c2), var(--aurora-warn-text))',
                    }}
                  />
                </div>
                <span className='w-8 shrink-0 font-mono font-semibold text-[12px] text-[var(--aurora-warn-text)] tabular-nums'>
                  {Math.round(hi)}°
                </span>
              </div>

              <div className='w-12 shrink-0 text-right'>
                <Pill tone={wet ? 'info' : 'neutral'} className='font-mono tabular-nums'>
                  {precip}%
                </Pill>
              </div>
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
