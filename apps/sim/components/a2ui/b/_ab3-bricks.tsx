'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Layers, Pause, Play, RotateCcw, ShieldAlert } from 'lucide-react'
import { clamp, color, isRec, list, num, text, useInView } from '../shared'

export type Brick = {
  x: number
  y: number
  z: number
  w: number
  d: number
  h: number
  c: string
}

export type BuiltinShape = 'heart' | 'sphere' | 'torus' | 'helix' | 'pyramid' | 'house'
export const BUILTIN_SHAPES: BuiltinShape[] = [
  'heart',
  'sphere',
  'torus',
  'helix',
  'pyramid',
  'house',
]

export const ROBOT_BRICKS: Brick[] = [
  { x: 1, y: 0, z: 0, w: 2, d: 3, h: 1, c: '#1b2a34' },
  { x: 4, y: 0, z: 0, w: 2, d: 3, h: 1, c: '#1b2a34' },
  { x: 1, y: 1, z: 0, w: 5, d: 3, h: 3, c: '#0055bf' },
  { x: 0, y: 2, z: 1, w: 1, d: 1, h: 2, c: '#969696' },
  { x: 6, y: 2, z: 1, w: 1, d: 1, h: 2, c: '#969696' },
  { x: 3, y: 2, z: 3, w: 1, d: 1, h: 1, c: '#1b2a34' },
  { x: 2, y: 4, z: 0, w: 3, d: 3, h: 2, c: '#f4f4f4' },
  { x: 4, y: 5, z: 3, w: 1, d: 1, h: 1, c: '#1b2a34' },
  { x: 2, y: 5, z: 3, w: 1, d: 1, h: 1, c: '#1b2a34' },
  { x: 3, y: 6, z: 1, w: 1, d: 1, h: 1, c: '#c91a09' },
]

export const ROCKET_BRICKS: Brick[] = [
  { x: 2, y: 0, z: 1, w: 1, d: 1, h: 1, c: '#969696' },
  { x: 2, y: 1, z: 1, w: 1, d: 1, h: 1, c: '#969696' },
  { x: 0, y: 2, z: 1, w: 1, d: 1, h: 2, c: '#c91a09' },
  { x: 1, y: 2, z: 0, w: 3, d: 3, h: 1, c: '#1b2a34' },
  { x: 4, y: 2, z: 1, w: 1, d: 1, h: 2, c: '#c91a09' },
  { x: 1, y: 3, z: 0, w: 3, d: 3, h: 4, c: '#f4f4f4' },
  { x: 2, y: 5, z: 3, w: 1, d: 1, h: 1, c: '#1b2a34' },
  { x: 1, y: 7, z: 0, w: 3, d: 3, h: 1, c: '#c91a09' },
  { x: 2, y: 8, z: 1, w: 1, d: 1, h: 2, c: '#c91a09' },
]

