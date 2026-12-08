'use client'

import { AtomCard, type AtomProps, EmptyNote, optNum, pick, records, text } from '../shared'
import { WeatherGlyph, weatherMeta } from './_tz4-weather'

export default function WeatherNow({ props }: AtomProps<'weather_now'>) {
  const cityLine = text(props.city_line)
  const stamp = text(props.stamp)
  const temp = optNum(props.temp)
  const condition = text(props.condition)
  const hi = optNum(props.hi)
  const lo = optNum(props.lo)
  const stats = records(props.stats).slice(0, 4)

  if (!cityLine && temp === undefined && !condition && !stats.length) {
    return (
      <AtomCard>
        <EmptyNote>No weather conditions provided.</EmptyNote>
      </AtomCard>
    )
  }

  const meta = weatherMeta(props.code)

  return (
    <AtomCard
      eyebrow={cityLine || 'WEATHER'}
      actions={
        stamp ? <span className='text-[12px] text-[var(--aurora-text3)]'>{stamp}</span> : undefined
      }
    >
      <div className='flex flex-wrap items-center justify-between gap-4 py-1'>
        <div className='min-w-0'>
          {temp !== undefined ? (
            <div className='flex items-start font-bold text-[var(--aurora-text)] leading-none tracking-[-0.04em]'>
              <span className='text-[56px] sm:text-[68px]'>{Math.round(temp)}</span>
              <span className='mt-1 font-semibold text-[28px] text-[var(--aurora-text3)]'>°</span>
            </div>
          ) : null}
          {condition ? (
            <div className='mt-1.5 font-semibold text-[16px]' style={{ color: meta.color }}>
              {condition}
            </div>
          ) : null}
          {hi !== undefined || lo !== undefined ? (
            <div className='mt-1 text-[13px] text-[var(--aurora-text3)]'>
              {hi !== undefined ? (
                <span>
                  H{' '}
                  <strong className='font-semibold text-[var(--aurora-text)]'>
                    {Math.round(hi)}°
                  </strong>
                </span>
              ) : null}
              {hi !== undefined && lo !== undefined ? <span className='mx-1.5'>·</span> : null}
              {lo !== undefined ? (
                <span>
                  L{' '}
                  <strong className='font-semibold text-[var(--aurora-text)]'>
                    {Math.round(lo)}°
                  </strong>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <WeatherGlyph code={props.code} size={44} />
      </div>

      {stats.length ? (
        <div className='mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
          {stats.map((stat, index) => (
            <div
              key={index}
              className='min-w-0 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'
            >
              <div className='truncate font-bold text-[15px] text-[var(--aurora-text)]'>
                {pick(stat, 'value', 'val', 'metric') || '—'}
              </div>
              <div className='mt-0.5 truncate font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
                {pick(stat, 'label', 'name', 'title')}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </AtomCard>
  )
}
