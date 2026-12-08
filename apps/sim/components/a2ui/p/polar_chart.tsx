'use client'

import type { ReactNode } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  num,
  optNum,
  seriesColor,
  text,
} from '../shared'
import { compact, niceTicks } from '../shared/chart'

const MAX_SERIES = 6
const READ_CAP = 5000
const POINT_CAP = 2000
const DASHES = ['', '5 3', '2 2', '7 3 2 3', '9 3', '3 2 1 2']
const SYMBOLS = ['circle', 'square', 'diamond', 'triangle', 'ring', 'cross'] as const

type SymbolKind = (typeof SYMBOLS)[number]

type ParsedSeries = {
  label: string
  r: number[]
  thetaDeg: number[]
  tlabel: string[]
  mode: 'lines' | 'markers' | 'lines+markers'
  fill: boolean
  color: string
  dash: string
  symbol: SymbolKind
}

function isFiniteVal(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1e12
}

function renderMarker(
  sym: SymbolKind,
  cx: number,
  cy: number,
  r: number,
  strokeCol: string
): ReactNode {
  switch (sym) {
    case 'square':
      return <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} />
    case 'diamond':
      return (
        <polygon
          points={`${cx},${cy - r * 1.25} ${cx + r * 1.25},${cy} ${cx},${cy + r * 1.25} ${cx - r * 1.25},${cy}`}
        />
      )
    case 'triangle':
      return (
        <polygon
          points={`${cx},${cy - r * 1.25} ${cx + r * 1.15},${cy + r} ${cx - r * 1.15},${cy + r}`}
        />
      )
    case 'ring':
      return (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill='var(--aurora-card)'
          stroke={strokeCol}
          strokeWidth={1.2}
        />
      )
    case 'cross':
      return (
        <path
          d={`M${cx - r},${cy - r}L${cx + r},${cy + r}M${cx + r},${cy - r}L${cx - r},${cy + r}`}
          stroke={strokeCol}
          strokeWidth={1.3}
          fill='none'
        />
      )
    default:
      return <circle cx={cx} cy={cy} r={r} />
  }
}

