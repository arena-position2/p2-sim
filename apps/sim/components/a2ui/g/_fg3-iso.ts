// Shared isometric 3D meshes, liveries, and Painter's Algorithm Lambertian renderer for geo_iso_* atoms.

export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

interface ProjPt {
  x: number
  y: number
  wx: number
  wy: number
  wz: number
}

interface MeshFace {
  n: number[]
  t: string
}

export interface AircraftLivery {
  label: string
  body: Rgb
  tail: Rgb
  sk: Rgb
}

export interface RocketLivery {
  label: string
  core: Rgb
  booster: Rgb
  payload: Rgb
}

export interface HeliLivery {
  label: string
  body: Rgb
  accent: Rgb
  skid: Rgb
}

export const AIRCRAFT_LIVERIES: Record<string, AircraftLivery> = {
  AIB: {
    label: 'Airbus House',
    body: { r: 245, g: 247, b: 250 },
    tail: { r: 10, g: 34, b: 84 },
    sk: { r: 0, g: 154, b: 206 },
  },
  EZY: {
    label: 'easyJet',
    body: { r: 255, g: 102, b: 0 },
    tail: { r: 255, g: 102, b: 0 },
    sk: { r: 255, g: 102, b: 0 },
  },
  AFR: {
    label: 'Air France',
    body: { r: 245, g: 247, b: 250 },
    tail: { r: 0, g: 35, b: 149 },
    sk: { r: 0, g: 35, b: 149 },
  },
  BAW: {
    label: 'British Airways',
    body: { r: 245, g: 247, b: 250 },
    tail: { r: 7, g: 90, b: 170 },
    sk: { r: 7, g: 90, b: 170 },
  },
  DLH: {
    label: 'Lufthansa',
    body: { r: 245, g: 247, b: 250 },
    tail: { r: 26, g: 60, b: 143 },
    sk: { r: 240, g: 200, b: 0 },
  },
  RYR: {
    label: 'Ryanair',
    body: { r: 7, g: 53, b: 144 },
    tail: { r: 7, g: 53, b: 144 },
    sk: { r: 7, g: 53, b: 144 },
  },
}

export const ROCKET_LIVERIES: Record<string, RocketLivery> = {
  ESA: {
    label: 'ESA Standard',
    core: { r: 245, g: 247, b: 250 },
    booster: { r: 56, g: 189, b: 248 },
    payload: { r: 90, g: 98, b: 105 },
  },
  CNES: {
    label: 'CNES Launch',
    core: { r: 230, g: 236, b: 245 },
    booster: { r: 251, g: 146, b: 60 },
    payload: { r: 70, g: 80, b: 92 },
  },
  ARIA: {
    label: 'Ariane 64',
    core: { r: 200, g: 210, b: 222 },
    booster: { r: 255, g: 118, b: 28 },
    payload: { r: 70, g: 80, b: 90 },
  },
  DARK: {
    label: 'Stealth Ops',
    core: { r: 44, g: 50, b: 60 },
    booster: { r: 180, g: 28, b: 48 },
    payload: { r: 36, g: 42, b: 50 },
  },
}

export const HELI_LIVERIES: Record<string, HeliLivery> = {
  AIB: {
    label: 'Airbus Factory',
    body: { r: 245, g: 247, b: 250 },
    accent: { r: 10, g: 34, b: 84 },
    skid: { r: 140, g: 148, b: 158 },
  },
  VIP: {
    label: 'ACH Corporate',
    body: { r: 40, g: 44, b: 52 },
    accent: { r: 212, g: 175, b: 55 },
    skid: { r: 30, g: 32, b: 38 },
  },
  SAR: {
    label: 'Rega Rescue',
    body: { r: 220, g: 20, b: 40 },
    accent: { r: 255, g: 255, b: 255 },
    skid: { r: 240, g: 240, b: 245 },
  },
}

const COS30 = 0.866
const SIN30 = 0.5
const SX = -0.0995
const SY = 0.796
const SZ = 0.597

