import europeData from "./geo-europe.json";
import usData from "./geo-us.json";
import worldData from "./geo-world.json";

export type RegionSetName = "world-countries" | "us-states" | "europe-countries";
export type ProjectionName = "equal-earth" | "mercator" | "albers-usa";

export interface RawGeoRegion {
  id: string;
  name: string;
  p: number[][][];
}

export interface DecodedRegion {
  id: string;
  name: string;
  polygons: Array<Array<Array<[number, number]>>>;
}

export interface GeoFrame {
  lonMin: number;
  lonMax: number;
  latMin: number;
  latMax: number;
}

const DEG = Math.PI / 180;

function decodeRing(flat: number[]): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  if (flat.length < 2) return pts;
  let lon = flat[0];
  let lat = flat[1];
  pts.push([lon / 100, lat / 100]);
  for (let i = 2; i + 1 < flat.length; i += 2) {
    lon += flat[i];
    lat += flat[i + 1];
    pts.push([lon / 100, lat / 100]);
  }
  return pts;
}

function decodeRegions(raw: RawGeoRegion[]): DecodedRegion[] {
  return raw.map((r) => ({
    id: r.id,
    name: r.name,
    polygons: r.p.map((poly) => poly.map(decodeRing)),
  }));
}

const CACHE: Partial<Record<RegionSetName, DecodedRegion[]>> = {};

export function getRegions(setName: RegionSetName): DecodedRegion[] {
  const cached = CACHE[setName];
  if (cached) return cached;

  if (setName === "us-states") {
    const decoded = decodeRegions(usData.regions as RawGeoRegion[]);
    CACHE[setName] = decoded;
    return decoded;
  }

  const world = CACHE["world-countries"] ?? decodeRegions(worldData.regions as RawGeoRegion[]);
  CACHE["world-countries"] = world;

  if (setName === "world-countries") return world;

  const europeIds = new Set(europeData.ids);
  const europe = world.filter((r) => europeIds.has(r.id));
  CACHE["europe-countries"] = europe;
  return europe;
}

// Savric et al. (2018) Equal Earth projection
const EE_A1 = 1.340264;
const EE_A2 = -0.081106;
const EE_A3 = 0.000893;
const EE_A4 = 0.003796;
const EE_M = Math.sqrt(3) / 2;

function equalEarthRaw(lonDeg: number, latDeg: number, lon0Deg: number): [number, number] {
  let dLon = lonDeg - lon0Deg;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const lam = dLon * DEG;
  const phi = Math.max(-89.9, Math.min(89.9, latDeg)) * DEG;
  const theta = Math.asin(EE_M * Math.sin(phi));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const x = (lam * Math.cos(theta)) / (EE_M * (EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2)));
  const y = -(theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2)));
  return [x, y];
}

function mercatorRaw(lonDeg: number, latDeg: number, lon0Deg: number): [number, number] {
  let dLon = lonDeg - lon0Deg;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const lam = dLon * DEG;
  const phi = Math.max(-82, Math.min(82, latDeg)) * DEG;
  const y = -Math.log(Math.tan(Math.PI / 4 + phi / 2));
  return [lam, y];
}

function conicEqualArea(
  lonDeg: number,
  latDeg: number,
  lon0Deg: number,
  lat0Deg: number,
  phi1Deg: number,
  phi2Deg: number,
): [number, number] {
  const phi1 = phi1Deg * DEG;
  const phi2 = phi2Deg * DEG;
  const n = 0.5 * (Math.sin(phi1) + Math.sin(phi2));
  const c = Math.cos(phi1) ** 2 + 2 * n * Math.sin(phi1);
  const rho0 = Math.sqrt(c - 2 * n * Math.sin(lat0Deg * DEG)) / n;
  const phi = latDeg * DEG;
  const rho = Math.sqrt(Math.max(0, c - 2 * n * Math.sin(phi))) / n;
  const theta = n * (lonDeg - lon0Deg) * DEG;
  return [rho * Math.sin(theta), -(rho0 - rho * Math.cos(theta))];
}

