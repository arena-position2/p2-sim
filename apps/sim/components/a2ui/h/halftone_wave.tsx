'use client'

import { useEffect, useRef } from 'react'
import { type AtomProps, bool, clamp, color, Eyebrow, num, Rich, text, useInView } from '../shared'

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const fz = smooth(z - iz)

  const c000 = hash3(ix, iy, iz)
  const c100 = hash3(ix + 1, iy, iz)
  const c010 = hash3(ix, iy + 1, iz)
  const c110 = hash3(ix + 1, iy + 1, iz)
  const c001 = hash3(ix, iy, iz + 1)
  const c101 = hash3(ix + 1, iy, iz + 1)
  const c011 = hash3(ix, iy + 1, iz + 1)
  const c111 = hash3(ix + 1, iy + 1, iz + 1)

  const x00 = c000 + (c100 - c000) * fx
  const x10 = c010 + (c110 - c010) * fx
  const x01 = c001 + (c101 - c001) * fx
  const x11 = c011 + (c111 - c011) * fx

  const y0 = x00 + (x10 - x00) * fy
  const y1 = x01 + (x11 - x01) * fy
  return y0 + (y1 - y0) * fz
}

function resolveCanvasColor(el: HTMLElement, value: string, fallback: string): string {
  if (!value.startsWith('var(')) return value
  const varName = value.slice(4, -1).trim()
  const resolved = getComputedStyle(el).getPropertyValue(varName).trim()
  return resolved || fallback
}