function makeProj(cx: number, oy: number, sc: number) {
  return (x: number, y: number, z: number): ProjPt => ({
    x: cx + (x - z) * COS30 * sc,
    y: oy + (x + z) * SIN30 * sc - y * sc,
    wx: x,
    wy: y,
    wz: z,
  })
}

function paintFaces(
  ctx: CanvasRenderingContext2D,
  sortedFaces: Array<{ n: number[]; t: string }>,
  pts: ProjPt[],
  getColor: (t: string) => Rgb,
  ambient: number
) {
  for (const f of sortedFaces) {
    const p0 = pts[f.n[0]]
    const p1 = pts[f.n[1]]
    const p2 = pts[f.n[2]]
    const ux = p1.wx - p0.wx
    const uy = p1.wy - p0.wy
    const uz = p1.wz - p0.wz
    const vx = p2.wx - p0.wx
    const vy = p2.wy - p0.wy
    const vz = p2.wz - p0.wz
    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const nm = Math.hypot(nx, ny, nz)
    if (nm > 0) {
      nx /= nm
      ny /= nm
      nz /= nm
    }
    const lit = Math.min(1, Math.max(ambient, nx * SX + ny * SY + nz * SZ))
    const mc = getColor(f.t)
    ctx.fillStyle = `rgb(${Math.round(mc.r * lit)},${Math.round(mc.g * lit)},${Math.round(mc.b * lit)})`
    ctx.strokeStyle = `rgba(${Math.round(mc.r * 1.02)},${Math.round(mc.g * 1.02)},${Math.round(mc.b * 1.02)},0.18)`
    ctx.lineWidth = 0.7
    ctx.beginPath()
    f.n.forEach((ni, i) => {
      if (i === 0) ctx.moveTo(pts[ni].x, pts[ni].y)
      else ctx.lineTo(pts[ni].x, pts[ni].y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

const A321_NODES: Vec3[] = [
  { x: 54, y: -1.5, z: 0 },
  { x: 44, y: 2, z: 2.5 },
  { x: 44, y: 0.5, z: 3.5 },
  { x: 44, y: -2, z: 2.5 },
  { x: 44, y: -2, z: -2.5 },
  { x: 44, y: 0.5, z: -3.5 },
  { x: 44, y: 2, z: -2.5 },
  { x: 34, y: 5, z: 4.5 },
  { x: 34, y: 1.5, z: 6 },
  { x: 34, y: -4, z: 4.5 },
  { x: 34, y: -4, z: -4.5 },
  { x: 34, y: 1.5, z: -6 },
  { x: 34, y: 5, z: -4.5 },
  { x: -20, y: 5.5, z: 4.5 },
  { x: -20, y: 1.5, z: 6 },
  { x: -20, y: -4, z: 4.5 },
  { x: -20, y: -4, z: -4.5 },
  { x: -20, y: 1.5, z: -6 },
  { x: -20, y: 5.5, z: -4.5 },
  { x: -65, y: 3.5, z: 2 },
  { x: -65, y: 1, z: 3.5 },
  { x: -65, y: -2, z: 2 },
  { x: -65, y: -2, z: -2 },
  { x: -65, y: 1, z: -3.5 },
  { x: -65, y: 3.5, z: -2 },
  { x: -78, y: 0.5, z: 0 },
  { x: -74, y: 24, z: 0 },
  { x: -74, y: 1.5, z: 18 },
  { x: -74, y: 1.5, z: -18 },
  { x: 12, y: -2.5, z: -6 },
  { x: -12, y: -2.5, z: -6 },
  { x: -24, y: -0.5, z: -52 },
  { x: -18, y: -0.5, z: -52 },
  { x: -18, y: 7, z: -52 },
  { x: 12, y: -2.5, z: 6 },
  { x: -12, y: -2.5, z: 6 },
  { x: -24, y: -0.5, z: 52 },
  { x: -18, y: -0.5, z: 52 },
  { x: -18, y: 7, z: 52 },
  { x: 16, y: -6.5, z: -16 },
  { x: 2, y: -5.5, z: -16 },
  { x: 16, y: -6.5, z: 16 },
  { x: 2, y: -5.5, z: 16 },
  { x: 16, y: -9.5, z: -16 },
  { x: 2, y: -8.5, z: -16 },
  { x: 16, y: -9.5, z: 16 },
  { x: 2, y: -8.5, z: 16 },
  { x: 6, y: -2.1, z: -16 },
  { x: 6, y: -2.1, z: 16 },
]

const A321_FACES: MeshFace[] = [
  { n: [19, 20, 25], t: 'f' },
  { n: [24, 19, 25], t: 'f' },
  { n: [20, 21, 25], t: 'f' },
  { n: [23, 24, 25], t: 'f' },
  { n: [19, 24, 26], t: 'fin' },
  { n: [20, 25, 27], t: 's' },
  { n: [23, 25, 28], t: 's' },
  { n: [13, 14, 20, 19], t: 'f' },
  { n: [14, 15, 21, 20], t: 'f' },
  { n: [15, 16, 22, 21], t: 'f' },
  { n: [16, 17, 23, 22], t: 'f' },
  { n: [17, 18, 24, 23], t: 'f' },
  { n: [18, 13, 19, 24], t: 'f' },
  { n: [7, 8, 14, 13], t: 'f' },
  { n: [8, 9, 15, 14], t: 'f' },
  { n: [9, 10, 16, 15], t: 'f' },
  { n: [10, 11, 17, 16], t: 'f' },
  { n: [11, 12, 18, 17], t: 'f' },
  { n: [12, 7, 13, 18], t: 'f' },
  { n: [1, 2, 8, 7], t: 'f' },
  { n: [2, 3, 9, 8], t: 'f' },
  { n: [3, 4, 10, 9], t: 'f' },
  { n: [4, 5, 11, 10], t: 'f' },
  { n: [5, 6, 12, 11], t: 'f' },
  { n: [6, 1, 7, 12], t: 'f' },
  { n: [0, 1, 2], t: 'n' },
  { n: [0, 2, 3], t: 'n' },
  { n: [0, 3, 4], t: 'n' },
  { n: [0, 4, 5], t: 'n' },
  { n: [0, 5, 6], t: 'n' },
  { n: [0, 6, 1], t: 'n' },
  { n: [29, 32, 31, 30], t: 'w' },
  { n: [32, 33, 31], t: 'sk' },
  { n: [34, 37, 36, 35], t: 'w' },
  { n: [37, 38, 36], t: 'sk' },
  { n: [47, 39, 40], t: 'e' },
  { n: [47, 44, 43], t: 'e' },
  { n: [39, 43, 44, 40], t: 'e' },
  { n: [48, 41, 42], t: 'e' },
  { n: [48, 46, 45], t: 'e' },
  { n: [41, 45, 46, 42], t: 'e' },
]

export interface TakeoffState {
  t: number
  pz: number
  py: number
  pitch: number
  spd: number
}

export function createTakeoffState(staticPreview = false): TakeoffState {
  if (staticPreview) return { t: 135, pz: -15, py: 22, pitch: 0.22, spd: 42 }
  return { t: 0, pz: 80, py: 0, pitch: 0, spd: 0 }
}

export function renderTakeoffFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: TakeoffState,
  livery: AircraftLivery,
  advance: boolean,
  scaleFactor = 1
): string {
  const sc = Math.min(w, h) * 0.0068 * scaleFactor
  const proj = makeProj(w * 0.5, h * 0.78, sc)

  if (advance) {
    state.t += 1
    if (state.t < 90) {
      state.spd = Math.min(38, state.spd + 0.55)
      state.pz -= state.spd * 0.075
    } else if (state.t < 130) {
      state.spd = Math.min(42, state.spd + 0.2)
      state.pz -= state.spd * 0.075
      state.pitch = Math.min(0.24, (state.t - 90) * 0.009)
      state.py += Math.sin(state.pitch) * state.spd * 0.05
    } else if (state.t < 230) {
      state.spd = Math.min(46, state.spd + 0.06)
      state.pz -= state.spd * 0.075
      state.py += Math.sin(state.pitch) * state.spd * 0.09
    } else {
      state.t = 0
      state.pz = 80
      state.py = 0
      state.pitch = 0
      state.spd = 0
    }
  }

  // Runway grid
  ctx.strokeStyle = 'rgba(0,40,80,0.4)'
  ctx.lineWidth = 0.6
  ctx.setLineDash([])
  for (let g = -80; g <= 160; g += 25) {
    const a = proj(-30, 0, g)
    const b = proj(30, 0, g)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  for (let g = -30; g <= 30; g += 15) {
    const a = proj(g, 0, -80)
    const b = proj(g, 0, 160)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }

  // Runway edges & centerline
  ctx.strokeStyle = 'rgba(100,116,139,0.85)'
  ctx.lineWidth = 1.8
  for (const edge of [-12, 12]) {
    const a = proj(edge, 0, -80)
    const b = proj(edge, 0, 160)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(255,245,80,0.5)'
  ctx.lineWidth = 1.1
  ctx.setLineDash([8, 12])
  for (let d = -80; d < 160; d += 24) {
    const a = proj(0, 0, d)
    const b = proj(0, 0, d + 12)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Edge lights
  ctx.fillStyle = '#fff8c0'
  for (let lz = state.pz - 10; lz > -80; lz -= 20) {
    for (const ex of [-12, 12]) {
      const lp = proj(ex, 0.3, lz)
      ctx.beginPath()
      ctx.arc(lp.x, lp.y, 1.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Ground shadow
  const sN = proj(0, 0, state.pz - 54)
  const sT = proj(0, 0, state.pz + 78)
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(sN.x, sN.y)
  ctx.lineTo(sT.x, sT.y)
  ctx.stroke()

  const co = Math.cos(state.pitch)
  const si = Math.sin(state.pitch)
  const flex = state.py > 0 ? Math.min(4.5, state.py * 0.07) : 0
  const pts = A321_NODES.map((v, idx) => {
    const wy = Math.abs(v.z) > 5.5 && idx >= 29 ? v.y + (Math.abs(v.z) / 52) ** 2 * flex : v.y
    const rx = v.x * co - wy * si
    const ry = v.x * si + wy * co
    return proj(v.z, ry + state.py, state.pz - rx)
  })

  const sf = A321_FACES.map((f) => {
    let d = 0
    for (const i of f.n) d += pts[i].wz
    return { n: f.n, t: f.t, d: d / f.n.length }
  }).sort((a, b) => b.d - a.d)

  paintFaces(
    ctx,
    sf,
    pts,
    (t) =>
      t === 'fin'
        ? livery.tail
        : t === 'sk'
          ? livery.sk
          : t === 'w' || t === 's'
            ? { r: 168, g: 174, b: 182 }
            : t === 'e'
              ? { r: 245, g: 247, b: 250 }
              : livery.body,
    0.46
  )

  if (state.t < 90) return `GND ROLL │ ${Math.round(state.spd * 3.7)} KTS │ FLAP 1`
  if (state.t < 130)
    return `ROTATION │ PITCH ${Math.round(state.pitch * 57.3)}° │ ${Math.round(state.spd * 3.7)} KTS`
  return `CLIMB │ ALT ${Math.round(state.py * 9)} FT │ GEAR UP │ ${Math.round(state.spd * 3.7)} KTS`
}

export interface RocketParticle {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  sz: number
}

export interface RocketState {
  t: number
  py: number
  vy: number
  bo: number
  particles: RocketParticle[]
}

export function createRocketState(staticPreview = false): RocketState {
  if (staticPreview) return { t: 95, py: 38, vy: 2.2, bo: 0, particles: [] }
  return { t: 0, py: 0, vy: 0, bo: 0, particles: [] }
}

function drawCylinder(
  ctx: CanvasRenderingContext2D,
  proj: (x: number, y: number, z: number) => ProjPt,
  h1: number,
  r1: number,
  h2: number,
  r2: number,
  segs: number,
  dx: number,
  dy: number,
  dz: number,
  mc: Rgb
) {
  const ring = (h: number, r: number): Vec3[] => {
    const out: Vec3[] = []
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2
      out.push({ x: Math.cos(a) * r, y: h, z: Math.sin(a) * r })
    }
    return out
  }
  const g1 = ring(h1, r1)
  const g2 = ring(h2, r2)
  const fl: Array<{ pts: ProjPt[]; d: number }> = []
  for (let i = 0; i < segs; i += 1) {
    const j = (i + 1) % segs
    const q0 = proj(g1[i].x + dx, g1[i].y + dy, g1[i].z + dz)
    const q1 = proj(g2[i].x + dx, g2[i].y + dy, g2[i].z + dz)
    const q2 = proj(g2[j].x + dx, g2[j].y + dy, g2[j].z + dz)
    const q3 = proj(g1[j].x + dx, g1[j].y + dy, g1[j].z + dz)
    fl.push({
      pts: [q0, q1, q2, q3],
      d: (q0.wx + q0.wz + q1.wx + q1.wz + q2.wx + q2.wz + q3.wx + q3.wz) / 4,
    })
  }
  fl.sort((a, b) => a.d - b.d)
  for (const f of fl) {
    const [p0, p1, p2] = f.pts
    const ux = p1.wx - p0.wx
    const uy = p1.wy - p0.wy
    const uz = p1.wz - p0.wz
    const vx = p2.wx - p0.wx
    const vy = p2.wy - p0.wy
    const vz = p2.wz - p0.wz
    let nx = uy * vz - uz * vy
    let ny = uz * vx - ux * vz
    let nz = ux * vy - uy * vx
    const nm = Math.hypot(nx, ny, nz)
    if (nm > 0) {
      nx /= nm
      ny /= nm
      nz /= nm
    }
    const lit = Math.min(1, Math.max(0.42, nx * SX + ny * SY + nz * SZ))
    ctx.fillStyle = `rgb(${Math.round(mc.r * lit)},${Math.round(mc.g * lit)},${Math.round(mc.b * lit)})`
    ctx.strokeStyle = `rgba(${Math.round(mc.r * 1.02)},${Math.round(mc.g * 1.02)},${Math.round(mc.b * 1.02)},0.16)`
    ctx.lineWidth = 0.7
    ctx.beginPath()
    f.pts.forEach((p, k) => {
      if (k === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

export function renderRocketFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: RocketState,
  livery: RocketLivery,
  advance: boolean,
  scaleFactor = 1
): string {
  const sc = Math.min(w, h) * 0.0064 * scaleFactor
  const proj = makeProj(w * 0.5, h * 0.82, sc)

  let b1x = -10
  let b1y = state.py
  let b2x = 10
  let b2y = state.py

  if (advance) {
    state.t += 0.4
    if (state.t < 120) {
      state.vy += 0.04
      state.py += state.vy
      b1y = state.py
      b2y = state.py
      if (state.particles.length < 70) {
        state.particles.push({
          x: (Math.random() - 0.5) * 4,
          y: state.py - 5,
          z: (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -1.5 - Math.random(),
          vz: (Math.random() - 0.5) * 0.3,
          life: 1,
          sz: 2 + Math.random() * 3,
        })
        for (const bx of [b1x, b2x]) {
          state.particles.push({
            x: bx + (Math.random() - 0.5) * 2,
            y: state.py - 5,
            z: (Math.random() - 0.5) * 2,
            vx: (Math.random() - 0.5) * 0.4,
            vy: -1.2 - Math.random() * 0.8,
            vz: (Math.random() - 0.5) * 0.4,
            life: 1,
            sz: 1 + Math.random() * 2,
          })
        }
      }
    } else if (state.t < 220) {
      state.vy += 0.02
      state.py += state.vy
      state.bo += 0.8
      b1x = -10 - state.bo
      b1y = state.py - state.bo * 0.5
      b2x = 10 + state.bo
      b2y = state.py - state.bo * 0.5
      if (state.particles.length < 70) {
        state.particles.push({
          x: (Math.random() - 0.5) * 4,
          y: state.py - 5,
          z: (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -1.5 - Math.random(),
          vz: (Math.random() - 0.5) * 0.3,
          life: 1,
          sz: 2 + Math.random() * 3,
        })
      }
    } else {
      state.t = 0
      state.py = 0
      state.vy = 0
      state.bo = 0
      state.particles = []
    }
  } else if (state.t >= 120) {
    b1x = -10 - state.bo
    b1y = state.py - state.bo * 0.5
    b2x = 10 + state.bo
    b2y = state.py - state.bo * 0.5
  }

  // Launch pad grid
  ctx.strokeStyle = 'rgba(148,163,184,0.1)'
  ctx.lineWidth = 0.8
  for (let g = -90; g <= 90; g += 30) {
    const a = proj(g, 0, -80)
    const b = proj(g, 0, 80)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
    const c = proj(-80, 0, g)
    const d = proj(80, 0, g)
    ctx.beginPath()
    ctx.moveTo(c.x, c.y)
    ctx.lineTo(d.x, d.y)
    ctx.stroke()
  }

  // Exhaust particles
  for (const p of state.particles) {
    if (advance) {
      p.x += p.vx
      p.y += p.vy
      p.z += p.vz
      p.life -= 0.04
    }
    if (p.life <= 0) continue
    const sp = proj(p.x, p.y, p.z)
    ctx.fillStyle = `rgba(249,${Math.round(70 + 140 * p.life)},40,${p.life * 0.75})`
    ctx.beginPath()
    ctx.arc(sp.x, sp.y, Math.max(0.5, p.sz * p.life), 0, Math.PI * 2)
    ctx.fill()
  }
  state.particles = state.particles.filter((p) => p.life > 0)

  const segs = 6
  drawCylinder(ctx, proj, 0, 2.8, 35, 2.5, segs, b1x, b1y, 0, livery.booster)
  drawCylinder(ctx, proj, 0, 2.8, 35, 2.5, segs, b2x, b2y, 0, livery.booster)
  drawCylinder(ctx, proj, 0, 7, 55, 7, segs, 0, state.py, 0, livery.core)
  drawCylinder(ctx, proj, 55, 7, 75, 0.2, segs, 0, state.py, 0, livery.payload)

  const altKm = Math.round(state.py * 0.3)
  const vel = Math.round(state.vy * 420)
  return state.t < 120
    ? `CORE ASCENT │ BOOSTERS ACTIVE │ VEL ${vel} M/S │ ALT ${altKm} KM`
    : `STAGE SEP │ SRBs JETTISONED │ VEL ${vel} M/S │ ALT ${altKm} KM`
}

const H160_NODES: Vec3[] = [
  { x: 34, y: -2.5, z: 0 },
  { x: 26, y: 3.5, z: 2.2 },
  { x: 26, y: 0.5, z: 3.8 },
  { x: 26, y: -3.5, z: 2.2 },
  { x: 26, y: -3.5, z: -2.2 },
  { x: 26, y: 0.5, z: -3.8 },
  { x: 26, y: 3.5, z: -2.2 },
  { x: 8, y: 5.5, z: 4.2 },
  { x: 8, y: 1, z: 5.4 },
  { x: 8, y: -4.5, z: 4.2 },
  { x: 8, y: -4.5, z: -4.2 },
  { x: 8, y: 1, z: -5.4 },
  { x: 8, y: 5.5, z: -4.2 },
  { x: -12, y: 5, z: 3.2 },
  { x: -12, y: 0.5, z: 4.2 },
  { x: -12, y: -4, z: 3.2 },
  { x: -12, y: -4, z: -3.2 },
  { x: -12, y: 0.5, z: -4.2 },
  { x: -12, y: 5, z: -3.2 },
  { x: -38, y: 1.8, z: 1 },
  { x: -38, y: -1.2, z: 1 },
  { x: -38, y: -1.2, z: -1 },
  { x: -38, y: 1.8, z: -1 },
  { x: -56, y: 13.5, z: 0 },
  { x: -60, y: 0, z: 0 },
  { x: 0, y: 7.8, z: 0 },
  { x: -53, y: 5, z: 0 },
  { x: 18, y: -8, z: -5.5 },
  { x: -8, y: -8, z: -5.5 },
  { x: 18, y: -8, z: 5.5 },
  { x: -8, y: -8, z: 5.5 },
]

const H160_FACES: MeshFace[] = [
  { n: [0, 1, 2], t: 'nose' },
  { n: [0, 2, 3], t: 'nose' },
  { n: [0, 3, 4], t: 'belly' },
  { n: [0, 4, 5], t: 'belly' },
  { n: [0, 5, 6], t: 'nose' },
  { n: [0, 6, 1], t: 'nose' },
  { n: [1, 7, 8, 2], t: 'canopy' },
  { n: [2, 8, 9, 3], t: 'canopy' },
  { n: [3, 9, 10, 4], t: 'belly' },
  { n: [4, 10, 11, 5], t: 'belly' },
  { n: [5, 11, 12, 6], t: 'canopy' },
  { n: [6, 12, 7, 1], t: 'canopy' },
  { n: [7, 13, 14, 8], t: 'body' },
  { n: [8, 14, 15, 9], t: 'body' },
  { n: [9, 15, 16, 10], t: 'belly' },
  { n: [10, 16, 17, 11], t: 'belly' },
  { n: [11, 17, 18, 12], t: 'body' },
  { n: [12, 7, 13, 18], t: 'body' },
  { n: [7, 13, 18, 12], t: 'engine' },
  { n: [13, 19, 20, 14], t: 'body' },
  { n: [14, 15, 20], t: 'body' },
  { n: [15, 16, 21, 20], t: 'belly' },
  { n: [16, 17, 21], t: 'body' },
  { n: [17, 18, 22, 21], t: 'body' },
  { n: [18, 13, 19, 22], t: 'body' },
  { n: [19, 23, 24, 20], t: 'fin' },
]

export interface HeliState {
  px: number
  py: number
  pz: number
  pitch: number
  rpm: number
  ang: number
  tl: number
}

export function createHeliState(staticPreview = false): HeliState {
  if (staticPreview) return { px: 0, py: 18, pz: 0, pitch: 0.04, rpm: 0.28, ang: 1.2, tl: 110 }
  return { px: 0, py: 0, pz: 0, pitch: 0, rpm: 0, ang: 0, tl: 0 }
}

export function renderHeliFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: HeliState,
  livery: HeliLivery,
  advance: boolean,
  scaleFactor = 1
): string {
  const sc = Math.min(w, h) * 0.0085 * scaleFactor
  const proj = makeProj(w * 0.48, h * 0.72, sc)

  if (advance) {
    state.tl += 0.5
    if (state.tl < 60) {
      state.rpm = Math.min(0.28, state.rpm + 0.003)
      state.ang += state.rpm
    } else if (state.tl < 120) {
      state.ang += state.rpm
      state.py += 0.18
    } else if (state.tl < 190) {
      state.ang += state.rpm
      state.py += 0.04
      state.pitch = Math.min(0.09, state.pitch + 0.002)
      state.px += 0.6
    } else if (state.tl < 280) {
      state.ang += state.rpm
      state.py += 0.16
      state.px += 1.4
      state.pitch = Math.max(0.02, state.pitch - 0.001)
    } else {
      state.px = 0
      state.py = 0
      state.pitch = 0
      state.ang = 0
      state.rpm = 0
      state.tl = 0
    }
  }

  // Helipad circle + downwash ring
  const pad = proj(state.pz, 0, state.px)
  ctx.strokeStyle = 'rgba(0,242,255,0.16)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(pad.x, pad.y, 34, 18, 0, 0, Math.PI * 2)
  ctx.stroke()

  const co = Math.cos(state.pitch)
  const si = Math.sin(state.pitch)
  const pts = H160_NODES.map((v) => {
    const rx = v.x * co - v.y * si
    const ry = v.x * si + v.y * co
    return proj(v.z + state.pz, ry + state.py, state.px - rx)
  })

  const sf = H160_FACES.map((f) => {
    let d = 0
    for (const i of f.n) d += pts[i].wz
    return { n: f.n, t: f.t, d: d / f.n.length }
  }).sort((a, b) => b.d - a.d)

  paintFaces(
    ctx,
    sf,
    pts,
    (t) =>
      t === 'fin' || t === 'engine'
        ? livery.accent
        : t === 'canopy'
          ? { r: 30, g: 45, b: 70 }
          : t === 'belly'
            ? { r: 145, g: 152, b: 162 }
            : livery.body,
    0.46
  )

  // Skids
  ctx.strokeStyle = `rgb(${livery.skid.r},${livery.skid.g},${livery.skid.b})`
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(pts[27].x, pts[27].y)
  ctx.lineTo(pts[28].x, pts[28].y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(pts[29].x, pts[29].y)
  ctx.lineTo(pts[30].x, pts[30].y)
  ctx.stroke()

  // Main rotor disc & 5 blades
  const hub = pts[25]
  const bLen = 44
  const dSeg = 16
  const dPts: ProjPt[] = []
  for (let d = 0; d < dSeg; d += 1) {
    const da = (d / dSeg) * Math.PI * 2
    const deX = H160_NODES[25].z + Math.sin(da) * bLen
    const deZ = H160_NODES[25].x + Math.cos(da) * bLen
    const drx = deZ * co - H160_NODES[25].y * si
    const dry = deZ * si + H160_NODES[25].y * co
    dPts.push(proj(deX + state.pz, dry + state.py, state.px - drx))
  }
  ctx.strokeStyle = 'rgba(0,242,255,0.14)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  dPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.closePath()
  ctx.stroke()

  for (let bi = 0; bi < 5; bi += 1) {
    const blA = state.ang + (bi * Math.PI * 2) / 5
    for (let tr = 0; tr < 6; tr += 1) {
      const cA = blA - tr * 0.04
      const tX = H160_NODES[25].z + Math.sin(cA) * bLen
      const tZ = H160_NODES[25].x + Math.cos(cA) * bLen
      const trx = tZ * co - H160_NODES[25].y * si
      const try2 = tZ * si + H160_NODES[25].y * co
      const tip = proj(tX + state.pz, try2 + state.py, state.px - trx)
      const al = (1 - tr / 6) ** 2 * 0.45
      ctx.strokeStyle = `rgba(148,163,184,${al})`
      ctx.lineWidth = 1.6 - tr * 0.2
      ctx.beginPath()
      ctx.moveTo(hub.x, hub.y)
      ctx.lineTo(tip.x, tip.y)
      ctx.stroke()
      if (tr === 0) {
        ctx.fillStyle = 'rgba(0,242,255,0.85)'
        ctx.beginPath()
        ctx.arc(tip.x, tip.y, 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // Fenestron tail rotor
  const fHub = pts[26]
  const fR = Math.max(4, 5.5 * sc * 0.4)
  ctx.strokeStyle = 'rgba(0,242,255,0.28)'
  ctx.fillStyle = 'rgba(45,50,60,0.25)'
  ctx.beginPath()
  ctx.arc(fHub.x, fHub.y, fR, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = 'rgba(10,34,84,0.95)'
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.arc(hub.x, hub.y, 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  if (state.tl < 60) return `ENG 1/2 RUNUP │ ROTOR RPM ${Math.round(state.rpm * 780)} │ ALT GND`
  if (state.tl < 120) return `VERTICAL LIFTOFF │ ALT ${Math.round(state.py * 1.8)} FT │ IGE`
  if (state.tl < 190) return `TRANSITION │ PITCH ${Math.round(state.pitch * 57.3)}° │ 45 KTS`
  return `CLIMB OUT │ AIRSPEED 120 KTS │ ALT ${Math.round(state.py * 1.8)} FT`
}