function projectAlbersUsa(lon: number, lat: number, regionId: string): [number, number] {
  if (regionId === "AK") {
    const [x, y] = conicEqualArea(lon > 0 ? lon - 360 : lon, lat, -154, 50, 55, 65);
    return [150 + x * 310, 448 + y * 310];
  }
  if (regionId === "HI") {
    const [x, y] = conicEqualArea(lon, lat, -157, 20, 8, 18);
    return [315 + x * 920, 468 + y * 920];
  }
  const [x, y] = conicEqualArea(lon, lat, -96, 38.7, 29.5, 45.5);
  return [495 + x * 1070, 260 + y * 1070];
}

export interface Projector {
  width: number;
  height: number;
  pathFor: (region: DecodedRegion) => string;
}

export function createProjector(
  setName: RegionSetName,
  projection: ProjectionName,
  frame?: GeoFrame,
): Projector {
  if (projection === "albers-usa") {
    return {
      width: 960,
      height: 540,
      pathFor: (region) => buildSvgPath(region.polygons, (lon, lat) => projectAlbersUsa(lon, lat, region.id), false),
    };
  }

  let lonMin = -180;
  let lonMax = 180;
  let latMin = -58;
  let latMax = 83;

  if (frame) {
    lonMin = frame.lonMin;
    lonMax = frame.lonMax;
    latMin = frame.latMin;
    latMax = frame.latMax;
  } else if (setName === "europe-countries") {
    lonMin = -25;
    lonMax = 45;
    latMin = 34;
    latMax = 72;
  } else if (setName === "us-states") {
    lonMin = -170;
    lonMax = -66;
    latMin = 18;
    latMax = 72;
  }

  const wraps = lonMin > lonMax;
  const spanLon = wraps ? 360 - lonMin + lonMax : lonMax - lonMin;
  const lon0 = wraps ? ((lonMin + spanLon / 2 + 180) % 360) - 180 : (lonMin + lonMax) / 2;
  const rawFn = projection === "mercator" ? mercatorRaw : equalEarthRaw;

  const sampleCorners: Array<[number, number]> = [
    rawFn(lonMin, latMin, lon0),
    rawFn(lonMax, latMin, lon0),
    rawFn(lonMin, latMax, lon0),
    rawFn(lonMax, latMax, lon0),
    rawFn(lon0, latMin, lon0),
    rawFn(lon0, latMax, lon0),
    rawFn(lonMin, 0, lon0),
    rawFn(lonMax, 0, lon0),
  ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of sampleCorners) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const width = 960;
  const height = frame ? 540 : setName === "europe-countries" ? 560 : 500;
  const pad = 16;
  const dx = Math.max(1e-6, maxX - minX);
  const dy = Math.max(1e-6, maxY - minY);
  const k = Math.min((width - pad * 2) / dx, (height - pad * 2) / dy);
  const ox = (width - dx * k) / 2 - minX * k;
  const oy = (height - dy * k) / 2 - minY * k;

  return {
    width,
    height,
    pathFor: (region) =>
      buildSvgPath(
        region.polygons,
        (lon, lat) => {
          const [rx, ry] = rawFn(lon, lat, lon0);
          return [ox + rx * k, oy + ry * k];
        },
        true,
        width * 0.45,
      ),
  };
}

function buildSvgPath(
  polygons: Array<Array<Array<[number, number]>>>,
  project: (lon: number, lat: number) => [number, number],
  splitSeam: boolean,
  seamThreshold = 420,
): string {
  const parts: string[] = [];
  for (const poly of polygons) {
    for (const ring of poly) {
      if (ring.length < 3) continue;
      let prevX = 0;
      let started = false;
      for (let i = 0; i < ring.length; i += 1) {
        const [x, y] = project(ring[i][0], ring[i][1]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        if (!started || (splitSeam && Math.abs(x - prevX) > seamThreshold)) {
          parts.push(`M${x.toFixed(1)},${y.toFixed(1)}`);
          started = true;
        } else {
          parts.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
        }
        prevX = x;
      }
      if (started) parts.push("Z");
    }
  }
  return parts.join(" ");
}
