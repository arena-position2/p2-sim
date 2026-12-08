'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { type AtomProps, clamp, color, num, text } from '../shared'

export default function CountdownRing({ props, emit }: AtomProps<'countdown_ring'>) {
  const duration = clamp(Math.round(num(props.duration_sec, 60)), 1, 86400)
  const size = clamp(Math.round(num(props.size, 80)), 48, 240)
  const accent = color(props.color ?? props.accent)
  const label = text(props.label)

  const [remaining, setRemaining] = useState(duration)

  useEffect(() => {
    setRemaining(duration)
  }, [duration])

  useEffect(() => {
    if (remaining <= 0) return
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [remaining > 0])

  const strokeWidth = Math.max(4, Math.round(size / 12))
  const r = (size - strokeWidth) / 2
  const cx = size / 2
  const circ = 2 * Math.PI * r
  const progress = remaining / duration
  const dashOffset = circ * (1 - progress)
  const done = remaining === 0

  return (
    <div className='inline-flex flex-col items-center'>
      <button
        type='button'
        onClick={() => {
          if (done) setRemaining(duration)
          emit('press')
        }}
        aria-label={
          label ? `${label}: ${remaining} seconds remaining` : `${remaining} seconds remaining`
        }
        className='relative inline-flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        style={{ width: size, height: size }}
      >
        <svg
          role='img'
          aria-hidden
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className='-rotate-90'
        >
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill='none'
            stroke='var(--aurora-track)'
            strokeWidth={strokeWidth}
          />
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill='none'
            stroke={done ? 'var(--aurora-done)' : accent}
            strokeWidth={strokeWidth}
            strokeLinecap='round'
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            className='transition-[stroke-dashoffset] duration-700 ease-linear'
          />
        </svg>
        <span
          className='absolute inset-0 flex items-center justify-center font-bold font-mono text-[var(--aurora-text)] tabular-nums'
          style={{ fontSize: Math.max(12, Math.round(size * 0.22)) }}
        >
          {done ? (
            <Check
              className='text-[var(--aurora-done)]'
              style={{ width: size * 0.3, height: size * 0.3 }}
            />
          ) : (
            remaining
          )}
        </span>
      </button>
      {label ? (
        <div className='mt-1.5 text-center text-[12px] text-[var(--aurora-text2)]'>{label}</div>
      ) : null}
    </div>
  )
}
