'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { type AtomProps, clamp, color, isRec, list, num, optNum, text, useInView } from '../shared'

type Vec3 = { x: number; y: number; z: number }
type GlobeDot = { lat: number; lon: number; label: string; color?: string }
type GlobeArc = { from: [number, number]; to: [number, number]; color?: string }

const D2R = Math.PI / 180

/** Simplified continental outlines as [lon, lat] rings for the earth theme. */
const LAND_RINGS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66],
    [-140, 70],
    [-95, 70],
    [-65, 60],
    [-55, 48],
    [-70, 42],
    [-80, 26],
    [-88, 21],
    [-83, 10],
    [-92, 14],
    [-105, 20],
    [-115, 32],
    [-125, 48],
    [-150, 60],
    [-168, 66],
  ],
  // Greenland
  [
    [-52, 60],
    [-42, 60],
    [-20, 70],
    [-25, 81],
    [-55, 81],
    [-62, 72],
    [-52, 60],
  ],
  // South America
  [
    [-78, 9],
    [-62, 10],
    [-50, 1],
    [-35, -6],
    [-40, -22],
    [-55, -35],
    [-68, -54],
    [-74, -46],
    [-71, -18],
    [-81, -4],
    [-78, 9],
  ],
  // Europe
  [
    [-9, 37],
    [3, 43],
    [0, 50],
    [10, 54],
    [20, 55],
    [30, 60],
    [28, 70],
    [10, 64],
    [-4, 58],
    [-10, 52],
    [-9, 37],
  ],
  // Africa
  [
    [-17, 15],
    [-5, 36],
    [10, 37],
    [32, 31],
    [43, 12],
    [51, 12],
    [40, -10],
    [33, -26],
    [20, -35],
    [14, -22],
    [9, 4],
    [-8, 5],
    [-17, 15],
  ],
  // Asia
  [
    [30, 42],
    [42, 42],
    [60, 55],
    [90, 72],
    [140, 72],
    [170, 66],
    [150, 52],
    [135, 35],
    [122, 31],
    [108, 16],
    [100, 14],
    [90, 22],
    [78, 8],
    [68, 24],
    [55, 25],
    [36, 36],
    [30, 42],
  ],
  // Australia
  [
    [114, -22],
    [130, -12],
    [142, -11],
    [153, -28],
    [146, -38],
    [132, -32],
    [115, -34],
    [114, -22],
  ],
]

function toVec(latDeg: number, lonDeg: number): Vec3 {
  const lat = latDeg * D2R
  const lon = lonDeg * D2R
  const cl = Math.cos(lat)
  return { x: cl * Math.sin(lon), y: Math.sin(lat), z: cl * Math.cos(lon) }
}

function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = clamp(a.x * b.x + a.y * b.y + a.z * b.z, -1, 1)
  const omega = Math.acos(dot)
  if (omega < 0.001) {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
    }
  }
  const s = Math.sin(omega)
  const w1 = Math.sin((1 - t) * omega) / s
  const w2 = Math.sin(t * omega) / s
  return { x: a.x * w1 + b.x * w2, y: a.y * w1 + b.y * w2, z: a.z * w1 + b.z * w2 }
}

function parseHex(raw: string, fallback: [number, number, number]): [number, number, number] {
  const m = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return fallback
  const h = m[1]
  if (h.length === 3) {
    return [
      Number.parseInt(h[0] + h[0], 16),
      Number.parseInt(h[1] + h[1], 16),
      Number.parseInt(h[2] + h[2], 16),
    ]
  }
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16),
  ]
}

