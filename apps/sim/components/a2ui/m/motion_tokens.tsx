'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { AtomCard, type AtomProps, color, Eyebrow, Pill, text } from '../shared'

interface EaseToken {
  name: string
  bezier: [number, number, number, number]
  note: string
}

const EASE_TOKENS: EaseToken[] = [
  { name: 'expo-out', bezier: [0.16, 1, 0.3, 1], note: 'arrivals: fast launch, long soft landing' },
  {
    name: 'quint-out',
    bezier: [0.22, 1, 0.36, 1],
    note: 'settling UI: a touch gentler than expo-out',
  },
  { name: 'decelerate', bezier: [0, 0, 0.2, 1], note: 'elements entering from off-screen' },
  { name: 'standard', bezier: [0.4, 0, 0.2, 1], note: 'on-screen moves: cursor glides, reflows' },
  { name: 'emphasized', bezier: [0.2, 0, 0, 1], note: 'the one hero move on a scene' },
  { name: 'quart-in-out', bezier: [0.76, 0, 0.24, 1], note: 'camera moves and wipes' },
  { name: 'expo-in-out', bezier: [0.87, 0, 0.13, 1], note: 'big symmetric transitions' },
  { name: 'accelerate', bezier: [0.4, 0, 1, 1], note: 'exits: leaving the stage' },
  {
    name: 'overshoot',
    bezier: [0.34, 1.56, 0.64, 1],
    note: 'playful landings (use once, sparingly)',
  },
  {
    name: 'anticipate',
    bezier: [0.68, -0.55, 0.27, 1.55],
    note: 'wind-up before a move (use once)',
  },
  { name: 'ease', bezier: [0.25, 0.1, 0.25, 1], note: 'CSS default' },
  { name: 'ease-in', bezier: [0.42, 0, 1, 1], note: 'CSS ease-in' },
  { name: 'ease-out', bezier: [0, 0, 0.58, 1], note: 'CSS ease-out' },
  { name: 'ease-in-out', bezier: [0.42, 0, 0.58, 1], note: 'CSS ease-in-out' },
  { name: 'linear', bezier: [0, 0, 1, 1], note: 'progress bars and loops only' },
]

const DURATIONS: Array<{ name: string; ms: number }> = [
  { name: 'instant', ms: 120 },
  { name: 'quick', ms: 240 },
  { name: 'base', ms: 400 },
  { name: 'slow', ms: 640 },
  { name: 'cinematic', ms: 1000 },
]

const ENTER_EFFECTS = [
  'fade',
  'rise',
  'drop',
  'slide-left',
  'slide-right',
  'scale',
  'blur',
  'wipe',
  'pop',
]

const TOKEN_KEYFRAMES = `
@keyframes a2ui-motion_tokens-run {
  from { left: 2px; }
  to { left: calc(100% - 14px); }
}
@media (prefers-reduced-motion: reduce) {
  [data-a2ui-motion-token-dot] {
    animation: none !important;
  }
}
`

export default function MotionTokens({ props }: AtomProps<'motion_tokens'>) {
  const rawShow = text(props.show, 'both').toLowerCase()
  const show = rawShow === 'ease' || rawShow === 'duration' ? rawShow : 'both'
  const accent = color(props.accent, 'var(--aurora-accent)')
  const [running, setRunning] = useState(true)

  return (
    <AtomCard
      eyebrow='Motion tokens'
      actions={
        show !== 'duration' ? (
          <button
            type='button'
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'Pause easing preview' : 'Play easing preview'}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {running ? <Pause className='size-3' /> : <Play className='size-3' />}
            {running ? 'Pause' : 'Play'}
          </button>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-4'
    >
      <style href='a2ui-motion_tokens' precedence='default'>
        {TOKEN_KEYFRAMES}
      </style>

      {show !== 'duration' ? (
        <div data-a2ui-motion className='flex flex-col divide-y divide-[var(--aurora-line)]'>
          {EASE_TOKENS.map((tok) => {
            const css = `cubic-bezier(${tok.bezier.join(',')})`
            return (
              <div
                key={tok.name}
                className='grid grid-cols-1 gap-x-4 gap-y-1.5 py-2.5 sm:grid-cols-[120px_1fr] sm:items-center'
              >
                <div className='font-mono font-semibold text-[12px] text-[var(--aurora-text)]'>
                  {tok.name}
                </div>
                <div className='relative h-4 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'>
                  <span
                    data-a2ui-motion-token-dot
                    aria-hidden='true'
                    className='absolute top-0.5 size-3 rounded-full'
                    style={{
                      left: '2px',
                      background: accent,
                      animation: `a2ui-motion_tokens-run 2200ms ${css} infinite alternate`,
                      animationPlayState: running ? 'running' : 'paused',
                    }}
                  />
                </div>
                <div className='hidden sm:block' />
                <div className='text-[11px] text-[var(--aurora-text3)]'>
                  <span className='font-mono text-[var(--aurora-text2)]'>{css}</span>
                  {' · '}
                  {tok.note}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      {show !== 'ease' ? (
        <div>
          <Eyebrow className='mb-2'>Durations</Eyebrow>
          <div className='flex flex-col divide-y divide-[var(--aurora-line)]'>
            {DURATIONS.map((d) => (
              <div key={d.name} className='grid grid-cols-[96px_1fr_54px] items-center gap-3 py-2'>
                <span className='font-medium font-mono text-[12px] text-[var(--aurora-text)]'>
                  {d.name}
                </span>
                <div className='h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'>
                  <div
                    className='h-full rounded-full'
                    style={{ width: `${Math.min(100, d.ms / 10)}%`, background: accent }}
                  />
                </div>
                <span className='text-right font-mono text-[11px] text-[var(--aurora-text3)] tabular-nums'>
                  {d.ms}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {show !== 'duration' ? (
        <div className='border-[var(--aurora-line)] border-t pt-3'>
          <Eyebrow className='mb-2'>Enter effects</Eyebrow>
          <div className='flex flex-wrap gap-1.5'>
            {ENTER_EFFECTS.map((fx) => (
              <Pill key={fx} tone='neutral' className='font-mono'>
                {fx}
              </Pill>
            ))}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
