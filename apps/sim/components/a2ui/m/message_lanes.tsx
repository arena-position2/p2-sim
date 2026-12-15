'use client'

import { useEffect, useRef } from 'react'
import { type AtomProps, clamp, color, list, num, Rich, text, useInView } from '../shared'

const DEFAULT_PALETTE = ['#38bdf8', '#a78bfa', '#f472b6']

function hexToRgbTuple(hex: string, fallback: string): string {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return fallback
  const raw = m[1]
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw
  const r = Number.parseInt(full.slice(0, 2), 16)
  const g = Number.parseInt(full.slice(2, 4), 16)
  const b = Number.parseInt(full.slice(4, 6), 16)
  return `${r},${g},${b}`
}

type Lane = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number }
type Packet = { l: number; u: number; v: number; ci: number; w: number }
type Card = { age: number; ci: number }

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

export default function MessageLanes({ props }: AtomProps<'message_lanes'>) {
  const fromLabel = (text(props.from_label, 'agent').trim() || 'agent').slice(0, 24)
  const toLabel = (text(props.to_label, 'surface').trim() || 'surface').slice(0, 24)
  const laneCount = clamp(Math.round(num(props.lanes, 4)), 1, 6)
  const rateWord = text(props.rate, 'normal').toLowerCase()
  const rate = rateWord === 'slow' ? 0.6 : rateWord === 'fast' ? 1.7 : 1
  const height = clamp(Math.round(num(props.height, 320)), 200, 900)
  const bg = color(props.background, '#070a12')
  const bgRgb = hexToRgbTuple(bg, '7,10,18')
  const alignWord = text(props.align, 'center').toLowerCase()
  const align = alignWord === 'left' || alignWord === 'right' ? alignWord : 'center'
  const eyebrow = text(props.eyebrow).trim()
  const title = text(props.title).trim()
  const body = text(props.body).trim()

  const rawColors = list(props.colors)
    .map((c) => color(c, ''))
    .filter((c) => /^#[0-9a-f]{3,6}$/i.test(c))
  const paletteHex = rawColors.length > 0 ? rawColors.slice(0, 4) : DEFAULT_PALETTE
  const paletteRgb = paletteHex.map((c, idx) =>
    hexToRgbTuple(c, idx === 0 ? '56,189,248' : idx === 1 ? '167,139,250' : '244,114,182')
  )
  if (paletteRgb.length < 2) paletteRgb.push(paletteRgb[0])
  const paletteKey = paletteRgb.join('|')

  const [wrapRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const pal = paletteKey.split('|')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    let W = 0
    let H = 0
    let ax = 0
    let ay = 0
    let ar = 0
    let sx = 0
    let sy = 0
    let sw = 0
    let sh = 0
    let flash = 0
    let lanes: Lane[] = []
    let packets: Packet[] = []
    let cards: Card[] = []
    let seed = 42
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    const spawn = (p: Partial<Packet>): Packet => ({
      l: Math.floor(rand() * lanes.length),
      u: -rand() * 0.3,
      v: (0.0035 + rand() * 0.004) * rate,
      ci: Math.floor(rand() * pal.length),
      w: 10 + rand() * 8,
      ...p,
    })

    const pointAt = (lIdx: number, u: number): [number, number] => {
      const L = lanes[lIdx]
      const a = 1 - u
      return [
        a * a * L.x0 + 2 * a * u * L.cx + u * u * L.x1,
        a * a * L.y0 + 2 * a * u * L.cy + u * u * L.y1,
      ]
    }

    const init = () => {
      const rect = canvas.getBoundingClientRect()
      W = Math.max(280, Math.round(rect.width || 640))
      H = height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      ar = Math.min(H * 0.12, 34)
      ax = W * 0.14
      ay = H * 0.5
      sw = Math.min(W * 0.22, 170)
      sh = H * 0.56
      sx = W * 0.86 - sw / 2
      sy = H * 0.5 - sh / 2

      lanes = []
      for (let i = 0; i < laneCount; i += 1) {
        const f = laneCount === 1 ? 0.5 : i / (laneCount - 1)
        lanes.push({
          x0: ax + ar,
          y0: ay + (f - 0.5) * ar * 1.4,
          x1: sx,
          y1: sy + sh * (0.15 + 0.7 * f),
          cx: (ax + sx) / 2,
          cy: ay + (f - 0.5) * H * 0.55,
        })
      }
      packets = []
      const count = laneCount * 3
      for (let j = 0; j < count; j += 1) packets.push(spawn({}))
      cards = []
      flash = 0
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
    }

    const drawFrame = () => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = `rgba(${bgRgb},0.28)`
      ctx.fillRect(0, 0, W, H)

      ctx.lineWidth = 1
      for (let i = 0; i < lanes.length; i += 1) {
        const L = lanes[i]
        ctx.strokeStyle = `rgba(${pal[0]},0.16)`
        ctx.beginPath()
        ctx.moveTo(L.x0, L.y0)
        ctx.quadraticCurveTo(L.cx, L.cy, L.x1, L.y1)
        ctx.stroke()
      }

      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (let i = 0; i < packets.length; i += 1) {
        const p = packets[i]
        p.u += p.v
        if (p.u >= 1) {
          flash = 1
          cards.unshift({ age: 0, ci: p.ci })
          if (cards.length > 3) cards.length = 3
          packets[i] = spawn({})
          continue
        }
        if (p.u < 0) continue
        const q = pointAt(p.l, p.u)
        const q2 = pointAt(p.l, Math.max(0, p.u - 0.02))
        const angle = Math.atan2(q[1] - q2[1], q[0] - q2[0])
        ctx.save()
        ctx.translate(q[0], q[1])
        ctx.rotate(angle)
        ctx.fillStyle = `rgba(${pal[p.ci]},0.95)`
        roundRectPath(ctx, -p.w / 2, -3, p.w, 6, 3)
        ctx.fill()
        ctx.fillStyle = `rgba(${bgRgb},0.9)`
        ctx.fillRect(-p.w / 2 + 3, -1, p.w * 0.35, 2)
        ctx.fillRect(-p.w / 2 + 3 + p.w * 0.42, -1, p.w * 0.22, 2)
        ctx.restore()
      }

      ctx.globalCompositeOperation = 'source-over'
      const g = ctx.createRadialGradient(ax, ay, ar * 0.2, ax, ay, ar * 2.2)
      g.addColorStop(0, `rgba(${pal[0]},0.35)`)
      g.addColorStop(1, `rgba(${pal[0]},0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(ax, ay, ar * 2.2, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.arc(ax, ay, ar, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = `rgb(${pal[0]})`
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(ax, ay, ar * 0.32, 0, Math.PI * 2)
      ctx.fillStyle = `rgb(${pal[0]})`
      ctx.fill()

      flash *= 0.9
      ctx.strokeStyle = `rgba(${pal[1]},${0.35 + flash * 0.65})`
      ctx.lineWidth = 1.5 + flash * 2
      roundRectPath(ctx, sx, sy, sw, sh, 10)
      ctx.fillStyle = `rgba(${bgRgb},0.85)`
      ctx.fill()
      ctx.stroke()

      let cy = sy + 12
      const ch = Math.max(18, (sh - 24 - 16) / 3)
      for (let i = 0; i < cards.length; i += 1) {
        const c = cards[i]
        c.age += 1
        const grow = Math.min(1, c.age / 18)
        const alpha = i === 2 ? Math.max(0, 1 - (c.age - 160) / 60) : 1
        if (alpha <= 0) continue
        ctx.globalAlpha = alpha
        ctx.fillStyle = `rgba(${pal[c.ci]},0.18)`
        ctx.strokeStyle = `rgba(${pal[c.ci]},0.8)`
        ctx.lineWidth = 1
        roundRectPath(ctx, sx + 10, cy, sw - 20, ch * grow, 5)
        ctx.fill()
        ctx.stroke()
        if (grow > 0.6 && ch > 22) {
          ctx.fillStyle = `rgba(${pal[c.ci]},0.9)`
          ctx.fillRect(sx + 18, cy + 8, (sw - 36) * 0.55, 3)
          ctx.fillRect(sx + 18, cy + 15, (sw - 36) * 0.8, 2)
          ctx.fillRect(sx + 18, cy + 20, (sw - 36) * 0.4, 2)
        }
        ctx.globalAlpha = 1
        cy += ch + 8
      }

      ctx.fillStyle = 'rgba(255,255,255,0.82)'
      ctx.font = '600 11px system-ui, -apple-system, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(fromLabel, ax, ay + ar + 8)
      ctx.fillText(toLabel, sx + sw / 2, sy + sh + 8)
    }

    init()
    if (reduced) {
      for (let s = 0; s < 260; s += 1) drawFrame()
      return
    }

    let raf = 0
    let hidden = document.hidden
    const loop = () => {
      if (!hidden && inView) drawFrame()
      raf = window.requestAnimationFrame(loop)
    }
    raf = window.requestAnimationFrame(loop)

    const onVisibility = () => {
      hidden = document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => init()) : null
    ro?.observe(canvas)

    return () => {
      window.cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      ro?.disconnect()
    }
  }, [bg, bgRgb, fromLabel, height, inView, laneCount, paletteKey, rate, toLabel])

  const alignClass =
    align === 'left'
      ? 'items-start text-left'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-center text-center'
  const hasOverlay = Boolean(eyebrow || title || body)

  return (
    <div
      ref={wrapRef}
      data-a2ui-motion
      className='relative min-w-0 overflow-hidden rounded-2xl border border-white/10'
      style={{ backgroundColor: bg, height }}
    >
      <canvas
        ref={canvasRef}
        className='block size-full'
        aria-label={`Message lanes from ${fromLabel} to ${toLabel}`}
      />
      {hasOverlay ? (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1.5 px-6 pt-5 pb-8 ${alignClass}`}
          style={{
            background: `linear-gradient(to bottom, rgba(${bgRgb},0.85) 0%, rgba(${bgRgb},0) 100%)`,
          }}
        >
          {eyebrow ? (
            <div
              className='font-semibold text-[11px] uppercase tracking-[0.1em]'
              style={{ color: paletteHex[0] }}
            >
              {eyebrow}
            </div>
          ) : null}
          {title ? (
            <h3 className='max-w-[36rem] font-bold text-[18px] text-white leading-snug sm:text-[22px]'>
              {title}
            </h3>
          ) : null}
          {body ? <Rich value={body} className='max-w-[36rem] text-[13px] text-white/75' /> : null}
        </div>
      ) : null}
    </div>
  )
}