function rgba(rgb: [number, number, number], a: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp(a, 0, 1).toFixed(3)})`
}

function parsePoint(v: unknown): [number, number] | null {
  if (!Array.isArray(v) || v.length < 2) return null
  const lat = optNum(v[0])
  const lon = optNum(v[1])
  return lat !== undefined && lon !== undefined
    ? [clamp(lat, -90, 90), clamp(lon, -180, 180)]
    : null
}

export default function Globe3d({ props }: AtomProps<'globe_3d'>) {
  const size = clamp(Math.round(num(props.size, 300)), 180, 480)
  const accentCss = color(props.color ?? props.colour, '#6366f1')
  const speed = clamp(num(props.speed, 0.006), -0.05, 0.05)
  const lines = clamp(Math.round(num(props.lines, 10)), 2, 40)
  const theme = text(props.theme, 'wire').toLowerCase() === 'earth' ? 'earth' : 'wire'

  const dots = useMemo<GlobeDot[]>(() => {
    const out: GlobeDot[] = []
    for (const item of list(props.dots)) {
      if (!isRec(item)) continue
      const lat = optNum(item.lat)
      const lon = optNum(item.lon)
      if (lat === undefined || lon === undefined) continue
      const c = text(item.color ?? item.colour).trim()
      out.push({
        lat: clamp(lat, -90, 90),
        lon: clamp(lon, -180, 180),
        label: text(item.label ?? item.name),
        color: c ? color(c, '#6366f1') : undefined,
      })
    }
    return out
  }, [props.dots])

  const arcs = useMemo<GlobeArc[]>(() => {
    const out: GlobeArc[] = []
    for (const item of list(props.arcs)) {
      if (!isRec(item)) continue
      const from = parsePoint(item.from ?? item.start)
      const to = parsePoint(item.to ?? item.end)
      if (!from || !to) continue
      const c = text(item.color ?? item.colour).trim()
      out.push({ from, to, color: c ? color(c, '#6366f1') : undefined })
    }
    return out
  }, [props.arcs])

  const [inViewRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [paused, setPaused] = useState(false)
  const [dragging, setDragging] = useState(false)

  const stateRef = useRef({
    aY: -0.45,
    aX: 0.25,
    vx: 0,
    vy: 0,
    zoom: 1,
    tzoom: 1,
    drag: false,
    lx: 0,
    ly: 0,
  })

  // Focus initial rotation on the first pin or arc if provided
  useEffect(() => {
    const target = dots[0] ? [dots[0].lat, dots[0].lon] : arcs[0] ? arcs[0].from : null
    if (target) {
      stateRef.current.aY = -target[1] * D2R
      stateRef.current.aX = clamp(target[0] * D2R, -1.2, 1.2)
    }
  }, [dots, arcs])

  const drawRef = useRef<() => void>(() => {})

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const accentRgb = parseHex(accentCss, [99, 102, 241])
    const S = 60
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr

    const projVec = (v: Vec3, cx: number, cy: number, R: number) => {
      const { aY, aX } = stateRef.current
      const cosY = Math.cos(aY)
      const sinY = Math.sin(aY)
      const cosX = Math.cos(aX)
      const sinX = Math.sin(aX)
      const x1 = v.x * cosY + v.z * sinY
      const z1 = -v.x * sinY + v.z * cosY
      const y2 = v.y * cosX - z1 * sinX
      const z2 = v.y * sinX + z1 * cosX
      return { sx: cx + x1 * R, sy: cy - y2 * R, z: z2 }
    }

    const drawFrame = (now: number) => {
      const st = stateRef.current
      if (!st.drag && !reducedMotion && !paused) {
        st.aY += speed + st.vx
        st.aX = clamp(st.aX + st.vy, -1.4, 1.4)
        st.vx *= 0.94
        st.vy *= 0.94
      } else if (!st.drag) {
        st.vx *= 0.85
        st.vy *= 0.85
      }
      st.zoom += (st.tzoom - st.zoom) * 0.14

      ctx.save()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const cx = size / 2
      const cy = size / 2
      const R = size * 0.41 * st.zoom

      // Ambient outer halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.18)
      halo.addColorStop(0, rgba(accentRgb, theme === 'earth' ? 0.24 : 0.16))
      halo.addColorStop(1, rgba(accentRgb, 0))
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2)
      ctx.fill()

      // Sphere fill
      const sphereGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.1, cx, cy, R)
      if (theme === 'earth') {
        sphereGrad.addColorStop(0, '#1e3a8a')
        sphereGrad.addColorStop(0.72, '#0c1a4a')
        sphereGrad.addColorStop(1, '#050914')
      } else {
        sphereGrad.addColorStop(0, rgba(accentRgb, 0.16))
        sphereGrad.addColorStop(1, rgba(accentRgb, 0.04))
      }
      ctx.fillStyle = sphereGrad
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      // Land masses for earth theme
      if (theme === 'earth') {
        ctx.save()
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.clip()
        ctx.beginPath()
        for (const ring of LAND_RINGS) {
          let started = false
          for (const [lon, lat] of ring) {
            const p = projVec(toVec(lat, lon), cx, cy, R)
            if (p.z < 0) {
              started = false
              continue
            }
            if (started) ctx.lineTo(p.sx, p.sy)
            else ctx.moveTo(p.sx, p.sy)
            started = true
          }
        }
        ctx.fillStyle = 'rgba(34, 197, 94, 0.28)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)'
        ctx.lineWidth = 0.8
        ctx.stroke()
        ctx.restore()
      }

      // Graticule (back pass then front pass)
      const passes: Array<{ front: boolean; alpha: number; dash: number[] }> = [
        { front: false, alpha: theme === 'earth' ? 0.08 : 0.14, dash: [3, 4] },
        { front: true, alpha: theme === 'earth' ? 0.26 : 0.42, dash: [] },
      ]
      for (const pass of passes) {
        ctx.setLineDash(pass.dash)
        ctx.lineWidth = pass.front ? 0.9 : 0.6
        ctx.strokeStyle = rgba(accentRgb, pass.alpha)

        // Latitude rings
        for (let i = 1; i < lines; i += 1) {
          const lat = (i / lines) * 180 - 90
          ctx.beginPath()
          let started = false
          for (let j = 0; j <= S; j += 1) {
            const lon = (j / S) * 360 - 180
            const p = projVec(toVec(lat, lon), cx, cy, R)
            if (p.z >= 0 !== pass.front) {
              started = false
              continue
            }
            if (started) ctx.lineTo(p.sx, p.sy)
            else ctx.moveTo(p.sx, p.sy)
            started = true
          }
          ctx.stroke()
        }

        // Longitude meridians
        const meridians = Math.max(4, Math.round(lines * 1.2))
        for (let i = 0; i < meridians; i += 1) {
          const lon = (i / meridians) * 360 - 180
          ctx.beginPath()
          let started = false
          for (let j = 0; j <= S; j += 1) {
            const lat = (j / S) * 180 - 90
            const p = projVec(toVec(lat, lon), cx, cy, R)
            if (p.z >= 0 !== pass.front) {
              started = false
              continue
            }
            if (started) ctx.lineTo(p.sx, p.sy)
            else ctx.moveTo(p.sx, p.sy)
            started = true
          }
          ctx.stroke()
        }
      }
      ctx.setLineDash([])

      // Rim stroke
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.strokeStyle = rgba(accentRgb, 0.55)
      ctx.lineWidth = 1.25
      ctx.stroke()

      // Great-circle arcs
      arcs.forEach((arc, ai) => {
        const v1 = toVec(arc.from[0], arc.from[1])
        const v2 = toVec(arc.to[0], arc.to[1])
        const arcRgb = arc.color ? parseHex(arc.color, accentRgb) : accentRgb
        const segs = 48

        ctx.beginPath()
        let started = false
        for (let i = 0; i <= segs; i += 1) {
          const t = i / segs
          const elev = 1 + Math.sin(t * Math.PI) * 0.08
          const sv = slerp(v1, v2, t)
          const p = projVec({ x: sv.x * elev, y: sv.y * elev, z: sv.z * elev }, cx, cy, R)
          if (p.z < 0) {
            started = false
            continue
          }
          if (started) ctx.lineTo(p.sx, p.sy)
          else ctx.moveTo(p.sx, p.sy)
          started = true
        }
        ctx.strokeStyle = rgba(arcRgb, 0.85)
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Travelling packet dot
        const prog = reducedMotion ? 0.5 : (now / 2600 + ai * 0.33) % 1
        const elev = 1 + Math.sin(prog * Math.PI) * 0.08
        const sv = slerp(v1, v2, prog)
        const pp = projVec({ x: sv.x * elev, y: sv.y * elev, z: sv.z * elev }, cx, cy, R)
        if (pp.z > 0) {
          ctx.beginPath()
          ctx.arc(pp.sx, pp.sy, 3.5, 0, Math.PI * 2)
          ctx.fillStyle = rgba(arcRgb, 1)
          ctx.fill()
          ctx.beginPath()
          ctx.arc(pp.sx, pp.sy, 7.5, 0, Math.PI * 2)
          ctx.strokeStyle = rgba(arcRgb, 0.45)
          ctx.lineWidth = 1
          ctx.stroke()
        }
      })

      // Pin markers
      dots.forEach((dot, i) => {
        const p = projVec(toVec(dot.lat, dot.lon), cx, cy, R)
        if (p.z < -0.05) return
        const dotRgb = dot.color ? parseHex(dot.color, accentRgb) : accentRgb
        const alpha = clamp(p.z + 0.5, 0.25, 1)
        ctx.save()
        ctx.globalAlpha = alpha

        if (!reducedMotion) {
          const phase = (now / 1500 + i * 0.618) % 1
          ctx.beginPath()
          ctx.arc(p.sx, p.sy, 4 + phase * 12, 0, Math.PI * 2)
          ctx.strokeStyle = rgba(dotRgb, (1 - phase) * 0.65)
          ctx.lineWidth = 1.1
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 4, 0, Math.PI * 2)
        ctx.fillStyle = rgba(dotRgb, 1)
        ctx.fill()

        if (dot.label) {
          ctx.font = '600 11px system-ui, -apple-system, sans-serif'
          ctx.fillStyle = rgba(dotRgb, 0.95)
          ctx.fillText(dot.label, p.sx + 7, p.sy + 4)
        }
        ctx.restore()
      })

      ctx.restore()
    }

    drawRef.current = () => drawFrame(Date.now())
    drawFrame(Date.now())

    if (reducedMotion || paused || !inView) return

    let raf = 0
    const loop = () => {
      if (!document.hidden) drawFrame(Date.now())
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => cancelAnimationFrame(raf)
  }, [size, accentCss, speed, lines, theme, dots, arcs, paused, inView])

  const handleReset = () => {
    stateRef.current.aY = -0.45
    stateRef.current.aX = 0.25
    stateRef.current.vx = 0
    stateRef.current.vy = 0
    stateRef.current.tzoom = 1
    stateRef.current.zoom = 1
    drawRef.current()
  }

  return (
    <div
      ref={inViewRef}
      className='relative mx-auto my-2 flex w-full flex-col items-center justify-center'
    >
      <div
        className='relative flex max-w-full items-center justify-center'
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          role='img'
          aria-label={`Interactive 3D ${theme} globe${dots.length ? ` with ${dots.length} markers` : ''}`}
          width={size}
          height={size}
          className={`block max-h-full max-w-full touch-none select-none rounded-full ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ width: size, height: size }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            stateRef.current.drag = true
            stateRef.current.lx = e.clientX
            stateRef.current.ly = e.clientY
            setDragging(true)
          }}
          onPointerMove={(e) => {
            if (!stateRef.current.drag) return
            const dx = e.clientX - stateRef.current.lx
            const dy = e.clientY - stateRef.current.ly
            const scale = 0.01 / Math.max(0.5, stateRef.current.zoom)
            stateRef.current.vx = dx * scale
            stateRef.current.vy = dy * scale
            stateRef.current.aY += stateRef.current.vx
            stateRef.current.aX = clamp(stateRef.current.aX + stateRef.current.vy, -1.4, 1.4)
            stateRef.current.lx = e.clientX
            stateRef.current.ly = e.clientY
            drawRef.current()
          }}
          onPointerUp={() => {
            stateRef.current.drag = false
            setDragging(false)
          }}
          onPointerCancel={() => {
            stateRef.current.drag = false
            setDragging(false)
          }}
          onWheel={(e) => {
            stateRef.current.tzoom = clamp(stateRef.current.tzoom - e.deltaY * 0.001, 0.6, 1.8)
            drawRef.current()
          }}
        />
        <div className='absolute right-1 bottom-1 flex items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-panel)]/85 p-1 backdrop-blur-md'>
          <button
            type='button'
            aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
            onClick={() => setPaused((p) => !p)}
            className='inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {paused ? <Play className='size-3' /> : <Pause className='size-3' />}
          </button>
          <button
            type='button'
            aria-label='Reset globe view'
            onClick={handleReset}
            className='inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <RotateCcw className='size-3' />
          </button>
        </div>
      </div>
      {dots.length ? (
        <ul className='sr-only'>
          {dots.map((d, i) => (
            <li key={i}>{d.label || `${d.lat.toFixed(1)}, ${d.lon.toFixed(1)}`}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
