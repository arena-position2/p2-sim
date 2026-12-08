'use client'

import { type CSSProperties, useEffect, useRef } from 'react'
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

const DEFAULT_COLORS = ['#6366f1', '#ec4899', '#06b6d4']
const DEPTH_MAP: Record<string, number> = { subtle: 0.04, normal: 0.08, deep: 0.14 }

type Orb = {
  layer: number
  bx: number
  by: number
  r: number
  color: string
  alpha: number
  phase: number
  speed: number
}

function seedOrbs(palette: string[]): Orb[] {
  const counts = [3, 6, 14]
  const orbs: Orb[] = []
  let s = 1337
  const rand = () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
  counts.forEach((count, layer) => {
    for (let i = 0; i < count; i += 1) {
      orbs.push({
        layer,
        bx: rand(),
        by: rand(),
        r:
          layer === 0
            ? 0.34 + rand() * 0.16
            : layer === 1
              ? 0.14 + rand() * 0.1
              : 0.03 + rand() * 0.04,
        color: palette[(i + layer) % palette.length] ?? DEFAULT_COLORS[0],
        alpha: layer === 0 ? 0.22 : layer === 1 ? 0.3 : 0.55,
        phase: rand() * Math.PI * 2,
        speed: 0.35 + rand() * 0.45,
      })
    }
  })
  return orbs
}

export default function ParallaxSection({ props }: AtomProps<'parallax_section'>) {
  const title = pick(props, 'title', 'label', 'text')
  const eyebrow = text(props.eyebrow).trim()
  const body = pick(props, 'body', 'subtitle', 'description')
  const bg = color(props.background, '#0f172a')
  const height = clamp(Math.round(num(props.height, 300)), 160, 900)
  const interactive = bool(props.interactive, true)
  const depthKey = text(props.depth, 'normal').trim().toLowerCase()
  const depthFactor = DEPTH_MAP[depthKey] ?? 0.08

  const rawColors = list(props.colors)
    .map((c) => color(c, ''))
    .filter(Boolean)
    .slice(0, 4)
  const palette = rawColors.length ? rawColors : DEFAULT_COLORS
  const paletteKey = palette.join('|')

  const [containerRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0, active: false })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const orbs = seedOrbs(paletteKey.split('|'))
    let raf = 0
    let width = 0
    let h = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t: number) => {
      const p = pointerRef.current
      p.cx += (p.tx - p.cx) * 0.07
      p.cy += (p.ty - p.cy) * 0.07

      ctx.clearRect(0, 0, width, h)
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, h)

      const minDim = Math.min(width, h)
      for (const orb of orbs) {
        const layerScale = (orb.layer + 1) * depthFactor
        const driftX = reduced
          ? 0
          : Math.sin(t * 0.0005 * orb.speed + orb.phase) * (10 + orb.layer * 6)
        const driftY = reduced
          ? 0
          : Math.cos(t * 0.00045 * orb.speed + orb.phase) * (8 + orb.layer * 5)
        const x = orb.bx * width + p.cx * width * layerScale + driftX
        const y = orb.by * h + p.cy * h * layerScale + driftY
        const radius = Math.max(8, orb.r * minDim)

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
        ctx.save()
        ctx.globalAlpha = orb.alpha
        grad.addColorStop(0, orb.color)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    resize()
    draw(0)

    if (reduced || !inView) return

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(canvas)

    const loop = (now: number) => {
      if (!document.hidden) draw(now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [bg, depthFactor, inView, paletteKey])

  const fallbackBg: CSSProperties = {
    height,
    backgroundColor: bg,
    backgroundImage: `radial-gradient(circle at 25% 30%, color-mix(in srgb, ${palette[0]} 28%, transparent), transparent 55%), radial-gradient(circle at 78% 70%, color-mix(in srgb, ${palette[1] ?? palette[0]} 26%, transparent), transparent 55%)`,
  }

  return (
    <section
      ref={containerRef}
      data-a2ui-motion
      onMouseMove={(e) => {
        if (!interactive) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        pointerRef.current.tx = (e.clientX - rect.left) / rect.width - 0.5
        pointerRef.current.ty = (e.clientY - rect.top) / rect.height - 0.5
        pointerRef.current.active = true
      }}
      onMouseLeave={() => {
        pointerRef.current.tx = 0
        pointerRef.current.ty = 0
        pointerRef.current.active = false
      }}
      className='relative flex min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] text-center text-slate-50'
      style={fallbackBg}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className='pointer-events-none absolute inset-0 size-full'
      />
      {eyebrow || title || body ? (
        <div className='relative z-10 max-w-[36rem] px-6 py-8'>
          {eyebrow ? (
            <div className='mb-2 font-bold text-[11px] text-slate-300 uppercase tracking-[0.12em]'>
              {eyebrow}
            </div>
          ) : null}
          {title ? (
            <h2 className='font-extrabold text-[24px] text-white leading-tight tracking-[-0.02em] sm:text-[30px]'>
              {title}
            </h2>
          ) : null}
          {body ? (
            <div className='mt-2.5 text-[14px] text-slate-200/90 leading-relaxed'>
              <Rich value={body} className='text-inherit [&>p]:m-0' />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
