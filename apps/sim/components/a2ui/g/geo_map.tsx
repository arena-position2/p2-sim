'use client'

import { useMemo, useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  optNum,
  rec,
  records,
  seriesColor,
  text,
} from '../shared'
import {
  type GeoProjectionName,
  type GeoRegionSet,
  getRegions,
  greatCirclePoints,
  projectAlbersUsa,
  rawEqualEarth,
  rawMercator,
  wrap180,
} from './_fg3-geo'

const VALID_SETS: GeoRegionSet[] = ['world-countries', 'us-states', 'europe-countries']
const VALID_PROJS: GeoProjectionName[] = ['equal-earth', 'mercator', 'albers-usa']
const SHAPES = ['circle', 'square', 'diamond', 'triangle'] as const
const LINE_DASHES = ['', '8 4', '2 4'] as const

const CAT_TOKEN_COLOR: Record<string, string> = {
  accent: 'var(--aurora-accent)',
  accent2: 'var(--aurora-c2)',
  text: 'var(--aurora-text2)',
  muted: 'var(--aurora-text3)',
}

interface ParsedPoint {
  lat: number
  lon: number
  label: string
  value?: number
  group: string
  key: string
}

interface ParsedLine {
  label: string
  path: Array<[number, number]>
  key: string
}

function MarkerGlyph({
  shape,
  x,
  y,
  r,
  fill,
}: {
  shape: (typeof SHAPES)[number]
  x: number
  y: number
  r: number
  fill: string
}) {
  const stroke = 'var(--aurora-panel)'
  if (shape === 'square') {
    return (
      <rect
        x={x - r}
        y={y - r}
        width={r * 2}
        height={r * 2}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.3}
      />
    )
  }
  if (shape === 'diamond') {
    const d = `M${x} ${y - r * 1.25} L${x + r * 1.25} ${y} L${x} ${y + r * 1.25} L${x - r * 1.25} ${y} Z`
    return <path d={d} fill={fill} stroke={stroke} strokeWidth={1.3} />
  }
  if (shape === 'triangle') {
    const d = `M${x} ${y - r * 1.2} L${x + r * 1.15} ${y + r * 0.95} L${x - r * 1.15} ${y + r * 0.95} Z`
    return <path d={d} fill={fill} stroke={stroke} strokeWidth={1.3} />
  }
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={1.3} />
}