export default function HalftoneWave({ props }: AtomProps<'halftone_wave'>) {
  const [inViewRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pointerRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null })

  const paper = color(props.paper, '#f7f7f5')
  const ink = color(props.ink, '#0f172a')
  const hasAccent = Boolean(text(props.accent).trim())
  const accent = hasAccent ? color(props.accent, ink) : ink

  const spacingKey = text(props.spacing, 'normal').toLowerCase()
  const spacing = spacingKey === 'fine' ? 10 : spacingKey === 'coarse' ? 20 : 14

  const speedKey = text(props.speed, 'normal').toLowerCase()
  const speed = speedKey === 'slow' ? 0.5 : speedKey === 'fast' ? 1.8 : 1

  const waveRaw = text(props.wave, 'noise').toLowerCase()
  const wave = waveRaw === 'ripple' || waveRaw === 'sweep' ? waveRaw : 'noise'

  const focusRaw = text(props.focus, 'center').toLowerCase()
  const focus = focusRaw === 'left' || focusRaw === 'right' ? focusRaw : 'center'

  const alignRaw = text(props.align, 'left').toLowerCase()
  const align = alignRaw === 'center' || alignRaw === 'right' ? alignRaw : 'left'

  const height = clamp(Math.round(num(props.height, 320)), 160, 900)
  const interactive = bool(props.interactive, true)

  const eyebrow = text(props.eyebrow)
  const title = text(props.title)
  const body = text(props.body)
  const hasCopy = Boolean(eyebrow || title || body)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let width = 0
    let h = height
    let raf = 0
    let t = 0.6
    let lastTs = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width || 600))
      h = Math.max(1, Math.round(rect.height || height))
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const drawFrame = (time: number) => {
      const resolvedPaper = resolveCanvasColor(canvas, paper, '#f7f7f5')
      const resolvedInk = resolveCanvasColor(canvas, ink, '#0f172a')
      const resolvedAcc = resolveCanvasColor(canvas, accent, resolvedInk)

      const fx = width * (focus === 'left' ? 0.25 : focus === 'right' ? 0.75 : 0.5)
      const fy = h * 0.5
      const S = spacing
      const R = S * 0.48
      const D = Math.sqrt(width * width + h * h) || 1
      const mx = interactive ? pointerRef.current.x : null
      const my = interactive ? pointerRef.current.y : null

      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = resolvedPaper
      ctx.fillRect(0, 0, width, h)

      const inkDots: number[] = []
      const accDots: number[] = []
      const ts = time * speed

      for (let y = S * 0.5; y < h; y += S) {
        for (let x = S * 0.5; x < width; x += S) {
          let v: number
          if (wave === 'ripple') {
            const dx = x - fx
            const dy = y - fy
            const d = Math.sqrt(dx * dx + dy * dy)
            v = 0.5 + 0.5 * Math.sin(d * 0.045 - ts * 9) * (1 - Math.min(1, d / D))
            v = v * 0.8 + noise3(x * 0.006, y * 0.006, ts * 0.7) * 0.2
          } else if (wave === 'sweep') {
            v = 0.5 + 0.5 * Math.sin((x + y) * 0.018 - ts * 10)
            v = v * 0.7 + noise3(x * 0.008, y * 0.008, ts) * 0.3
          } else {
            v = noise3(x * 0.0045, y * 0.0045, ts * 1.5)
            v = Math.max(0, Math.min(1, (v - 0.25) * 1.8))
          }
          if (mx !== null && my !== null) {
            const dx = x - mx
            const dy = y - my
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d < 140) v = Math.min(1, v + (1 - d / 140) * 0.6)
          }
          const r = v * v * R
          if (r < 0.35) continue
          ;(v > 0.72 && hasAccent ? accDots : inkDots).push(x, y, r)
        }
      }

      ctx.fillStyle = resolvedInk
      ctx.beginPath()
      for (let i = 0; i < inkDots.length; i += 3) {
        ctx.moveTo(inkDots[i] + inkDots[i + 2], inkDots[i + 1])
        ctx.arc(inkDots[i], inkDots[i + 1], inkDots[i + 2], 0, Math.PI * 2)
      }
      ctx.fill()

      if (accDots.length) {
        ctx.fillStyle = resolvedAcc
        ctx.beginPath()
        for (let j = 0; j < accDots.length; j += 3) {
          ctx.moveTo(accDots[j] + accDots[j + 2], accDots[j + 1])
          ctx.arc(accDots[j], accDots[j + 1], accDots[j + 2], 0, Math.PI * 2)
        }
        ctx.fill()
      }
    }

    resize()
    drawFrame(t)

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize()
            drawFrame(t)
          })
        : null
    ro?.observe(canvas)

    if (reduced || !inView) {
      return () => {
        ro?.disconnect()
      }
    }

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = now
        raf = requestAnimationFrame(tick)
        return
      }
      if (lastTs) t += Math.min(0.05, (now - lastTs) / 1000) * 0.25
      lastTs = now
      drawFrame(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [paper, ink, accent, hasAccent, spacing, speed, wave, focus, height, interactive, inView])

  const alignClass =
    align === 'center'
      ? 'items-center text-center'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-start text-left'

  return (
    <section
      ref={inViewRef}
      data-a2ui-motion
      className='relative w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)]'
      style={{ height, backgroundColor: paper }}
      onPointerMove={
        interactive
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
            }
          : undefined
      }
      onPointerLeave={
        interactive
          ? () => {
              pointerRef.current = { x: null, y: null }
            }
          : undefined
      }
    >
      <canvas ref={canvasRef} aria-hidden className='block size-full' />
      {hasCopy ? (
        <div
          className={`pointer-events-none absolute inset-0 flex flex-col justify-center p-6 sm:p-8 ${alignClass}`}
          style={{
            background: `radial-gradient(ellipse at ${align === 'center' ? '50%' : align === 'right' ? '80%' : '20%'} 50%, color-mix(in srgb, ${paper} 88%, transparent) 0%, color-mix(in srgb, ${paper} 45%, transparent) 60%, transparent 100%)`,
          }}
        >
          <div className='pointer-events-auto max-w-[32rem]' style={{ color: ink }}>
            {eyebrow ? (
              <Eyebrow className='opacity-75'>
                <span style={{ color: hasAccent ? accent : ink }}>{eyebrow}</span>
              </Eyebrow>
            ) : null}
            {title ? (
              <h3
                className='font-bold text-[24px] leading-tight tracking-[-0.02em] sm:text-[28px]'
                style={{ color: ink }}
              >
                {title}
              </h3>
            ) : null}
            {body ? (
              <div className='mt-2 opacity-85' style={{ color: ink }}>
                <Rich value={body} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
