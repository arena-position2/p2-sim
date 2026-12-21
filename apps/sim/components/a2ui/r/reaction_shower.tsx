'use client'

import { useEffect, useRef, useState } from 'react'
import { AtomCard, type AtomProps, color, list, text } from '../shared'

interface Particle {
  id: number
  emoji: string
  leftPct: number
  delayMs: number
  durationMs: number
}

const DEFAULT_REACTIONS = ['🔥', '💡', '🤯', '👏']
const MAX_PARTICLES = 24

export default function ReactionShower({ props, emit }: AtomProps<'reaction_shower'>) {
  const raw = list(props.reactions)
    .map((item) => text(item).trim())
    .filter(Boolean)
  const reactions = raw.length ? raw : DEFAULT_REACTIONS
  const accent = color(props.accent)

  const [counts, setCounts] = useState<Record<string, number>>({})
  const [particles, setParticles] = useState<Particle[]>([])
  const nextId = useRef(0)
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      for (const timer of activeTimers) clearTimeout(timer)
      activeTimers.clear()
    }
  }, [])

  const trigger = (emoji: string) => {
    setCounts((prev) => ({ ...prev, [emoji]: (prev[emoji] ?? 0) + 1 }))
    emit('press')

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const burst: Particle[] = Array.from({ length: 6 }, (_, i) => {
      nextId.current += 1
      return {
        id: nextId.current,
        emoji,
        leftPct: 10 + ((nextId.current * 29 + i * 17) % 80),
        delayMs: i * 65,
        durationMs: 1400 + (i % 3) * 220,
      }
    })

    setParticles((prev) => [...prev, ...burst].slice(-MAX_PARTICLES))
    const burstIds = new Set(burst.map((p) => p.id))
    const timer = setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !burstIds.has(p.id)))
      timers.current.delete(timer)
    }, 2200)
    timers.current.add(timer)
  }

  return (
    <AtomCard
      className='relative overflow-hidden'
      bodyClassName='flex flex-col items-center gap-4 py-2'
    >
      <style href='a2ui-reaction-shower' precedence='default'>{`
        @keyframes a2ui-reaction-shower-fall {
          0% { transform: translateY(-24px) rotate(0deg); opacity: 0; }
          15% { opacity: 1; }
          100% { transform: translateY(220px) rotate(320deg); opacity: 0; }
        }
      `}</style>

      <div
        aria-hidden
        data-a2ui-motion
        className='pointer-events-none absolute inset-0 overflow-hidden'
      >
        {particles.map((p) => (
          <span
            key={p.id}
            className='absolute top-0 select-none text-[26px]'
            style={{
              left: `${p.leftPct}%`,
              animation: `a2ui-reaction-shower-fall ${p.durationMs}ms ease-in ${p.delayMs}ms forwards`,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      <div
        role='group'
        aria-label='Reaction shower'
        className='relative z-10 flex flex-wrap justify-center gap-2.5'
      >
        {reactions.map((emoji, idx) => (
          <button
            key={`${emoji}-${idx}`}
            type='button'
            aria-label={`React with ${emoji}`}
            onClick={() => trigger(emoji)}
            className='inline-flex cursor-pointer items-center justify-center rounded-2xl border-2 border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-2.5 text-[26px] leading-none transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] active:scale-95'
            style={{ ['--hover-accent' as string]: accent }}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className='relative z-10 flex flex-wrap justify-center gap-4 text-[12px] text-[var(--aurora-text3)]'>
        {reactions.map((emoji, idx) => (
          <span key={`count-${emoji}-${idx}`} className='inline-flex items-center gap-1 font-mono'>
            <span aria-hidden>{emoji}</span>
            <span className='font-semibold text-[var(--aurora-text2)]'>{counts[emoji] ?? 0}</span>
          </span>
        ))}
      </div>
    </AtomCard>
  )
}