export default function GeoMap({ props }: AtomProps<'geo_map'>) {
  const title = text(props.title).slice(0, 80)
  const unit = text(props.unit).slice(0, 12)
  const legendTitle = text(props.legend_title).slice(0, 60)
  const version = optNum(props.version)

  const regionSetRaw = text(props.region_set, 'world-countries')
  const projRaw = text(props.projection)
  const [hoverTip, setHoverTip] = useState<string | null>(null)

  const computed = useMemo(() => {
    const notes: string[] = []
    if (!VALID_SETS.includes(regionSetRaw as GeoRegionSet)) {
      return {
        ok: false as const,
        error: 'region_set must be world-countries, us-states or europe-countries.',
      }
    }
    const rset = regionSetRaw as GeoRegionSet
    if (projRaw && !VALID_PROJS.includes(projRaw as GeoProjectionName)) {
      return {
        ok: false as const,
        error: 'projection must be equal-earth, mercator or albers-usa.',
      }
    }
    const proj: GeoProjectionName =
      (projRaw as GeoProjectionName) || (rset === 'us-states' ? 'albers-usa' : 'equal-earth')
    if (proj === 'albers-usa' && rset !== 'us-states') {
      return { ok: false as const, error: 'albers-usa only works with region_set us-states.' }
    }

    const rawPoints = Array.isArray(props.points) ? props.points : []
    const rawLines = Array.isArray(props.lines) ? props.lines : []
    if (rawPoints.length > 500)
      notes.push(`Only the first 500 of ${rawPoints.length} points were used.`)
    if (rawLines.length > 40) notes.push(`Only the first 40 of ${rawLines.length} lines were used.`)

    let bad = 0
    const pts: ParsedPoint[] = []
    rawPoints.slice(0, 500).forEach((item, idx) => {
      if (!isRec(item)) {
        bad += 1
        return
      }
      const lat = optNum(item.lat)
      const lon = optNum(item.lon)
      if (
        lat === undefined ||
        lon === undefined ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        bad += 1
        return
      }
      pts.push({
        lat,
        lon,
        label: text(item.label).slice(0, 40),
        value: optNum(item.value),
        group: text(item.group).trim().slice(0, 40),
        key: text(item.id).slice(0, 60) || text(item.label).slice(0, 40) || `p${idx}`,
      })
    })

    const lines: ParsedLine[] = []
    rawLines.slice(0, 40).forEach((item, idx) => {
      if (!isRec(item) || !Array.isArray(item.path)) {
        bad += 1
        return
      }
      const path: Array<[number, number]> = []
      for (const stop of item.path.slice(0, 20)) {
        if (!isRec(stop)) continue
        const lat = optNum(stop.lat)
        const lon = optNum(stop.lon)
        if (
          lat !== undefined &&
          lon !== undefined &&
          lat >= -90 &&
          lat <= 90 &&
          lon >= -180 &&
          lon <= 180
        ) {
          path.push([lon, lat])
        }
      }
      if (path.length < 2) {
        bad += 1
        return
      }
      lines.push({
        label: text(item.label).slice(0, 40),
        path,
        key: text(item.id).slice(0, 60) || text(item.label).slice(0, 40) || `l${idx}`,
      })
    })

    if (bad > 0) {
      notes.push(
        `${bad} ${bad === 1 ? 'entry was' : 'entries were'} skipped due to invalid coordinates.`
      )
    }

    const regions = getRegions(rset)

    // Shaded regions
    const rawShade = Array.isArray(props.regions) ? props.regions.slice(0, 250) : []
    const regionMap = new Map<string, string>()
    const catList: string[] = []
    if (Array.isArray(props.categories)) {
      for (const c of props.categories.slice(0, 6)) {
        const s = text(c).trim().slice(0, 40)
        if (s && !catList.includes(s)) catList.push(s)
      }
    }
    for (const entry of records(rawShade)) {
      const rid = text(entry.id).trim().toUpperCase()
      const cat = text(entry.category).trim().slice(0, 40)
      if (!rid || !cat) continue
      if (!regionMap.has(rid)) regionMap.set(rid, cat)
      if (!catList.includes(cat) && catList.length < 6) catList.push(cat)
    }

    if (!pts.length && !lines.length && !regionMap.size) {
      return {
        ok: false as const,
        error: 'Provide points ({lat, lon}), lines ({path}), or shaded regions.',
      }
    }

    // Group normalization (max 6 groups)
    const rawGroups: string[] = []
    for (const p of pts) {
      if (p.group && !rawGroups.includes(p.group)) rawGroups.push(p.group)
    }
    let namedGroups = rawGroups
    if (rawGroups.length > 6) {
      const keep = rawGroups.slice(0, 5)
      notes.push('More than 6 groups: groups after the first 5 are shown as Other.')
      for (const p of pts) {
        if (p.group && !keep.includes(p.group)) p.group = 'Other'
      }
      namedGroups = [...keep, 'Other']
    }
    const hasUngrouped = pts.some((p) => !p.group)

    // Bounds & projection
    const W = 960
    const H = 540
    const frameObj = rec(props.frame)
    let lonMin = rset === 'europe-countries' ? -14 : -180
    let lonMax = rset === 'europe-countries' ? 36 : 180
    let latMin = rset === 'europe-countries' ? 34 : -60
    let latMax = rset === 'europe-countries' ? 72 : 82
    let lam0 = 0

    if (isRec(props.frame) && proj !== 'albers-usa') {
      const fLonMin = optNum(frameObj.lon_min)
      const fLonMax = optNum(frameObj.lon_max)
      const fLatMin = optNum(frameObj.lat_min)
      const fLatMax = optNum(frameObj.lat_max)
      if (
        fLonMin !== undefined &&
        fLonMax !== undefined &&
        fLatMin !== undefined &&
        fLatMax !== undefined
      ) {
        lonMin = Math.max(-180, Math.min(180, fLonMin))
        lonMax = Math.max(-180, Math.min(180, fLonMax))
        latMin = Math.max(-85, Math.min(85, fLatMin))
        latMax = Math.max(-85, Math.min(85, fLatMax))
        if (lonMin > lonMax) {
          lam0 = wrap180((lonMin + lonMax + 360) / 2)
        }
        if (Math.abs(latMax - latMin) < 1) {
          latMin -= 0.5
          latMax += 0.5
        }
      } else {
        notes.push('Invalid frame ignored; showing full region set.')
      }
    }

    const rawProj = proj === 'mercator' ? rawMercator : rawEqualEarth

    // Fit raw projection bounds into W x H
    let minX = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY

    if (proj !== 'albers-usa') {
      const spanLon = lonMin > lonMax ? lonMax + 360 - lonMin : lonMax - lonMin
      for (let i = 0; i <= 12; i += 1) {
        const lo = wrap180(lonMin + (spanLon * i) / 12 - lam0)
        for (let j = 0; j <= 8; j += 1) {
          const la = latMin + ((latMax - latMin) * j) / 8
          const [rx, ry] = rawProj(lo, la)
          if (rx < minX) minX = rx
          if (rx > maxX) maxX = rx
          if (ry < minY) minY = ry
          if (ry > maxY) maxY = ry
        }
      }
    }

    const pad = 20
    const scaleX = maxX > minX ? (W - pad * 2) / (maxX - minX) : 1
    const scaleY = maxY > minY ? (H - pad * 2) / (maxY - minY) : 1
    const sc = Math.min(scaleX, scaleY)
    const ox = (W - (maxX - minX) * sc) / 2 - minX * sc
    const oy = (H - (maxY - minY) * sc) / 2 - minY * sc

    const projectPt = (lon: number, lat: number): [number, number] | null => {
      if (proj === 'albers-usa') {
        return projectAlbersUsa(lon, lat, W, H)
      }
      const adjLon = lam0 ? wrap180(lon - lam0) : lon
      const [rx, ry] = rawProj(adjLon, lat)
      const px = ox + rx * sc
      const py = oy + ry * sc
      return px >= -2 && px <= W + 2 && py >= -2 && py <= H + 2 ? [px, py] : null
    }

    const projectUnclipped = (lon: number, lat: number): [number, number] | null => {
      if (proj === 'albers-usa') return projectAlbersUsa(lon, lat, W, H)
      const adjLon = lam0 ? wrap180(lon - lam0) : lon
      const [rx, ry] = rawProj(adjLon, lat)
      return [ox + rx * sc, oy + ry * sc]
    }

    // Category color lookup
    const catColorsRaw = rec(props.category_colors)
    const catColor = (cat: string, idx: number) => {
      const token = text(catColorsRaw[cat]).toLowerCase()
      return CAT_TOKEN_COLOR[token] ?? seriesColor(idx)
    }

    // Value sizing
    const vals = pts.map((p) => p.value).filter((v): v is number => v !== undefined)
    const loVal = vals.length ? Math.min(...vals) : 0
    const hiVal = vals.length ? Math.max(...vals) : 0

    let outsideCount = 0
    const drawnPts = pts.map((p, idx) => {
      const xy = projectPt(p.lon, p.lat)
      if (!xy) outsideCount += 1
      const gIdx = p.group ? namedGroups.indexOf(p.group) : namedGroups.length
      const shape = SHAPES[gIdx % SHAPES.length]
      const fill = seriesColor(gIdx)
      const r = !vals.length
        ? 5.5
        : p.value === undefined
          ? 4
          : hiVal === loVal
            ? 8
            : 4.5 + 7.5 * Math.sqrt((p.value - loVal) / (hiVal - loVal))
      return { ...p, xy, shape, fill, r, idx }
    })

    if (outsideCount > 0) {
      notes.push(
        `${outsideCount} ${outsideCount === 1 ? 'point is' : 'points are'} outside the frame and not drawn.`
      )
    }

    const drawnLines = lines.map((line, li) => {
      const segments: string[] = []
      for (let k = 0; k < line.path.length - 1; k += 1) {
        const gc = greatCirclePoints(line.path[k], line.path[k + 1], 48)
        let current: string[] = []
        let prevXY: [number, number] | null = null
        for (const [lo, la] of gc) {
          const xy = projectUnclipped(lo, la)
          if (!xy || (prevXY && Math.abs(xy[0] - prevXY[0]) > W * 0.45)) {
            if (current.length >= 2) segments.push(`M${current.join('L')}`)
            current = []
          }
          if (xy) {
            current.push(`${xy[0].toFixed(1)} ${xy[1].toFixed(1)}`)
          }
          prevXY = xy
        }
        if (current.length >= 2) segments.push(`M${current.join('L')}`)
      }
      return {
        ...line,
        d: segments.join(' '),
        dash: LINE_DASHES[li % LINE_DASHES.length],
        stroke: seriesColor(li),
      }
    })

    const basePaths = regions.map((r) => {
      const d = r.rings
        .map((ring) => {
          const coords: string[] = []
          let prevX: number | null = null
          for (const [lo, la] of ring) {
            const xy = projectUnclipped(lo, la)
            if (!xy) continue
            if (prevX !== null && Math.abs(xy[0] - prevX) > W * 0.45) {
              coords.push(`M${xy[0].toFixed(1)} ${xy[1].toFixed(1)}`)
            } else {
              coords.push(
                `${coords.length === 0 ? 'M' : 'L'}${xy[0].toFixed(1)} ${xy[1].toFixed(1)}`
              )
            }
            prevX = xy[0]
          }
          return coords.length >= 3 ? `${coords.join(' ')} Z` : ''
        })
        .filter(Boolean)
        .join(' ')
      const cat = regionMap.get(r.id.toUpperCase())
      const cIdx = cat ? catList.indexOf(cat) : -1
      return { id: r.id, name: r.name, d, cat, fill: cat && cIdx >= 0 ? catColor(cat, cIdx) : null }
    })

    return {
      ok: true as const,
      W,
      H,
      basePaths,
      drawnPts,
      drawnLines,
      namedGroups,
      hasUngrouped,
      catList,
      catColor,
      vals,
      loVal,
      hiVal,
      notes,
      pts,
      lines,
    }
  }, [
    props.categories,
    props.category_colors,
    props.frame,
    props.lines,
    props.points,
    props.regions,
    projRaw,
    regionSetRaw,
  ])

  if (!computed.ok) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>{computed.error}</EmptyNote>
      </AtomCard>
    )
  }

  const {
    W,
    H,
    basePaths,
    drawnPts,
    drawnLines,
    namedGroups,
    hasUngrouped,
    catList,
    catColor,
    vals,
    loVal,
    hiVal,
    notes,
  } = computed
  const unitSuffix = unit ? (unit === '%' ? '%' : ` ${unit}`) : ''

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='relative overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
        <svg
          role='img'
          aria-label={`${title || 'Geo map'}: ${drawnPts.filter((p) => p.xy).length} points, ${drawnLines.length} lines`}
          viewBox={`0 0 ${W} ${H}`}
          className='block h-auto w-full'
        >
          {/* Base regions */}
          {basePaths.map((r) =>
            r.d ? (
              <path
                key={r.id}
                d={r.d}
                fill={r.fill ?? 'var(--aurora-glass2)'}
                fillOpacity={r.fill ? 0.35 : 0.85}
                stroke='var(--aurora-line2)'
                strokeWidth={0.65}
                fillRule='evenodd'
              >
                <title>{r.cat ? `${r.name}: ${r.cat}` : r.name}</title>
              </path>
            ) : null
          )}

          {/* Great-circle lines */}
          {drawnLines.map((line) => (
            <path
              key={line.key}
              d={line.d}
              fill='none'
              stroke={line.stroke}
              strokeWidth={2.5}
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeDasharray={line.dash || undefined}
              onMouseEnter={() =>
                setHoverTip(`${line.label || 'Route'} (${line.path.length} stops)`)
              }
              onMouseLeave={() => setHoverTip(null)}
            >
              <title>{`${line.label || 'Route'}: ${line.path.length} stops`}</title>
            </path>
          ))}

          {/* Points */}
          {drawnPts.map((pt) => {
            if (!pt.xy) return null
            const tip = `${pt.label || pt.key}: ${pt.lat.toFixed(2)}, ${pt.lon.toFixed(2)}${pt.value !== undefined ? ` = ${pt.value}${unitSuffix}` : ''}${pt.group ? ` (${pt.group})` : ''}`
            return (
              <g
                key={`${pt.key}-${pt.idx}`}
                onMouseEnter={() => setHoverTip(tip)}
                onMouseLeave={() => setHoverTip(null)}
                className='cursor-pointer'
              >
                <MarkerGlyph shape={pt.shape} x={pt.xy[0]} y={pt.xy[1]} r={pt.r} fill={pt.fill} />
                <title>{tip}</title>
              </g>
            )
          })}
        </svg>

        {hoverTip ? (
          <div className='pointer-events-none absolute right-2.5 bottom-2.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)]/95 px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text)] shadow'>
            {hoverTip}
          </div>
        ) : null}
      </div>

      {/* Legend */}
      {legendTitle ||
      namedGroups.length > 0 ||
      catList.length > 0 ||
      drawnLines.length > 0 ||
      vals.length > 0 ? (
        <div className='flex flex-col gap-1.5 text-[12px] text-[var(--aurora-text2)]'>
          {legendTitle ? (
            <div className='font-semibold text-[var(--aurora-text)]'>{legendTitle}</div>
          ) : null}
          <ul className='flex flex-wrap gap-x-4 gap-y-1.5'>
            {namedGroups.map((g, gi) => (
              <li key={`g-${g}`} className='inline-flex items-center gap-1.5'>
                <svg aria-hidden width='14' height='14' viewBox='-8 -8 16 16'>
                  <MarkerGlyph
                    shape={SHAPES[gi % SHAPES.length]}
                    x={0}
                    y={0}
                    r={5}
                    fill={seriesColor(gi)}
                  />
                </svg>
                <span>{g}</span>
              </li>
            ))}
            {namedGroups.length > 0 && hasUngrouped ? (
              <li className='inline-flex items-center gap-1.5'>
                <svg aria-hidden width='14' height='14' viewBox='-8 -8 16 16'>
                  <MarkerGlyph
                    shape={SHAPES[namedGroups.length % SHAPES.length]}
                    x={0}
                    y={0}
                    r={5}
                    fill={seriesColor(namedGroups.length)}
                  />
                </svg>
                <span>Ungrouped</span>
              </li>
            ) : null}
            {catList.map((cat, ci) => (
              <li key={`c-${cat}`} className='inline-flex items-center gap-1.5'>
                <span
                  aria-hidden
                  className='inline-block size-3 rounded-sm opacity-75'
                  style={{ background: catColor(cat, ci) }}
                />
                <span>{cat}</span>
              </li>
            ))}
            {drawnLines.map((line, li) => (
              <li key={`l-${line.key}-${li}`} className='inline-flex items-center gap-1.5'>
                <svg aria-hidden width='22' height='12' viewBox='0 0 22 12'>
                  <line
                    x1='1'
                    y1='6'
                    x2='21'
                    y2='6'
                    stroke={line.stroke}
                    strokeWidth='2.5'
                    strokeDasharray={line.dash || undefined}
                  />
                </svg>
                <span>{line.label || `Line ${li + 1}`}</span>
              </li>
            ))}
          </ul>
          {vals.length > 0 ? (
            <p className='text-[11px] text-[var(--aurora-text3)]'>
              Marker size: {loVal}
              {unitSuffix} (smallest) to {hiVal}
              {unitSuffix} (largest).
            </p>
          ) : null}
        </div>
      ) : null}

      {notes.map((n, i) => (
        <p key={i} role='note' className='text-[11px] text-[var(--aurora-text3)]'>
          {n}
        </p>
      ))}
      {version !== undefined && Number.isInteger(version) && version > 1 ? (
        <p role='note' className='text-[11px] text-[var(--aurora-text3)]'>
          geo_map v{version} rendered with v1 layout.
        </p>
      ) : null}

      {/* Accessible screen-reader tables */}
      {drawnPts.length > 0 ? (
        <table className='sr-only'>
          <caption>{title || 'Geo map'} points</caption>
          <thead>
            <tr>
              <th>Point</th>
              <th>Latitude</th>
              <th>Longitude</th>
              <th>Value</th>
              <th>Group</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {drawnPts.map((pt) => (
              <tr key={`${pt.key}-${pt.idx}`}>
                <td>{pt.label || pt.key}</td>
                <td>{pt.lat}</td>
                <td>{pt.lon}</td>
                <td>{pt.value !== undefined ? `${pt.value}${unitSuffix}` : ''}</td>
                <td>{pt.group}</td>
                <td>{pt.xy ? 'drawn' : 'outside the frame'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </AtomCard>
  )
}