const LDRAW_COLORS: Record<number, string> = {
  0: '#1b2a34',
  1: '#0055bf',
  2: '#257a3e',
  4: '#c91a09',
  7: '#9ba19d',
  14: '#f2cd37',
  15: '#f4f4f4',
  25: '#fe8a18',
  71: '#a0a5a9',
  72: '#6c6e68',
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i

export function parsePalette(raw: unknown): string[] {
  return list(raw)
    .slice(0, 256)
    .map((entry) => text(entry).trim())
    .filter((entry) => HEX_COLOR.test(entry))
}

export function parseBricks(raw: unknown, palette: string[] = []): Brick[] {
  const entries = list(raw).slice(0, 3000)
  const out: Brick[] = []

  for (const entry of entries) {
    if (Array.isArray(entry) && entry.length >= 6) {
      const hasH = entry.length >= 7
      const x = Math.round(num(entry[0], 0))
      const y = Math.round(num(entry[1], 0))
      const z = Math.round(num(entry[2], 0))
      const w = clamp(Math.round(num(entry[3], 1)), 1, 16)
      const d = clamp(Math.round(num(entry[4], 1)), 1, 16)
      const h = hasH ? clamp(Math.round(num(entry[5], 1)), 1, 12) : 1
      const rawC = hasH ? entry[6] : entry[5]
      const c =
        typeof rawC === 'number' && palette[rawC]
          ? palette[rawC]
          : HEX_COLOR.test(text(rawC))
            ? text(rawC)
            : '#c91a09'
      out.push({ x, y, z, w, d, h, c })
    } else if (isRec(entry)) {
      const x = Math.round(num(entry.x, 0))
      const y = Math.round(num(entry.y, 0))
      const z = Math.round(num(entry.z, 0))
      const w = clamp(Math.round(num(entry.w, 1)), 1, 16)
      const d = clamp(Math.round(num(entry.d, 1)), 1, 16)
      const h = clamp(Math.round(num(entry.h, 1)), 1, 12)
      const rawC = entry.c ?? entry.color
      const c =
        typeof rawC === 'number' && palette[rawC]
          ? palette[rawC]
          : HEX_COLOR.test(text(rawC))
            ? text(rawC)
            : '#0055bf'
      out.push({ x, y, z, w, d, h, c })
    }
  }
  return out
}

export function parsePartsModel(raw: unknown): Brick[] {
  const entries = list(raw).slice(0, 3000)
  const out: Brick[] = []
  for (const entry of entries) {
    if (Array.isArray(entry) && entry.length >= 6) {
      const x = Math.round(num(entry[1], 0) / 20)
      const y = Math.max(0, Math.round(-num(entry[2], 0) / 24))
      const z = Math.round(num(entry[3], 0) / 20)
      const code = Math.round(num(entry[5], 4))
      out.push({ x, y, z, w: 2, d: 2, h: 1, c: LDRAW_COLORS[code] ?? '#0055bf' })
    } else if (isRec(entry)) {
      const x = Math.round(num(entry.x, 0) / 20)
      const y = Math.max(0, Math.round(-num(entry.y, 0) / 24))
      const z = Math.round(num(entry.z, 0) / 20)
      const code = Math.round(num(entry.c, 4))
      out.push({ x, y, z, w: 2, d: 2, h: 1, c: LDRAW_COLORS[code] ?? '#0055bf' })
    }
  }
  return out
}

export function buildShape(shape: BuiltinShape): Brick[] {
  if (shape === 'heart') {
    const rows = [
      '....##....',
      '...####...',
      '..######..',
      '.########.',
      '.########.',
      '..###.###.',
      '...#...#..',
    ]
    const bricks: Brick[] = []
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] === '#') {
          bricks.push({ x, y, z: 0, w: 1, d: 2, h: 1, c: y >= 5 ? '#e11d48' : '#c91a09' })
        }
      }
    })
    return bricks
  }

  if (shape === 'pyramid') {
    const colors = ['#f2cd37', '#fe8a18', '#c91a09', '#0055bf', '#257a3e']
    const bricks: Brick[] = []
    for (let layer = 0; layer < 5; layer += 1) {
      const span = 9 - layer * 2
      const offset = layer
      const c = colors[layer % colors.length]
      bricks.push({ x: offset, y: layer, z: offset, w: span, d: 1, h: 1, c })
      if (span > 1) {
        bricks.push({ x: offset, y: layer, z: offset + span - 1, w: span, d: 1, h: 1, c })
      }
      if (span > 2) {
        bricks.push({ x: offset, y: layer, z: offset + 1, w: 1, d: span - 2, h: 1, c })
        bricks.push({ x: offset + span - 1, y: layer, z: offset + 1, w: 1, d: span - 2, h: 1, c })
      }
    }
    return bricks
  }

  if (shape === 'house') {
    const bricks: Brick[] = [
      { x: 0, y: 0, z: 0, w: 6, d: 1, h: 3, c: '#f4f4f4' },
      { x: 0, y: 0, z: 4, w: 2, d: 1, h: 3, c: '#f4f4f4' },
      { x: 4, y: 0, z: 4, w: 2, d: 1, h: 3, c: '#f4f4f4' },
      { x: 2, y: 2, z: 4, w: 2, d: 1, h: 1, c: '#f4f4f4' },
      { x: 2, y: 0, z: 4, w: 2, d: 1, h: 2, c: '#9c6644' },
      { x: 0, y: 0, z: 1, w: 1, d: 3, h: 3, c: '#f4f4f4' },
      { x: 5, y: 0, z: 1, w: 1, d: 3, h: 3, c: '#f4f4f4' },
      { x: 0, y: 3, z: 0, w: 6, d: 5, h: 1, c: '#c91a09' },
      { x: 1, y: 4, z: 1, w: 4, d: 3, h: 1, c: '#c91a09' },
      { x: 2, y: 5, z: 2, w: 2, d: 1, h: 1, c: '#c91a09' },
      { x: 4, y: 4, z: 1, w: 1, d: 1, h: 2, c: '#6c6e68' },
    ]
    return bricks
  }

  if (shape === 'helix') {
    const palette = ['#0055bf', '#22d3ee', '#257a3e', '#f2cd37', '#fe8a18', '#c91a09']
    const bricks: Brick[] = []
    for (let y = 0; y < 10; y += 1) {
      const a = y * 0.62
      const x1 = Math.round(3 + Math.cos(a) * 2.5)
      const z1 = Math.round(3 + Math.sin(a) * 2.5)
      const x2 = Math.round(3 - Math.cos(a) * 2.5)
      const z2 = Math.round(3 - Math.sin(a) * 2.5)
      bricks.push({ x: x1, y, z: z1, w: 2, d: 1, h: 1, c: palette[y % palette.length] })
      bricks.push({ x: x2, y, z: z2, w: 2, d: 1, h: 1, c: palette[(y + 3) % palette.length] })
    }
    return bricks
  }

  if (shape === 'torus') {
    const bricks: Brick[] = []
    const pts = [
      [2, 0],
      [3, 0],
      [4, 0],
      [1, 1],
      [5, 1],
      [0, 2],
      [6, 2],
      [0, 3],
      [6, 3],
      [1, 4],
      [5, 4],
      [2, 5],
      [3, 5],
      [4, 5],
    ]
    for (let y = 0; y < 3; y += 1) {
      for (const [x, z] of pts) {
        bricks.push({ x, y, z, w: 1, d: 1, h: 1, c: y === 1 ? '#fe8a18' : '#f2cd37' })
      }
    }
    return bricks
  }

  // sphere
  const bricks: Brick[] = []
  const r = 2.6
  for (let y = 0; y <= 5; y += 1) {
    const dy = y - 2.5
    for (let x = 0; x <= 5; x += 1) {
      for (let z = 0; z <= 5; z += 1) {
        const dx = x - 2.5
        const dz = z - 2.5
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (dist <= r && dist >= r - 1.15) {
          bricks.push({ x, y, z, w: 1, d: 1, h: 1, c: y >= 3 ? '#38bdf8' : '#0055bf' })
        }
      }
    }
  }
  return bricks
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const r = clamp(Math.round(Number.parseInt(clean.slice(0, 2), 16) * factor), 0, 255)
  const g = clamp(Math.round(Number.parseInt(clean.slice(2, 4), 16) * factor), 0, 255)
  const b = clamp(Math.round(Number.parseInt(clean.slice(4, 6), 16) * factor), 0, 255)
  return `rgb(${r},${g},${b})`
}

