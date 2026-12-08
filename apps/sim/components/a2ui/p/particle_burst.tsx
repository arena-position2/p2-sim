'use client'

import { useCallback, useEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, color, list, num } from '../shared'

const DEFAULT_COLOURS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#34d399', '#60a5fa']

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  born: number
  duration: number
}

export default function ParticleBurst({ props, emit }: AtomProps<'particle_burst'>) {
  const count = clamp(Math.round(num(props.count, 14)), 4, 48)
  const size = clamp(Math.round(num(props.size, 8)), 3, 24)
  const duration = clamp(Math.round(num(props.duration, 700)), 200, 2500)
  const gravity = clamp(num(props.gravity, 1.2), 0, 5)

  const rawColours = list(props.colours ?? (props as Record<string, unknown>).colors)
    .map((c) => color(c, ''))
    .filter(Boolean)
  const colours = rawColours.length ? rawColours : DEFAULT_COLOURS
  const coloursKey = colours.join('|')

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef(0)

  const startLoop = useCallback(() => {
    if (rafRef.current) return
    const tick = (now: number) => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) {
        rafRef.current = 0
        return
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (
        canvas.width !== Math.round(window.innerWidth * dpr) ||
        canvas.height !== Math.round(window.innerHeight * dpr)
      ) {
        canvas.width = Math.round(window.innerWidth * dpr)
        canvas.height = Math.round(window.innerHeight * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      const alive: Particle[] = []
      for (const p of particlesRef.current) {
        const t = (now - p.born) / p.duration
        if (t >= 1) continue
        const ease = 1 - (1 - t) ** 3
        const px = p.x + p.vx * ease
        const py = p.y + p.vy * ease + gravity * 90 * t * t
        ctx.save()
        ctx.globalAlpha = Math.max(0, 1 - t)
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(px, py, p.size / 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        alive.push(p)
      }
      particlesRef.current = alive
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = 0
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [gravity])

  const spawn = useCallback(
    (clientX: number, clientY: number) => {
      if (typeof window === 'undefined') return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const palette = coloursKey.split('|')
      const now = performance.now()
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = 45 + Math.random() * 95
        particlesRef.current.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size,
          color: palette[i % palette.length] ?? DEFAULT_COLOURS[0],
          born: now,
          duration,
        })
      }
      if (particlesRef.current.length > 240) {
        particlesRef.current.splice(0, particlesRef.current.length - 240)
      }
      startLoop()
    },
    [coloursKey, count, duration, size, startLoop]
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onClick = (e: MouseEvent) => spawn(e.clientX, e.clientY)
    window.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('click', onClick)
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
      particlesRef.current = []
    }
  }, [spawn])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        data-a2ui-motion
        className='pointer-events-none fixed inset-0 z-50 size-full'
      />
      <AtomCard bodyClassName='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
            <Sparkles className='size-4' aria-hidden />
          </span>
          <div className='min-w-0'>
            <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>
              Click anywhere for a particle burst
            </div>
            <div className='flex items-center gap-1.5 text-[11px] text-[var(--aurora-text3)]'>
              <span>{count} particles</span>
              <span>·</span>
              <span className='inline-flex items-center gap-1'>
                {colours.slice(0, 6).map((c, idx) => (
                  <span
                    key={idx}
                    aria-hidden
                    className='size-2.5 rounded-full'
                    style={{ background: c }}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
        <button
          type='button'
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            spawn(rect.left + rect.width / 2, rect.top + rect.height / 2)
            emit('press')
          }}
          className='inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-1.5 font-semibold text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          Burst now
        </button>
      </AtomCard>
    </>
  )
}
