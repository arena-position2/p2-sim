'use client'

import { useEffect, useMemo, useRef } from 'react'
import {
  type Brick,
  BUILTIN_SHAPES,
  type BuiltinShape,
  buildShape,
  parseBricks,
  parsePalette,
} from '../b/_ab3-bricks'
import { AtomCard, type AtomProps, bool, clamp, color, isRec, num, text } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

const DOT_FONT: Record<string, number[]> = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  "'": [4, 4, 8, 0, 0, 0, 0],
  ',': [0, 0, 0, 0, 12, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0],
  _: [0, 0, 0, 0, 0, 0, 31],
  '/': [1, 2, 4, 4, 8, 16, 16],
  '.': [0, 0, 0, 0, 0, 12, 12],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [31, 2, 4, 2, 1, 17, 14],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 12, 12, 0, 12, 12, 0],
  '?': [14, 17, 1, 2, 4, 0, 4],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
}

const DEFAULT_BRICK_COLORS = ['#c91a09', '#f2cd37', '#0055bf', '#237841', '#fe8a18', '#36aebf']

const RATIO_MAP: Record<string, string> = {
  '16:9': '16 / 9',
  '4:3': '4 / 3',
  '1:1': '1 / 1',
  '3:4': '3 / 4',
  '9:16': '9 / 16',
}

function buildTextBricks(
  word: string,
  palette: string[],
  singleColor: string,
  depth: number
): Brick[] {
  const chars = word.toUpperCase().trim().slice(0, 12).split('')
  if (!chars.length) return []
  const cols = singleColor ? [singleColor] : palette.length ? palette : DEFAULT_BRICK_COLORS
  const out: Brick[] = []
  let x0 = 0

  chars.forEach((ch, idx) => {
    const glyph = DOT_FONT[ch]
    if (!glyph) {
      x0 += 3
      return
    }
    const c = cols[idx % cols.length]
    for (let r = 0; r < 7; r += 1) {
      let col = 0
      while (col < 5) {
        if (!(glyph[r] & (16 >> col))) {
          col += 1
          continue
        }
        const c0 = col
        while (col < 5 && glyph[r] & (16 >> col)) col += 1
        let len = col - c0
        let k = c0
        while (len > 0) {
          const w = len >= 4 ? 4 : len
          out.push({ x: x0 + k, y: 6 - r, z: 0, w, d: depth, h: 1, c })
          k += w
          len -= w
        }
      }
    }
    x0 += 6
  })

  return out
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const r = clamp(Math.round(Number.parseInt(clean.slice(0, 2), 16) * factor), 0, 255)
  const g = clamp(Math.round(Number.parseInt(clean.slice(2, 4), 16) * factor), 0, 255)
  const b = clamp(Math.round(Number.parseInt(clean.slice(4, 6), 16) * factor), 0, 255)
  return `rgb(${r},${g},${b})`
}

