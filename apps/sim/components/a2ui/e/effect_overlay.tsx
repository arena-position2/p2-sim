'use client'

import { type CSSProperties, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { type AtomProps, color, MotionStyles, text } from '../shared'

type EffectTrigger = 'confetti' | 'trophy' | 'pulse' | 'fireworks'

const PARTICLE_COLORS = [
  '#ff6b6b',
  '#ffd93d',
  '#6bcb77',
  '#4d96ff',
  '#ff6bd6',
  '#00f2ff',
  '#ff8c00',
  '#c084fc',
]

const EFFECT_CSS = `
@keyframes a2ui-effect_overlay-fall {
  0% { transform: translateY(-14px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(210px) rotate(540deg); opacity: 0; }
}
@keyframes a2ui-effect_overlay-trophy {
  0% { transform: scale(0) rotate(-12deg); opacity: 0; }
  60% { transform: scale(1.15) rotate(4deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}
@keyframes a2ui-effect_overlay-burst {
  0% { transform: translate(0, 0) scale(1); opacity: 1; }
  100% { transform: translate(var(--tx, 0px), var(--ty, 0px)) scale(0.2); opacity: 0; }
}
@keyframes a2ui-effect_overlay-pulse {
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.1); opacity: 1; }
}
@keyframes a2ui-effect_overlay-ring {
  0% { transform: scale(1); opacity: 0.65; }
  100% { transform: scale(2.2); opacity: 0; }
}
`

export default function EffectOverlay({ props, emit }: AtomProps<'effect_overlay'>) {
  const rawTrigger = text(props.trigger, 'confetti').toLowerCase()
  const trigger: EffectTrigger =
    rawTrigger === 'trophy' || rawTrigger === 'pulse' || rawTrigger === 'fireworks'
      ? rawTrigger
      : 'confetti'
  const status = text(props.status)
  const message = text(props.message)
  const accent = color(props.color, '#00f2ff')
  const [run, setRun] = useState(0)

  const particles = Array.from({ length: 26 }, (_, i) => {
    const col = PARTICLE_COLORS[i % PARTICLE_COLORS.length]
    if (trigger === 'fireworks') {
      const angle = (i / 26) * Math.PI * 2
      const dist = 54 + (i % 4) * 20
      const tx = Math.round(Math.cos(angle) * dist)
      const ty = Math.round(Math.sin(angle) * dist)
      const delay = ((i % 5) * 0.08).toFixed(2)
      const dur = (0.9 + (i % 4) * 0.2).toFixed(2)
      return { col, tx, ty, delay, dur, size: i % 3 === 0 ? 7 : 5 }
    }
    const left = (i * 37 + 5) % 96
    const delay = (((i * 7) % 110) / 100).toFixed(2)
    const dur = ((110 + ((i * 6) % 90)) / 100).toFixed(2)
    const width = i % 3 === 0 ? 7 : 9
    const height = i % 4 === 0 ? 11 : 7
    return { col, left, delay, dur, width, height }
  })

  const icon = trigger === 'trophy' ? '🏆' : trigger === 'fireworks' ? '🎆' : '🎉'

  return (
    <section
      data-a2ui-motion
      className='relative min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#0a0f1e] text-white'
    >
      <MotionStyles />
      <style href='a2ui-effect-overlay' precedence='default'>
        {EFFECT_CSS}
      </style>

      <div className='flex items-center justify-between gap-2 px-4 pt-3'>
        <div className='font-semibold text-[11px] text-slate-400 uppercase tracking-[0.09em]'>
          {status || trigger}
        </div>
        <button
          type='button'
          onClick={() => {
            setRun((n) => n + 1)
            emit('press')
          }}
          className='inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-medium text-[11px] text-slate-300 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <RotateCcw className='size-3' />
          Replay
        </button>
      </div>

      {trigger === 'pulse' ? (
        <div key={run} className='flex flex-wrap items-center justify-center gap-4 px-5 py-8'>
          <div className='relative flex size-12 shrink-0 items-center justify-center'>
            <span
              aria-hidden
              className='absolute inset-0 rounded-full'
              style={{
                background: accent,
                animation: 'a2ui-effect_overlay-ring 1.6s ease-out infinite',
              }}
            />
            <span
              aria-hidden
              className='relative size-11 rounded-full'
              style={{
                background: accent,
                animation: 'a2ui-effect_overlay-pulse 1.6s ease-in-out infinite',
              }}
            />
          </div>
          {message ? <div className='font-semibold text-[15px] text-white'>{message}</div> : null}
        </div>
      ) : (
        <div
          key={run}
          className='relative flex min-h-[164px] flex-col items-center justify-center overflow-hidden px-5 py-6'
        >
          <div aria-hidden className='pointer-events-none absolute inset-0'>
            {particles.map((p, index) => {
              if (trigger === 'fireworks' && 'tx' in p) {
                const style = {
                  left: '50%',
                  top: '50%',
                  width: p.size,
                  height: p.size,
                  background: p.col,
                  '--tx': `${p.tx}px`,
                  '--ty': `${p.ty}px`,
                  animation: `a2ui-effect_overlay-burst ${p.dur}s ${p.delay}s ease-out forwards`,
                } as CSSProperties
                return <span key={index} className='absolute rounded-full' style={style} />
              }
              if ('left' in p) {
                return (
                  <span
                    key={index}
                    className='absolute top-0 rounded-[2px]'
                    style={{
                      left: `${p.left}%`,
                      width: p.width,
                      height: p.height,
                      background: p.col,
                      animation: `a2ui-effect_overlay-fall ${p.dur}s ${p.delay}s ease-in forwards`,
                    }}
                  />
                )
              }
              return null
            })}
          </div>
          <div
            className='relative z-10 text-[48px] leading-none'
            style={
              trigger === 'trophy'
                ? {
                    animation: 'a2ui-effect_overlay-trophy 520ms cubic-bezier(.34,1.56,.64,1) both',
                  }
                : undefined
            }
          >
            {icon}
          </div>
          {message ? (
            <div className='relative z-10 mt-2 text-center font-bold text-[15px] text-white'>
              {message}
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}
