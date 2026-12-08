'use client'

import type { CSSProperties } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  text,
  useInView,
} from '../shared'

const ODOMETER_CSS = `
@keyframes a2ui-number_odometer-roll {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(var(--a2ui-od-to, 0em));
  }
}
`

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export default function NumberOdometer({ props }: AtomProps<'number_odometer'>) {
  const raw = text(props.value, '0').slice(0, 40)
  const label = text(props.label)
  const digitColor = color(props.color, 'var(--aurora-text)')
  const accent = color(props.accent)
  const fontSize = length(props.size, '3rem') ?? '3rem'
  const durationSec = clamp(num(props.duration, 1.2), 0.2, 10)

  const [ref, visible] = useInView<HTMLDivElement>()

  return (
    <div ref={ref} data-a2ui-motion className='flex justify-center'>
      <MotionStyles />
      <style href='a2ui-number_odometer' precedence='default'>
        {ODOMETER_CSS}
      </style>
      <AtomCard
        className='inline-flex w-fit max-w-full flex-col items-center px-6 py-5'
        style={{
          boxShadow: `inset 0 2px 0 0 color-mix(in srgb, ${accent} 50%, transparent)`,
        }}
        bodyClassName='flex flex-col items-center'
      >
        <div
          className='inline-flex flex-wrap items-center justify-center gap-1 font-extrabold font-mono tabular-nums leading-none'
          style={{ fontSize, color: digitColor }}
        >
          <span className='sr-only'>{raw}</span>
          <span aria-hidden className='inline-flex items-center gap-1'>
            {raw.split('').map((ch, idx) => {
              if (ch >= '0' && ch <= '9') {
                const target = Number(ch)
                const delaySec = Number((idx * 0.08).toFixed(2))
                return (
                  <span
                    key={idx}
                    className='inline-flex h-[1.2em] min-w-[0.72em] justify-center overflow-hidden rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-1'
                  >
                    <span
                      className='block'
                      style={
                        {
                          '--a2ui-od-to': `${-target * 1.2}em`,
                          transform: visible ? `translateY(${-target * 1.2}em)` : 'translateY(0)',
                          animation: visible
                            ? `a2ui-number_odometer-roll ${durationSec}s cubic-bezier(0.4, 0, 0.2, 1) ${delaySec}s both`
                            : undefined,
                        } as CSSProperties
                      }
                    >
                      {DIGITS.map((d) => (
                        <span key={d} className='block h-[1.2em] leading-[1.2em]'>
                          {d}
                        </span>
                      ))}
                    </span>
                  </span>
                )
              }
              return (
                <span key={idx} className='px-0.5' style={{ color: accent }}>
                  {ch}
                </span>
              )
            })}
          </span>
        </div>
        {label ? (
          <div className='mt-2.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            {label}
          </div>
        ) : null}
      </AtomCard>
    </div>
  )
}