export default function MotionBricks({ props }: AtomProps<'motion_bricks'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 3200, autoplay: false })
  const p = clock ? clock.progress : local.progress
  const s = clock ? clock.step : 0

  const word = text(props.text).slice(0, 12)
  const palette = useMemo(() => parsePalette(props.palette), [props.palette])
  const singleColor = props.color ? color(props.color, '') : ''
  const depth = clamp(Math.round(num(props.depth, 2)), 1, 4)
  const shapeRaw = text(props.shape, 'heart').toLowerCase()
  const shape: BuiltinShape = (BUILTIN_SHAPES as string[]).includes(shapeRaw)
    ? (shapeRaw as BuiltinShape)
    : 'heart'

  const bricks = useMemo(() => {
    if (word) {
      const textBricks = buildTextBricks(word, palette, singleColor, depth)
      if (textBricks.length) return textBricks
    }
    const explicit = parseBricks(props.bricks, palette)
    if (explicit.length) return explicit
    return buildShape(shape)
  }, [word, palette, singleColor, depth, props.bricks, shape])

  const angle = clamp(num(props.angle, 24), -360, 360)
  const elevation = clamp(num(props.elevation, 26), 7, 75)
  const turns = clamp(num(props.turns, 1), -8, 8)
  const baseRaw = text(props.base).trim()
  const baseColor = baseRaw === 'none' ? null : baseRaw ? color(baseRaw, '#257a3e') : '#257a3e'
  const look = text(props.look, 'studio') === 'instructions' ? 'instructions' : 'studio'
  const ratioKey = text(props.ratio, '16:9')
  const aspectRatio = RATIO_MAP[ratioKey] ?? RATIO_MAP['16:9']
  const fill = bool(props.fill, false)
  const label =
    text(props.label).slice(0, 80) ||
    (word
      ? `Brick lettering: ${word}`
      : Array.isArray(props.bricks)
        ? 'Brick model'
        : `Brick model: ${shape}`)

  const motionCfg = isRec(props.motion) ? props.motion : null
  const flyDist = motionCfg ? clamp(num(motionCfg.distance, 9), 0, 60) : 6
  const fromMode = motionCfg ? text(motionCfg.from, 'above').toLowerCase() : 'above'

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const cssW = Math.max(180, Math.round(rect.width || 480))
    const cssH = Math.max(120, Math.round(rect.height || 270))
    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr
      canvas.height = cssH * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cssW, cssH)

    if (!bricks.length) return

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
    const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 4)
    const scalePx = (Math.min(cssW, cssH) * 0.62) / span

    const azRad = ((angle + turns * s * 360) * Math.PI) / 180
    const elRad = (elevation * Math.PI) / 180
    const cosA = Math.cos(azRad)
    const sinA = Math.sin(azRad)
    const cosE = Math.cos(elRad)
    const sinE = Math.sin(elRad)

    const project = (x: number, y: number, z: number): [number, number, number] => {
      const dx = x - cx
      const dy = (y - cy) * 1.15
      const dz = z - cz
      const rx = dx * cosA - dz * sinA
      const rz = dx * sinA + dz * cosA
      const ry = dy * cosE - rz * sinE
      const depthZ = dy * sinE + rz * cosE
      return [cssW / 2 + rx * scalePx, cssH * 0.56 - ry * scalePx, depthZ]
    }

    const drawQuad = (
      pts: Array<[number, number, number]>,
      fillStyle: string,
      strokeStyle?: string
    ) => {
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1])
      ctx.closePath()
      ctx.fillStyle = fillStyle
      ctx.fill()
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle
        ctx.lineWidth = look === 'instructions' ? 1.1 : 0.5
        ctx.stroke()
      }
    }

    if (baseColor) {
      const pad = 1.5
      const b0 = project(minX - pad, minY - 0.15, minZ - pad)
      const b1 = project(maxX + pad, minY - 0.15, minZ - pad)
      const b2 = project(maxX + pad, minY - 0.15, maxZ + pad)
      const b3 = project(minX - pad, minY - 0.15, maxZ + pad)
      drawQuad([b0, b1, b2, b3], baseColor, shadeHex(baseColor, 0.72))
    }

    const sorted = bricks
      .map((b, idx) => {
        const orderT = bricks.length > 1 ? idx / (bricks.length - 1) : 0
        const start = orderT * 0.7
        const u = clamp((p - start) / 0.3, 0, 1)
        const eased = 1 - (1 - u) ** 3
        const lift = (1 - eased) * flyDist
        const ox = fromMode === 'outward' ? (b.x - cx) * (1 - eased) * 1.2 : 0
        const oz = fromMode === 'outward' ? (b.z - cz) * (1 - eased) * 1.2 : 0
        const bx = b.x + ox
        const by = b.y + lift
        const bz = b.z + oz
        const centerProj = project(bx + b.w / 2, by + b.h / 2, bz + b.d / 2)
        return { b, bx, by, bz, u, depthZ: centerProj[2] }
      })
      .filter((item) => item.u > 0.01)
      .sort((a, b) => a.depthZ - b.depthZ)

    const outline = look === 'instructions' ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.16)'

    for (const item of sorted) {
      const { b, bx, by, bz, u } = item
      ctx.save()
      ctx.globalAlpha = clamp(u * 2.5, 0, 1)
      const x0 = bx
      const x1 = bx + b.w
      const y0 = by
      const y1 = by + b.h
      const z0 = bz
      const z1 = bz + b.d

      const p000 = project(x0, y0, z0)
      const p100 = project(x1, y0, z0)
      const p101 = project(x1, y0, z1)
      const p001 = project(x0, y0, z1)
      const p010 = project(x0, y1, z0)
      const p110 = project(x1, y1, z0)
      const p111 = project(x1, y1, z1)
      const p011 = project(x0, y1, z1)

      const faces: Array<{ pts: Array<[number, number, number]>; shade: number; zAvg: number }> = [
        { pts: [p001, p101, p111, p011], shade: 0.88, zAvg: (p001[2] + p111[2]) / 2 },
        { pts: [p000, p100, p110, p010], shade: 0.72, zAvg: (p000[2] + p110[2]) / 2 },
        { pts: [p100, p101, p111, p110], shade: 0.8, zAvg: (p100[2] + p111[2]) / 2 },
        { pts: [p000, p001, p011, p010], shade: 0.65, zAvg: (p000[2] + p011[2]) / 2 },
        { pts: [p010, p110, p111, p011], shade: 1.08, zAvg: (p010[2] + p111[2]) / 2 + 0.05 },
      ]
      faces.sort((a, c) => a.zAvg - c.zAvg)

      for (const f of faces) {
        drawQuad(f.pts, shadeHex(b.c, f.shade), outline)
      }

      if (scalePx >= 4) {
        const studR = Math.max(1.2, scalePx * 0.24)
        ctx.fillStyle = shadeHex(b.c, 1.16)
        for (let sx = 0; sx < b.w; sx += 1) {
          for (let sz = 0; sz < b.d; sz += 1) {
            const sp = project(x0 + sx + 0.5, y1 + 0.14, z0 + sz + 0.5)
            ctx.beginPath()
            ctx.ellipse(sp[0], sp[1], studR, studR * Math.max(0.35, sinE), 0, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      ctx.restore()
    }
  }, [bricks, p, s, angle, elevation, turns, baseColor, look, flyDist, fromMode])

  const stage = (
    <div
      data-a2ui-motion
      className='relative w-full overflow-hidden rounded-xl bg-[var(--aurora-inset)]'
      style={fill ? { height: '100%', minHeight: 180 } : { aspectRatio }}
    >
      <canvas
        ref={canvasRef}
        role='img'
        aria-label={label}
        className='absolute inset-0 block size-full'
      />
    </div>
  )

  if (clock?.controlled) {
    return stage
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {stage}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={`${label} progress`}
      />
    </AtomCard>
  )
}