type BuildChecks = {
  collisions: number
  anchored: number
  total: number
  balanced: boolean
}

function runBuildChecks(bricks: Brick[]): BuildChecks {
  const occupied = new Map<string, number>()
  let collisions = 0
  let anchored = 0

  bricks.forEach((b, idx) => {
    let touchesBelow = b.y === 0
    for (let dx = 0; dx < b.w; dx += 1) {
      for (let dz = 0; dz < b.d; dz += 1) {
        if (b.y > 0 && occupied.has(`${b.x + dx},${b.y - 1},${b.z + dz}`)) {
          touchesBelow = true
        }
        for (let dy = 0; dy < b.h; dy += 1) {
          const key = `${b.x + dx},${b.y + dy},${b.z + dz}`
          if (occupied.has(key)) collisions += 1
          else occupied.set(key, idx)
        }
      }
    }
    if (touchesBelow) anchored += 1
  })

  let minFootX = Number.POSITIVE_INFINITY
  let maxFootX = Number.NEGATIVE_INFINITY
  let minFootZ = Number.POSITIVE_INFINITY
  let maxFootZ = Number.NEGATIVE_INFINITY
  let sumX = 0
  let sumZ = 0
  let mass = 0

  for (const b of bricks) {
    const vol = b.w * b.d * b.h
    sumX += (b.x + b.w / 2) * vol
    sumZ += (b.z + b.d / 2) * vol
    mass += vol
    if (b.y === 0) {
      minFootX = Math.min(minFootX, b.x)
      maxFootX = Math.max(maxFootX, b.x + b.w)
      minFootZ = Math.min(minFootZ, b.z)
      maxFootZ = Math.max(maxFootZ, b.z + b.d)
    }
  }
  const cx = mass > 0 ? sumX / mass : 0
  const cz = mass > 0 ? sumZ / mass : 0
  const balanced =
    Number.isFinite(minFootX) &&
    cx >= minFootX - 0.5 &&
    cx <= maxFootX + 0.5 &&
    cz >= minFootZ - 0.5 &&
    cz <= maxFootZ + 0.5

  return { collisions, anchored, total: bricks.length, balanced }
}

