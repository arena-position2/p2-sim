'use client'

import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, color, num, text } from '../shared'

const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function StudyTimer({ props, emit }: AtomProps<'study_timer'>) {
  const label = text(props.label, 'Study Timer')
  const focusMins = clamp(Math.floor(num(props.focus_mins, 25)) || 25, 1, 720)
  const breakMins = clamp(Math.floor(num(props.break_mins, 5)) || 5, 1, 720)
  const accent = color(props.accent, 'var(--aurora-accent)')

  const focusSecs = focusMins * 60
  const breakSecs = breakMins * 60

  const [mode, setMode] = useState<'focus' | 'break'>('focus')
  const [secondsLeft, setSecondsLeft] = useState(focusSecs)
  const [running, setRunning] = useState(false)
  const [startedOnce, setStartedOnce] = useState(false)
  const [sessions, setSessions] = useState(0)

  useEffect(() => {
    setRunning(false)
    setStartedOnce(false)
    setMode('focus')
    setSecondsLeft(focusSecs)
  }, [focusSecs, breakSecs])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setMode((currMode) => {
            if (currMode === 'focus') {
              setSessions((s) => s + 1)
              return 'break'
            }
            return 'focus'
          })
          return mode === 'focus' ? breakSecs : focusSecs
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, mode, focusSecs, breakSecs])

  const totalSecs = mode === 'focus' ? focusSecs : breakSecs
  const progress = totalSecs > 0 ? clamp(secondsLeft / totalSecs, 0, 1) : 0
  const dashOffset = CIRCUMFERENCE * (1 - progress)
  const ringColor = mode === 'focus' ? accent : 'var(--aurora-done)'

  const handleToggle = () => {
    setRunning((prev) => !prev)
    setStartedOnce(true)
    emit('change')
  }

  const handleReset = () => {
    setRunning(false)
    setStartedOnce(false)
    setMode('focus')
    setSecondsLeft(focusSecs)
    emit('change')
  }

  const handleSwitchMode = (nextMode: 'focus' | 'break') => {
    setRunning(false)
    setStartedOnce(false)
    setMode(nextMode)
    setSecondsLeft(nextMode === 'focus' ? focusSecs : breakSecs)
    emit('change')
  }

  return (
    <AtomCard bodyClassName='flex flex-col items-center text-center'>
      <div className='mb-3 inline-flex items-center gap-1.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.1em]'>
        <Timer className='size-3.5' aria-hidden />
        <span>{label}</span>
      </div>

      <div className='mb-4 inline-flex rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-0.5 font-semibold text-[11px]'>
        <button
          type='button'
          onClick={() => handleSwitchMode('focus')}
          className={`cursor-pointer rounded-full px-3 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
            mode === 'focus'
              ? 'text-white'
              : 'text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
          }`}
          style={mode === 'focus' ? { background: accent } : undefined}
        >
          Focus ({focusMins}m)
        </button>
        <button
          type='button'
          onClick={() => handleSwitchMode('break')}
          className={`cursor-pointer rounded-full px-3 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
            mode === 'break'
              ? 'bg-[var(--aurora-done)] text-white'
              : 'text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
          }`}
        >
          Break ({breakMins}m)
        </button>
      </div>

      <div className='relative mb-5 flex size-36 items-center justify-center'>
        <svg className='size-full' viewBox='0 0 100 100' aria-hidden>
          <circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            stroke='var(--aurora-track)'
            strokeWidth='6'
          />
          <circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            stroke={ringColor}
            strokeWidth='6'
            strokeDasharray={CIRCUMFERENCE.toFixed(2)}
            strokeDashoffset={dashOffset.toFixed(2)}
            strokeLinecap='round'
            transform='rotate(-90 50 50)'
            className='transition-[stroke-dashoffset] duration-700 ease-linear'
          />
        </svg>
        <div className='absolute inset-0 flex flex-col items-center justify-center'>
          <span
            className='font-bold text-[10px] uppercase tracking-[0.12em]'
            style={{ color: ringColor }}
          >
            {mode === 'focus' ? 'Focus' : 'Break'}
          </span>
          <span
            aria-live='off'
            className='mt-0.5 font-bold font-mono text-[28px] text-[var(--aurora-text)] tabular-nums leading-none tracking-[-0.03em]'
          >
            {formatClock(secondsLeft)}
          </span>
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-center gap-2.5'>
        <button
          type='button'
          onClick={handleToggle}
          className='inline-flex min-w-[112px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2 font-semibold text-[13px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'
          style={{ background: ringColor }}
        >
          {running ? (
            <Pause className='size-3.5' aria-hidden />
          ) : (
            <Play className='size-3.5' aria-hidden />
          )}
          <span>{running ? 'Pause' : startedOnce ? 'Resume' : 'Start'}</span>
        </button>

        <button
          type='button'
          onClick={handleReset}
          className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-2 font-medium text-[13px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <RotateCcw className='size-3.5' aria-hidden />
          <span>Reset</span>
        </button>
      </div>

      <div className='mt-3 text-[12px] text-[var(--aurora-text3)]'>
        {sessions} {sessions === 1 ? 'session' : 'sessions'} completed
      </div>
    </AtomCard>
  )
}
