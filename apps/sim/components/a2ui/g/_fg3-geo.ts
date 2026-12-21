// Projection math for the geo_* atoms in g/, plus a ring-based view of the shared region outlines.
import { getRegions as getSharedRegions } from '../shared/geo'

export type GeoRegionSet = 'world-countries' | 'us-states' | 'europe-countries'
export type GeoProjectionName = 'equal-earth' | 'mercator' | 'albers-usa'

export interface DecodedRegion {
  id: string
  name: string
  rings: Array<Array<[number, number]>>
}

const CACHE = new Map<GeoRegionSet, DecodedRegion[]>()

export function getRegions(set: GeoRegionSet): DecodedRegion[] {
  const hit = CACHE.get(set)
  if (hit) return hit
  const decoded = getSharedRegions(set).map(({ id, name, polygons }) => ({
    id,
    name,
    rings: polygons.flat(),
  }))
  CACHE.set(set, decoded)
  return decoded
}

const DEG = Math.PI / 180

// Equal Earth projection (Savric et al., 2018)
const A1 = 1.340264
const A2 = -0.081106
const A3 = 0.000893
const A4 = 0.003796
const M_CONST = Math.sqrt(3) / 2

export function rawEqualEarth(lon: number, lat: number): [number, number] {
  const phi = Math.max(-89.9, Math.min(89.9, lat)) * DEG
  const lam = lon * DEG
  const theta = Math.asin(M_CONST * Math.sin(phi))
  const t2 = theta * theta
  const t6 = t2 * t2 * t2
  const x = (lam * Math.cos(theta)) / (M_CONST * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
  const y = theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
  return [x, -y]
}

export function rawMercator(lon: number, lat: number): [number, number] {
  const clamped = Math.max(-84, Math.min(84, lat))
  const phi = clamped * DEG
  return [lon * DEG, -Math.log(Math.tan(Math.PI / 4 + phi / 2))]
}

function albersConic(
  lon: number,
  lat: number,
  lon0: number,
  lat0: number,
  phi1: number,
  phi2: number
): [number, number] {
  const p1 = phi1 * DEG
  const p2 = phi2 * DEG
  const p0 = lat0 * DEG
  const n = 0.5 * (Math.sin(p1) + Math.sin(p2))
  const c = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1)
  const rho0 = Math.sqrt(Math.max(0, c - 2 * n * Math.sin(p0))) / n
  const phi = lat * DEG
  const theta = n * (lon - lon0) * DEG
  const rho = Math.sqrt(Math.max(0, c - 2 * n * Math.sin(phi))) / n
  return [rho * Math.sin(theta), -(rho0 - rho * Math.cos(theta))]
}

export function projectAlbersUsa(
  lon: number,
  lat: number,
  w: number,
  h: number
): [number, number] | null {
  const scale = Math.min(w / 960, h / 540)
  const ox = (w - 960 * scale) / 2
  const oy = (h - 540 * scale) / 2
  // Alaska inset (bottom-left)
  if (lat >= 50 && (lon <= -129 || lon >= 170)) {
    const adjLon = lon > 0 ? lon - 360 : lon
    const [ax, ay] = albersConic(adjLon, lat, -154, 50, 55, 65)
    return [ox + (165 + ax * 360) * scale, oy + (430 + ay * 360) * scale]
  }
  // Hawaii inset (bottom-left beside Alaska)
  if (lat >= 17 && lat <= 24 && lon >= -162 && lon <= -153) {
    const [hx, hy] = albersConic(lon, lat, -157, 20, 8, 18)
    return [ox + (315 + hx * 880) * scale, oy + (450 + hy * 880) * scale]
  }
  // Lower 48 + DC
  if (lat >= 23 && lat <= 51 && lon >= -128 && lon <= -65) {
    const [cx, cy] = albersConic(lon, lat, -96, 38.5, 29.5, 45.5)
    return [ox + (495 + cx * 1080) * scale, oy + (255 + cy * 1080) * scale]
  }
  return null
}

export function wrap180(lon: number): number {
  let d = ((((lon + 180) % 360) + 360) % 360) - 180
  if (d === -180 && lon > 0) d = 180
  return d
}

/** Spherical great-circle interpolation between two [lon, lat] points. */
export function greatCirclePoints(
  a: [number, number],
  b: [number, number],
  maxSegments = 48
): Array<[number, number]> {
  const lon1 = a[0] * DEG
  const lat1 = a[1] * DEG
  const lon2 = b[0] * DEG
  const lat2 = b[1] * DEG
  const cosLat1 = Math.cos(lat1)
  const sinLat1 = Math.sin(lat1)
  const cosLat2 = Math.cos(lat2)
  const sinLat2 = Math.sin(lat2)
  const d =
    2 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin((lat2 - lat1) / 2) ** 2 + cosLat1 * cosLat2 * Math.sin((lon2 - lon1) / 2) ** 2
        )
      )
    )
  if (!Number.isFinite(d) || d < 1e-6) return [a, b]
  const steps = Math.max(2, Math.min(maxSegments, Math.ceil(d / 0.045)))
  const sinD = Math.sin(d)
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const A = Math.sin((1 - t) * d) / sinD
    const B = Math.sin(t * d) / sinD
    const x = A * cosLat1 * Math.cos(lon1) + B * cosLat2 * Math.cos(lon2)
    const y = A * cosLat1 * Math.sin(lon1) + B * cosLat2 * Math.sin(lon2)
    const z = A * sinLat1 + B * sinLat2
    pts.push([Math.atan2(y, x) / DEG, Math.atan2(z, Math.hypot(x, y)) / DEG])
  }
  return pts
}
