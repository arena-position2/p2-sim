'use client'

import { useEffect, useState } from 'react'
import { AtomCard, type AtomProps, clamp, color, num, optNum, text } from '../shared'

function computeInitialSeconds(props: Record<string, unknown>): number {
  const targetStr = text(props.target_date ?? props.target)
  if (targetStr) {
    const parsed = Date.parse(targetStr)
    if (!Number.isNaN(parsed)) {
      return Math.max(0, Math.floor((parsed - Date.now()) / 1000))
    }
  }
  const hasExplicit =
    optNum(props.hours) !== undefined ||
    optNum(props.minutes) !== undefined ||
    optNum(props.seconds) !== undefined
  const h = clamp(Math.floor(num(props.hours, 0)), 0, 999)
  const m = clamp(Math.floor(num(props.minutes, hasExplicit ? 0 : 4)), 0, 59)
  const s = clamp(Math.floor(num(props.seconds, hasExplicit ? 0 : 59)), 0, 59)
  return h * 3600 + m * 60 + s
}

function DigitPair({ value, unit }: { value: number; unit: string }) {
  const clamped = Math.max(0, Math.min(99, value))
  const d0 = Math.floor(clamped / 10)
  const d1 = clamped % 10
  return (
    <div className='flex flex-col items-center gap-1.5'>
      <div className='flex gap-1'>
        {[d0, d1].map((digit, idx) => (
          <div
            key={idx}
            className='flex h-14 w-10 items-center justify-center rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] font-extrabold font-mono text-[28px] text-[var(--aurora-text)] tabular-nums shadow-sm sm:h-16 sm:w-11 sm:text-[32px]'
          >
            {digit}
          </div>
        ))}
      </div>
      <span className='font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.1em]'>
        {unit}
      </span>
    </div>
  )
}

export default function CountdownTimer({ props }: AtomProps<'countdown_timer'>) {
  const label = text(props.label ?? props.title)
  const accent = color(props.accent)
  const initialTotal = computeInitialSeconds(props)
  const [remaining, setRemaining] = useState(initialTotal)

  useEffect(() => {
    setRemaining(initialTotal)
  }, [initialTotal])

  useEffect(() => {
    if (remaining <= 0) return
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [remaining > 0])

  const days = Math.floor(remaining / 86400)
  const hours = Math.floor((remaining % 86400) / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60
  const showDays = days > 0
  const showHours = showDays || hours > 0 || optNum(props.hours) !== undefined

  const sep = (
    <div
      aria-hidden
      className='pb-5 font-extrabold font-mono text-[26px] leading-none'
      style={{ color: accent }}
    >
      :
    </div>
  )

  return (
    <AtomCard className='inline-block' bodyClassName='flex flex-col items-center'>
      <div
        role='timer'
        aria-live='off'
        className='flex flex-wrap items-center justify-center gap-2'
      >
        {showDays ? (
          <>
            <DigitPair value={days} unit='days' />
            {sep}
          </>
        ) : null}
        {showHours ? (
          <>
            <DigitPair value={hours} unit='hrs' />
            {sep}
          </>
        ) : null}
        <DigitPair value={minutes} unit='min' />
        {sep}
        <DigitPair value={seconds} unit='sec' />
      </div>
      {label ? (
        <div className='mt-3 text-center font-medium text-[13px] text-[var(--aurora-text2)] tracking-[0.04em]'>
          {label}
        </div>
      ) : null}
    </AtomCard>
  )
}