export type BrickStageProps = {
  bricks: Brick[]
  label: string
  angle?: number
  elevation?: number
  look?: 'studio' | 'instructions'
  base?: string | null
  bg?: string | null
  height?: number
  aspectRatio?: string
  initialMode?: 'animate' | 'steps'
  initialStep?: number
  speed?: number
  autoOrbit?: boolean
  showScrubber?: boolean
  showChecks?: boolean
  showParts?: boolean
  onInteract?: () => void
}

export function BrickStage({
  bricks,
  label,
  angle = 24,
  elevation = 26,
  look = 'studio',
  base = '#257a3e',
  bg = null,
  height,
  aspectRatio = '16 / 9',
  initialMode = 'animate',
  initialStep = 1,
  speed = 1,
  autoOrbit = false,
  showScrubber = false,
  showChecks = false,
  showParts = false,
  onInteract,
}: BrickStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [containerRef, inView] = useInView<HTMLDivElement>(false)
  const [az, setAz] = useState(angle)
  const [el, setEl] = useState(clamp(elevation, 7, 75))
  const [mode, setMode] = useState<'animate' | 'steps'>(initialMode)
  const [playing, setPlaying] = useState(initialMode === 'animate')
  const [orbitOn, setOrbitOn] = useState(autoOrbit)
  const [progress, setProgress] = useState(initialMode === 'animate' ? 1 : 1)

  const layers = useMemo(() => {
    const ys = Array.from(new Set(bricks.map((b) => b.y))).sort((a, b) => a - b)
    return ys.length ? ys : [0]
  }, [bricks])

  const [step, setStep] = useState(() => clamp(initialStep, 1, Math.max(1, layers.length)))

  const dragRef = useRef<{ active: boolean; x: number; y: number; az: number; el: number }>({
    active: false,
    x: 0,
    y: 0,
    az: angle,
    el: elevation,
  })

  useEffect(() => {
    setStep((s) => clamp(s, 1, Math.max(1, layers.length)))
  }, [layers.length])

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !inView) return
    if (!playing && !orbitOn) return

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (orbitOn && !dragRef.current.active) {
        setAz((prev) => (prev + dt * 18) % 360)
      }
      if (playing && mode === 'animate') {
        setProgress((prev) => {
          const next = prev + dt * 0.28 * clamp(speed, 0.1, 4)
          if (next >= 1) {
            setPlaying(false)
            return 1
          }
          return next
        })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, playing, orbitOn, mode, speed])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1
    const width = canvas.clientWidth || 480
    const heightPx = canvas.clientHeight || 270
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(heightPx * dpr)) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(heightPx * dpr)
    }

    ctx.save()
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, width, heightPx)

    if (bg) {
      ctx.fillStyle = color(bg, 'transparent')
      ctx.fillRect(0, 0, width, heightPx)
    }

    if (!bricks.length) {
      ctx.restore()
      return
    }

    let minX = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY
    let minZ = Number.POSITIVE_INFINITY
    let maxZ = Number.NEGATIVE_INFINITY

    for (const b of bricks) {
      minX = Math.min(minX, b.x)
      maxX = Math.max(maxX, b.x + b.w)
      minY = Math.min(minY, b.y)
      maxY = Math.max(maxY, b.y + b.h)
      minZ = Math.min(minZ, b.z)
      maxZ = Math.max(maxZ, b.z + b.d)
    }

    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    const cz = (minZ + maxZ) / 2
    const radius = Math.max(maxX - minX, (maxY - minY) * 1.2, maxZ - minZ, 4)

    const azRad = (az * Math.PI) / 180
    const elRad = (clamp(el, 7, 75) * Math.PI) / 180
    const cosA = Math.cos(azRad)
    const sinA = Math.sin(azRad)
    const cosE = Math.cos(elRad)
    const sinE = Math.sin(elRad)

    const scalePx = (Math.min(width, heightPx) * 0.62) / radius
    const ox = width / 2
    const oy = heightPx * 0.56

    const project = (px: number, py: number, pz: number) => {
      const dx = px - cx
      const dy = (py - cy) * 1.18
      const dz = pz - cz
      const rx = dx * cosA - dz * sinA
      const rz = dx * sinA + dz * cosA
      const ry = dy * cosE - rz * sinE
      const depth = dy * sinE + rz * cosE
      return { sx: ox + rx * scalePx, sy: oy - ry * scalePx, depth }
    }

    const drawQuad = (pts: Array<{ sx: number; sy: number }>, fill: string, stroke?: string) => {
      ctx.beginPath()
      ctx.moveTo(pts[0].sx, pts[0].sy)
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].sx, pts[i].sy)
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      if (stroke) {
        ctx.strokeStyle = stroke
        ctx.lineWidth = look === 'instructions' ? 1.1 : 0.6
        ctx.stroke()
      }
    }

    const outline = look === 'instructions' ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.16)'

    if (base && base !== 'none') {
      const platePad = 1.4
      const bx0 = minX - platePad
      const bx1 = maxX + platePad
      const bz0 = minZ - platePad
      const bz1 = maxZ + platePad
      const plateTop = [
        project(bx0, 0, bz0),
        project(bx1, 0, bz0),
        project(bx1, 0, bz1),
        project(bx0, 0, bz1),
      ]
      drawQuad(plateTop, color(base, '#257a3e'), 'rgba(0,0,0,0.22)')
    }

    const maxLayer = layers[clamp(step - 1, 0, layers.length - 1)] ?? 0
    const visibleBricks = bricks
      .map((b, idx) => {
        if (mode === 'steps') {
          if (b.y > maxLayer) return null
          return { b, dropY: 0, alpha: 1 }
        }
        const t = progress * bricks.length - idx
        if (t <= 0) return null
        const clamped = Math.min(1, t)
        const eased = 1 - (1 - clamped) ** 3
        return { b, dropY: (1 - eased) * 5.5, alpha: Math.min(1, clamped * 1.4) }
      })
      .filter((item): item is { b: Brick; dropY: number; alpha: number } => item !== null)

    visibleBricks.sort((a, bItem) => {
      const pa = project(a.b.x + a.b.w / 2, a.b.y + a.dropY + a.b.h / 2, a.b.z + a.b.d / 2)
      const pb = project(
        bItem.b.x + bItem.b.w / 2,
        bItem.b.y + bItem.dropY + bItem.b.h / 2,
        bItem.b.z + bItem.b.d / 2
      )
      return pa.depth - pb.depth
    })

    for (const { b, dropY, alpha } of visibleBricks) {
      ctx.save()
      ctx.globalAlpha = alpha
      const x0 = b.x
      const x1 = b.x + b.w
      const y0 = b.y + dropY
      const y1 = b.y + dropY + b.h
      const z0 = b.z
      const z1 = b.z + b.d

      const c000 = project(x0, y0, z0)
      const c100 = project(x1, y0, z0)
      const c101 = project(x1, y0, z1)
      const c001 = project(x0, y0, z1)
      const c010 = project(x0, y1, z0)
      const c110 = project(x1, y1, z0)
      const c111 = project(x1, y1, z1)
      const c011 = project(x0, y1, z1)

      const faces = [
        { pts: [c001, c101, c111, c011], shade: 0.9, n: [0, 0, 1] },
        { pts: [c100, c000, c010, c110], shade: 0.72, n: [0, 0, -1] },
        { pts: [c101, c100, c110, c111], shade: 0.82, n: [1, 0, 0] },
        { pts: [c000, c001, c011, c010], shade: 0.68, n: [-1, 0, 0] },
        { pts: [c010, c110, c111, c011], shade: 1.08, n: [0, 1, 0] },
      ]

      for (const face of faces) {
        const [nx, ny, nz] = face.n
        const rnz = nx * sinA + nz * cosA
        const viewDot = ny * sinE + rnz * cosE
        if (viewDot > -0.05) {
          drawQuad(face.pts, shadeHex(b.c, face.shade), outline)
        }
      }

      // Draw studs on top face
      const studR = Math.max(2, scalePx * 0.28)
      for (let sx = 0; sx < b.w; sx += 1) {
        for (let sz = 0; sz < b.d; sz += 1) {
          const sp = project(b.x + sx + 0.5, y1 + 0.14, b.z + sz + 0.5)
          ctx.beginPath()
          ctx.ellipse(sp.sx, sp.sy, studR, studR * Math.max(0.42, sinE), 0, 0, Math.PI * 2)
          ctx.fillStyle = shadeHex(b.c, 1.14)
          ctx.fill()
          ctx.strokeStyle =
            look === 'instructions' ? 'rgba(15, 23, 42, 0.55)' : 'rgba(0, 0, 0, 0.18)'
          ctx.lineWidth = 0.8
          ctx.stroke()
        }
      }
      ctx.restore()
    }

    ctx.restore()
  }, [bricks, az, el, look, base, bg, mode, step, progress, layers])

  const checks = useMemo(() => (showChecks ? runBuildChecks(bricks) : null), [showChecks, bricks])

  const partsList = useMemo(() => {
    if (!showParts) return []
    const map = new Map<string, { size: string; color: string; count: number; cost: number }>()
    for (const b of bricks) {
      const minSide = Math.min(b.w, b.d)
      const maxSide = Math.max(b.w, b.d)
      const size = `${minSide}×${maxSide}${b.h > 1 ? `×${b.h}` : ''}`
      const key = `${size}|${b.c.toLowerCase()}`
      const prev = map.get(key)
      const unitCost = 0.04 + b.w * b.d * b.h * 0.015
      if (prev) {
        prev.count += 1
        prev.cost += unitCost
      } else {
        map.set(key, { size, color: b.c, count: 1, cost: unitCost })
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count)
  }, [showParts, bricks])

  return (
    <div ref={containerRef} className='min-w-0'>
      <div
        className='relative w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[radial-gradient(120%_90%_at_50%_30%,var(--aurora-glass2),var(--aurora-inset))]'
        style={height ? { height } : { aspectRatio }}
      >
        <canvas
          ref={canvasRef}
          role='img'
          aria-label={label}
          className='block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing'
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            dragRef.current = { active: true, x: e.clientX, y: e.clientY, az, el }
            onInteract?.()
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return
            const dx = e.clientX - dragRef.current.x
            const dy = e.clientY - dragRef.current.y
            setAz(dragRef.current.az + dx * 0.65)
            setEl(clamp(dragRef.current.el + dy * 0.35, 7, 75))
          }}
          onPointerUp={() => {
            dragRef.current.active = false
          }}
          onPointerCancel={() => {
            dragRef.current.active = false
          }}
        />
        <div className='pointer-events-none absolute right-2 bottom-2 rounded-md bg-[var(--aurora-panel)]/80 px-2 py-0.5 font-medium text-[10px] text-[var(--aurora-text3)] backdrop-blur-sm'>
          Drag to orbit · {bricks.length} bricks
        </div>
      </div>

      {showScrubber ? (
        <div className='mt-3 flex flex-wrap items-center gap-2 text-[12px]'>
          <div className='inline-flex rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-0.5'>
            <button
              type='button'
              onClick={() => {
                setMode('animate')
                setProgress(0)
                setPlaying(true)
                onInteract?.()
              }}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold text-[11px] transition-colors ${mode === 'animate' ? 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)]' : 'text-[var(--aurora-text2)]'}`}
            >
              Animate
            </button>
            <button
              type='button'
              onClick={() => {
                setMode('steps')
                setPlaying(false)
                onInteract?.()
              }}
              className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold text-[11px] transition-colors ${mode === 'steps' ? 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)]' : 'text-[var(--aurora-text2)]'}`}
            >
              Instructions
            </button>
          </div>

          {mode === 'animate' ? (
            <>
              <button
                type='button'
                onClick={() => {
                  if (progress >= 1) setProgress(0)
                  setPlaying((p) => !p)
                  onInteract?.()
                }}
                className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text)]'
              >
                {playing ? <Pause className='size-3' /> : <Play className='size-3' />}
                {playing ? 'Pause' : progress >= 1 ? 'Replay' : 'Play'}
              </button>
              <button
                type='button'
                onClick={() => {
                  setOrbitOn((o) => !o)
                  onInteract?.()
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 font-medium text-[11px] ${orbitOn ? 'border-[var(--aurora-accent)]/40 bg-[var(--aurora-selected)] text-[var(--aurora-accent)]' : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]'}`}
              >
                Orbit
              </button>
            </>
          ) : (
            <label className='flex min-w-[160px] flex-1 items-center gap-2 text-[11px] text-[var(--aurora-text2)]'>
              <Layers className='size-3.5 shrink-0' />
              <span className='shrink-0 font-mono'>
                Step {step}/{layers.length}
              </span>
              <input
                type='range'
                min={1}
                max={Math.max(1, layers.length)}
                value={step}
                onChange={(e) => {
                  setStep(Number(e.target.value))
                  onInteract?.()
                }}
                aria-label='Instruction step'
                className='h-1.5 flex-1 accent-[var(--aurora-accent)]'
              />
            </label>
          )}

          <button
            type='button'
            onClick={() => {
              setAz(angle)
              setEl(clamp(elevation, 7, 75))
              onInteract?.()
            }}
            aria-label='Reset camera view'
            className='ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-1 text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
          >
            <RotateCcw className='size-3' />
            Reset
          </button>
        </div>
      ) : null}

      {checks ? (
        <ul className='mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-[var(--aurora-text2)]'>
          <li className='inline-flex items-center gap-1'>
            {checks.collisions === 0 ? (
              <CheckCircle2 className='size-3.5 text-[var(--aurora-done)]' />
            ) : (
              <ShieldAlert className='size-3.5 text-[var(--aurora-warn-text)]' />
            )}
            {checks.collisions === 0 ? 'No collisions' : `${checks.collisions} overlaps`}
          </li>
          <li className='inline-flex items-center gap-1'>
            <CheckCircle2 className='size-3.5 text-[var(--aurora-done)]' />
            {checks.anchored}/{checks.total} stud-anchored
          </li>
          <li className='inline-flex items-center gap-1'>
            {checks.balanced ? (
              <CheckCircle2 className='size-3.5 text-[var(--aurora-done)]' />
            ) : (
              <ShieldAlert className='size-3.5 text-[var(--aurora-warn-text)]' />
            )}
            {checks.balanced ? 'Centre of mass balanced' : 'Check balance'}
          </li>
        </ul>
      ) : null}

      {showParts && partsList.length ? (
        <div className='mt-3 overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left text-[12px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]'>
                <th className='px-3 py-1.5 font-semibold'>Part</th>
                <th className='px-2 py-1.5 font-semibold'>Colour</th>
                <th className='px-2 py-1.5 text-right font-semibold'>Qty</th>
                <th className='px-3 py-1.5 text-right font-semibold'>Est.</th>
              </tr>
            </thead>
            <tbody>
              {partsList.map((part) => (
                <tr
                  key={`${part.size}-${part.color}`}
                  className='border-[var(--aurora-line)] border-b last:border-b-0'
                >
                  <td className='px-3 py-1 font-mono text-[var(--aurora-text)]'>{part.size}</td>
                  <td className='px-2 py-1'>
                    <span className='inline-flex items-center gap-1.5 text-[var(--aurora-text2)]'>
                      <span
                        className='inline-block size-3 rounded-sm border border-black/15'
                        style={{ background: part.color }}
                      />
                      {part.color}
                    </span>
                  </td>
                  <td className='px-2 py-1 text-right font-mono text-[var(--aurora-text)]'>
                    {part.count}
                  </td>
                  <td className='px-3 py-1 text-right font-mono text-[var(--aurora-text2)]'>
                    ${part.cost.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  )
}
