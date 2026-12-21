'use client'

import { useEffect, useRef } from 'react'
import {
  type AtomProps,
  bool,
  clamp,
  color,
  list,
  num,
  pick,
  Rich,
  text,
  useInView,
} from '../shared'

const DEFAULT_PALETTE = ['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4']

const DENSITY_COUNT: Record<string, number> = {
  low: 55,
  normal: 110,
  high: 180,
}

const SPEED_MULT: Record<string, number> = {
  slow: 0.55,
  normal: 1,
  fast: 1.7,
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '').trim()
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    const r = Number.parseInt(clean[0] + clean[0], 16)
    const g = Number.parseInt(clean[1] + clean[1], 16)
    const b = Number.parseInt(clean[2] + clean[2], 16)
    return `${r},${g},${b}`
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    const r = Number.parseInt(clean.slice(0, 2), 16)
    const g = Number.parseInt(clean.slice(2, 4), 16)
    const b = Number.parseInt(clean.slice(4, 6), 16)
    return `${r},${g},${b}`
  }
  return '99,102,241'
}

type Particle = {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  phase: number
  freq: number
  alpha: number
  rgb: string
}

export default function FloatingParticles({ props }: AtomProps<'floating_particles'>) {
  const title = pick(props, 'title', 'label', 'text')
  const eyebrow = text(props.eyebrow)
  const body = text(props.body)
  const bg = color(props.background, '#0f172a')
  const densityKey = text(props.density, 'normal').toLowerCase()
  const speedKey = text(props.speed, 'normal').toLowerCase()
  const count = DENSITY_COUNT[densityKey] ?? 110
  const speed = SPEED_MULT[speedKey] ?? 1
  const height = clamp(Math.round(num(props.height, 240)), 120, 900)
  const interactive = bool(props.interactive, true)

  const rawColors = list(props.colors)
    .map((c) => color(c, ''))
    .filter((c) => /^#[0-9a-f]{3,6}$/i.test(c))
    .slice(0, 4)
  const palette = rawColors.length > 0 ? rawColors : DEFAULT_PALETTE
  const paletteKey = palette.join(',')

  const [viewRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rgbs = paletteKey.split(',').map(hexToRgb)
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    let width = Math.max(1, canvas.clientWidth)
    let h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const depth = 0.35 + ((i * 73) % 100) / 100
      return {
        x: ((i * 197.3) % 1) * width || Math.random() * width,
        y: Math.random() * h,
        r: 4 + depth * 18,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.18 + depth * 0.45) * speed,
        phase: Math.random() * Math.PI * 2,
        freq: 0.004 + Math.random() * 0.008,
        alpha: 0.16 + depth * 0.32,
        rgb: rgbs[i % rgbs.length],
      }
    })

    const draw = (t: number, step: boolean) => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, width, h)
      ctx.globalCompositeOperation = 'lighter'

      const ptr = pointerRef.current
      for (const p of particles) {
        if (step) {
          p.x += p.vx + Math.sin(t * p.freq + p.phase) * 0.35 * speed
          p.y += p.vy

          if (interactive && ptr.active) {
            const dx = p.x - ptr.x
            const dy = p.y - ptr.y
            const distSq = dx * dx + dy * dy
            const radius = 90
            if (distSq > 1 && distSq < radius * radius) {
              const dist = Math.sqrt(distSq)
              const push = ((radius - dist) / radius) * 1.4
              p.x += (dx / dist) * push
              p.y += (dy / dist) * push
            }
          }

          if (p.y < -p.r * 2) {
            p.y = h + p.r * 2
            p.x = Math.random() * width
          }
          if (p.x < -p.r * 2) p.x = width + p.r * 2
          if (p.x > width + p.r * 2) p.x = -p.r * 2
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
        grad.addColorStop(0, `rgba(${p.rgb},${p.alpha.toFixed(2)})`)
        grad.addColorStop(0.5, `rgba(${p.rgb},${(p.alpha * 0.45).toFixed(2)})`)
        grad.addColorStop(1, `rgba(${p.rgb},0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    draw(0, false)
    if (reducedMotion || !inView) return

    let rafId = 0
    let hidden = typeof document !== 'undefined' && document.hidden

    const tick = (now: number) => {
      if (!hidden) draw(now, true)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    const onVisibility = () => {
      hidden = document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)

    let ro: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize)
      ro.observe(canvas)
    }

    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
      ro?.disconnect()
    }
  }, [count, speed, paletteKey, interactive, inView])

  const hasCopy = Boolean(eyebrow || title || body)

  return (
    <div
      ref={viewRef}
      data-a2ui-motion
      className='relative w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)]'
      style={{ height, background: bg }}
      onPointerMove={
        interactive
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              pointerRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                active: true,
              }
            }
          : undefined
      }
      onPointerLeave={
        interactive
          ? () => {
              pointerRef.current.active = false
            }
          : undefined
      }
    >
      <canvas ref={canvasRef} aria-hidden className='absolute inset-0 block size-full' />
      {hasCopy ? (
        <div
          className='relative z-10 flex size-full flex-col items-center justify-center px-6 py-5 text-center'
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.12) 72%, transparent 100%)',
          }}
        >
          {eyebrow ? (
            <div className='mb-1.5 font-semibold text-[11px] text-white/75 uppercase tracking-[0.14em]'>
              {eyebrow}
            </div>
          ) : null}
          {title ? (
            <h3 className='font-bold text-[20px] text-white tracking-[-0.02em] sm:text-[24px]'>
              {title}
            </h3>
          ) : null}
          {body ? (
            <div className='mt-2 max-w-[32rem] text-[13.5px] text-white/80 leading-relaxed'>
              <Rich value={body} className='text-[13.5px] text-white/85' />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