export default function PolarChart({ props }: AtomProps<'polar_chart'>) {
  const title = text(props.title).trim().slice(0, 80)
  const rawList = Array.isArray(props.series) ? props.series : []
  const rawCats = Array.isArray(props.categories) ? props.categories : []
  const notes: string[] = []

  const cats: string[] = []
  for (const c of rawCats.slice(0, 12)) {
    if (typeof c === 'string' || isFiniteVal(c)) {
      const s = String(c).slice(0, 30)
      if (s && !cats.includes(s)) cats.push(s)
    }
  }

  let leftOut = 0
  let badEntries = 0
  const rawSeries: Array<{
    k: number
    label: string
    rr: unknown[]
    tt: unknown[]
    mode?: string
    fill?: string
  }> = []

  rawList.slice(0, MAX_SERIES).forEach((entry, k) => {
    if (!isRec(entry)) {
      leftOut += 1
      return
    }
    const rr = Array.isArray(entry.r) ? entry.r : []
    const tt = Array.isArray(entry.theta) ? entry.theta : []
    const lab = text(entry.label).trim().slice(0, 30) || `Series ${k + 1}`
    const maxLen = Math.max(rr.length, tt.length)
    if (maxLen > READ_CAP) {
      notes.push(`Series "${lab}": only the first ${READ_CAP} points were read.`)
    }
    const rSlice = rr.slice(0, READ_CAP)
    const tSlice = tt.slice(0, READ_CAP)
    badEntries += Math.abs(rSlice.length - tSlice.length)
    rawSeries.push({
      k,
      label: lab,
      rr: rSlice,
      tt: tSlice,
      mode: text(entry.mode).trim().toLowerCase(),
      fill: text(entry.fill).trim().toLowerCase(),
    })
  })

  if (leftOut > 0) notes.push(`${leftOut} invalid series left out.`)
  if (rawList.length > MAX_SERIES)
    notes.push(`${rawList.length - MAX_SERIES} series beyond the first ${MAX_SERIES} not drawn.`)

  const categorical =
    cats.length > 0 || rawSeries.some((s) => s.tt.some((v) => typeof v === 'string'))

  if (categorical) {
    for (const s of rawSeries) {
      for (const t of s.tt) {
        if (cats.length < 12 && (typeof t === 'string' || isFiniteVal(t))) {
          const key = String(t).slice(0, 30)
          if (key && !cats.includes(key)) cats.push(key)
        }
      }
    }
  }

  let outsideCat = 0
  const parsedSeries: ParsedSeries[] = []

  for (const s of rawSeries) {
    const pr: number[] = []
    const pt: number[] = []
    const pl: string[] = []
    const pairLen = Math.min(s.rr.length, s.tt.length)
    for (let i = 0; i < pairLen; i += 1) {
      const rv = s.rr[i]
      const tv = s.tt[i]
      if (!isFiniteVal(rv)) {
        badEntries += 1
        continue
      }
      if (categorical) {
        if (typeof tv !== 'string' && !isFiniteVal(tv)) {
          badEntries += 1
          continue
        }
        const ck = String(tv).slice(0, 30)
        const ci = cats.indexOf(ck)
        if (ci < 0) {
          outsideCat += 1
          continue
        }
        pt.push((ci * 360) / Math.max(1, cats.length))
        pl.push(ck)
      } else {
        if (!isFiniteVal(tv)) {
          badEntries += 1
          continue
        }
        pt.push(tv)
        pl.push(String(tv))
      }
      pr.push(rv)
    }

    if (pr.length > 0) {
      const idx = parsedSeries.length
      const mode: ParsedSeries['mode'] =
        s.mode === 'lines' || s.mode === 'markers' || s.mode === 'lines+markers'
          ? s.mode
          : pr.length <= 20
            ? 'lines+markers'
            : 'lines'
      parsedSeries.push({
        label: s.label,
        r: pr,
        thetaDeg: pt,
        tlabel: pl,
        mode,
        fill: s.fill === 'toself',
        color: seriesColor(idx),
        dash: DASHES[idx % DASHES.length],
        symbol: SYMBOLS[idx % SYMBOLS.length],
      })
    }
  }

  if (badEntries > 0) notes.push(`${badEntries} invalid or unpaired entries skipped.`)
  if (outsideCat > 0) notes.push(`${outsideCat} points beyond the first 12 categories not drawn.`)

  if (!parsedSeries.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          A polar chart needs at least one series with radius (r) and angle (theta) arrays.
        </EmptyNote>
      </AtomCard>
    )
  }

  const perSeriesCap = Math.max(1, Math.floor(POINT_CAP / parsedSeries.length))
  for (const s of parsedSeries) {
    const m = s.r.length
    if (m > perSeriesCap) {
      const indices: number[] = []
      for (let i = 0; i < perSeriesCap; i += 1) {
        const idx = perSeriesCap === 1 ? 0 : Math.floor((i * (m - 1)) / (perSeriesCap - 1))
        if (indices[indices.length - 1] !== idx) indices.push(idx)
      }
      notes.push(`Series "${s.label}": thinned ${m} points to ${indices.length}.`)
      s.r = indices.map((i) => s.r[i])
      s.thetaDeg = indices.map((i) => s.thetaDeg[i])
      s.tlabel = indices.map((i) => s.tlabel[i])
    }
  }

  const dirRaw = text(props.direction).trim().toLowerCase()
  const direction =
    dirRaw === 'clockwise' ? -1 : dirRaw === 'counterclockwise' ? 1 : categorical ? -1 : 1
  const rotOpt = optNum(props.rotation)
  const rotation =
    rotOpt !== undefined && Math.abs(rotOpt) <= 360 ? rotOpt : direction === -1 ? 90 : 0
  const rTicksCount = clamp(Math.round(num(props.r_ticks, 4)), 2, 8)
  const thetaStep = clamp(Math.round(num(props.theta_step, 30)), 30, 180)
  const unit = text(props.unit).trim().slice(0, 12)

  const allR = parsedSeries.flatMap((s) => s.r)
  const rawRange = Array.isArray(props.r_range) ? props.r_range : undefined
  let lo = Math.min(0, ...allR)
  let hi = Math.max(0, ...allR)
  if (
    rawRange &&
    rawRange.length === 2 &&
    isFiniteVal(rawRange[0]) &&
    isFiniteVal(rawRange[1]) &&
    rawRange[0] < rawRange[1]
  ) {
    lo = rawRange[0]
    hi = rawRange[1]
  } else {
    const nt = niceTicks(lo, hi, rTicksCount)
    if (nt.length >= 2) {
      lo = Math.min(lo, nt[0])
      hi = Math.max(hi, nt[nt.length - 1])
    }
    if (lo === hi) {
      lo = 0
      hi = 1
    }
  }

  const ticks = niceTicks(lo, hi, rTicksCount).filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9)
  const span = hi - lo || 1
  const cx = 160
  const cy = 160
  const maxR = categorical ? 102 : 114

  const toXY = (deg: number, radiusPx: number): [number, number] => {
    const a = ((rotation + direction * deg) * Math.PI) / 180
    return [cx + radiusPx * Math.cos(a), cy - radiusPx * Math.sin(a)]
  }

  const spokes: Array<{ deg: number; label: string }> = categorical
    ? cats.map((c, i) => ({ deg: (i * 360) / cats.length, label: c }))
    : Array.from({ length: Math.ceil(360 / thetaStep) }, (_, i) => {
        const d = i * thetaStep
        return { deg: d, label: `${d}°` }
      }).filter((s) => s.deg < 360)

  const halfAngle = (categorical ? 360 / Math.max(1, cats.length) : thetaStep) / 2

  let outsideRange = 0
  const seriesGeometry = parsedSeries.map((s) => {
    const pts = s.r.map((rv, i) => {
      const ok = rv >= lo && rv <= hi
      if (!ok) outsideRange += 1
      const radPx = ((rv - lo) / span) * maxR
      const [x, y] = toXY(s.thetaDeg[i], radPx)
      return { x, y, ok, rv, tlabel: s.tlabel[i] }
    })

    const segments: string[] = []
    let currentPath = ''
    for (const p of pts) {
      if (!p.ok) {
        if (currentPath) {
          segments.push(currentPath)
          currentPath = ''
        }
        continue
      }
      currentPath += `${currentPath ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`
    }
    if (currentPath) segments.push(currentPath)

    const openD = segments.join(' ')
    const closedD = segments.map((seg) => `${seg}Z`).join(' ')
    return { s, pts, openD, closedD }
  })

  if (outsideRange > 0) {
    notes.push(
      `${outsideRange} ${outsideRange === 1 ? 'point is' : 'points are'} outside the radial range and not drawn.`
    )
  }

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='mx-auto w-full max-w-[380px]'>
        <svg
          viewBox='0 0 320 320'
          className='block h-auto w-full overflow-visible'
          role='img'
          aria-label={`Polar chart of ${parsedSeries.length} series from ${compact(lo)} to ${compact(hi)}${unit ? ` ${unit}` : ''}`}
        >
          {ticks
            .filter((t) => t > lo)
            .map((t, i) => {
              const r = ((t - lo) / span) * maxR
              return (
                <circle
                  key={`ring-${i}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill='none'
                  stroke='var(--aurora-line)'
                  strokeWidth={1}
                />
              )
            })}

          {spokes.map((sp, i) => {
            const [x2, y2] = toXY(sp.deg, maxR)
            const [lx, ly] = toXY(sp.deg, maxR + 16)
            const anchor = Math.abs(lx - cx) < 6 ? 'middle' : lx > cx ? 'start' : 'end'
            return (
              <g key={`spoke-${i}`}>
                <line x1={cx} y1={cy} x2={x2} y2={y2} stroke='var(--aurora-line)' strokeWidth={1} />
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  dominantBaseline='central'
                  fill='var(--aurora-text2)'
                  fontSize={10}
                  fontWeight={500}
                >
                  {sp.label}
                </text>
              </g>
            )
          })}

          {ticks
            .filter((t) => t > lo)
            .map((t, i) => {
              const r = ((t - lo) / span) * maxR
              const [tx, ty] = toXY(halfAngle, r)
              return (
                <text
                  key={`tick-${i}`}
                  x={tx}
                  y={ty}
                  textAnchor='middle'
                  dominantBaseline='central'
                  fill='var(--aurora-text3)'
                  fontSize={9}
                  fontFamily='ui-monospace, monospace'
                >
                  {compact(t)}
                </text>
              )
            })}

          {seriesGeometry.map(({ s, pts, openD, closedD }, i) => (
            <g key={`series-${i}`}>
              {s.fill && closedD ? (
                <path d={closedD} fill={s.color} fillOpacity={0.16} stroke='none' />
              ) : null}
              {s.mode.includes('lines') && openD ? (
                <path
                  d={openD}
                  fill='none'
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray={s.dash || undefined}
                  strokeLinejoin='round'
                />
              ) : null}
              {s.mode.includes('markers') ? (
                <g fill={s.color} stroke='var(--aurora-card)' strokeWidth={0.8}>
                  {pts
                    .filter((p) => p.ok)
                    .map((p, pi) => (
                      <g key={pi}>{renderMarker(s.symbol, p.x, p.y, 3.2, s.color)}</g>
                    ))}
                </g>
              ) : null}
            </g>
          ))}
        </svg>
      </div>

      {parsedSeries.length > 1 ? (
        <div className='flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--aurora-text2)]'>
          {parsedSeries.map((s, i) => (
            <span key={i} className='inline-flex items-center gap-1.5'>
              <svg width='24' height='12' viewBox='0 0 24 12' aria-hidden className='shrink-0'>
                <line
                  x1={1}
                  y1={6}
                  x2={23}
                  y2={6}
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray={s.dash || undefined}
                />
                <g fill={s.color}>{renderMarker(s.symbol, 12, 6, 3, s.color)}</g>
              </svg>
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      ) : null}

      {notes.length > 0 ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>{notes.join(' ')}</div>
      ) : null}

      <table className='sr-only'>
        <thead>
          <tr>
            <th>Series</th>
            <th>{categorical ? 'Category' : 'Angle'}</th>
            <th>Radius</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {seriesGeometry.flatMap(({ s, pts }, si) =>
            pts.map((p, pi) => (
              <tr key={`${si}-${pi}`}>
                <td>{s.label}</td>
                <td>{p.tlabel}</td>
                <td>
                  {p.rv}
                  {unit ? ` ${unit}` : ''}
                </td>
                <td>{p.ok ? 'drawn' : 'outside radial range'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </AtomCard>
  )
}
