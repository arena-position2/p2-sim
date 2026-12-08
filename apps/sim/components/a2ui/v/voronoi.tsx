'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  optNum,
  seriesColor,
  text,
} from '../shared'
import { compact, niceTicks } from '../shared/chart'

type Pt = [number, number]

interface Site {
  x: number
  y: number
  label: string
  group: string
  value?: number
  color: string
}

const MAX_SITES = 100

/** Clip a convex polygon against the half-plane (p - mid) · normal >= 0 using Sutherland-Hodgman. */
function clipHalfPlane(poly: Pt[], mx: number, my: number, nx: number, ny: number): Pt[] {
  if (poly.length === 0) return []
  const out: Pt[] = []
  const len = poly.length

  for (let i = 0; i < len; i += 1) {
    const a = poly[i]
    const b = poly[(i + 1) % len]
    const da = (a[0] - mx) * nx + (a[1] - my) * ny
    const db = (b[0] - mx) * nx + (b[1] - my) * ny
    const aIn = da >= -1e-9
    const bIn = db >= -1e-9

    if (aIn && bIn) {
      out.push(b)
    } else if (aIn && !bIn) {
      const denom = da - db
      if (Math.abs(denom) > 1e-12) {
        const t = da / denom
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
      }
    } else if (!aIn && bIn) {
      const denom = da - db
      if (Math.abs(denom) > 1e-12) {
        const t = da / denom
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
      }
      out.push(b)
    }
  }
  return out
}

function computeVoronoiCells(
  sites: Site[],
  x0: number,
  y0: number,
  x1: number,
  y1: number
): Pt[][] {
  const box: Pt[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]

  return sites.map((s, i) => {
    let poly = box
    for (let j = 0; j < sites.length; j += 1) {
      if (i === j) continue
      const other = sites[j]
      const mx = (s.x + other.x) * 0.5
      const my = (s.y + other.y) * 0.5
      const nx = s.x - other.x
      const ny = s.y - other.y
      poly = clipHalfPlane(poly, mx, my, nx, ny)
      if (poly.length < 3) return []
    }
    return poly
  })
}

function polygonArea(poly: Pt[]): number {
  if (poly.length < 3) return 0
  let sum = 0
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    sum += a[0] * b[1] - b[0] * a[1]
  }
  return Math.abs(sum) * 0.5
}

function polyWidth(poly: Pt[]): number {
  if (!poly.length) return 0
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  for (const p of poly) {
    if (p[0] < minX) minX = p[0]
    if (p[0] > maxX) maxX = p[0]
  }
  return maxX - minX
}

function safeFieldText(val: unknown, maxLen: number): string {
  if (typeof val === 'string') return val.trim().slice(0, maxLen)
  if (typeof val === 'number' && Number.isFinite(val)) return String(val).slice(0, maxLen)
  return ''
}

export default function Voronoi({ props }: AtomProps<'voronoi'>) {
  const title = text(props.title).trim()
  const xLabel = text(props.x_label).trim()
  const yLabel = text(props.y_label).trim()
  const unit = text(props.unit).trim()
  const version = optNum(props.version)

  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const rawSites = Array.isArray(props.sites) ? props.sites : []
  if (!rawSites.length) {
    return (
      <EmptyNote>
        A Voronoi diagram needs at least 3 sites with numeric x and y coordinates.
      </EmptyNote>
    )
  }

  const notes: string[] = []
  const clippedRaw = rawSites.slice(0, MAX_SITES)
  if (rawSites.length > MAX_SITES) {
    notes.push(`${rawSites.length - MAX_SITES} sites beyond the first ${MAX_SITES} were omitted.`)
  }

  const seen = new Set<string>()
  const parsed: Array<{ x: number; y: number; label: string; group: string; value?: number }> = []
  let badCount = 0
  let mergedCount = 0

  for (const entry of clippedRaw) {
    if (!isRec(entry)) {
      badCount += 1
      continue
    }
    const x = optNum(entry.x)
    const y = optNum(entry.y)
    if (x === undefined || y === undefined || Math.abs(x) > 1e12 || Math.abs(y) > 1e12) {
      badCount += 1
      continue
    }
    const key = `${x},${y}`
    if (seen.has(key)) {
      mergedCount += 1
      continue
    }
    seen.add(key)
    const v = optNum(entry.value)
    parsed.push({
      x,
      y,
      label: safeFieldText(entry.label, 24),
      group: safeFieldText(entry.group, 20),
      value: v !== undefined && Math.abs(v) <= 1e12 ? v : undefined,
    })
  }

  if (badCount > 0)
    notes.push(`${badCount} invalid ${badCount === 1 ? 'entry was' : 'entries were'} skipped.`)
  if (mergedCount > 0) {
    notes.push(
      `${mergedCount} duplicate ${mergedCount === 1 ? 'position was' : 'positions were'} merged.`
    )
  }

  if (parsed.length < 3) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          A Voronoi diagram needs at least 3 sites at distinct positions (got {parsed.length}).
        </EmptyNote>
      </AtomCard>
    )
  }

  const groups: string[] = []
  for (const s of parsed) {
    if (s.group && !groups.includes(s.group)) groups.push(s.group)
  }

  const sites: Site[] = parsed.map((s) => ({
    ...s,
    color: s.group
      ? seriesColor(groups.indexOf(s.group))
      : groups.length
        ? 'var(--aurora-text3)'
        : seriesColor(0),
  }))

  const xs = sites.map((s) => s.x)
  const ys = sites.map((s) => s.y)
  let minX = Math.min(...xs)
  let maxX = Math.max(...xs)
  let minY = Math.min(...ys)
  let maxY = Math.max(...ys)
  if (minX === maxX) {
    minX -= 1
    maxX += 1
  }
  if (minY === maxY) {
    minY -= 1
    maxY += 1
  }
  const padX = (maxX - minX) * 0.08
  const padY = (maxY - minY) * 0.08
  const xTicks = niceTicks(minX - padX, maxX + padX, 5)
  const yTicks = niceTicks(minY - padY, maxY + padY, 5)
  const x0 = xTicks[0] ?? minX - padX
  const x1 = xTicks[xTicks.length - 1] ?? maxX + padX
  const y0 = yTicks[0] ?? minY - padY
  const y1 = yTicks[yTicks.length - 1] ?? maxY + padY

  const cells = computeVoronoiCells(sites, x0, y0, x1, y1)
  const totalArea = Math.max(1e-12, (x1 - x0) * (y1 - y0))
  const shares = cells.map((cell) => (polygonArea(cell) / totalArea) * 100)

  let largestIdx = 0
  for (let i = 1; i < shares.length; i += 1) {
    if (shares[i] > shares[largestIdx]) largestIdx = i
  }

  const marginLeft = 48
  const marginRight = 18
  const marginTop = 16
  const marginBottom = 34
  const plotW = 494
  const rawH = plotW * ((y1 - y0) / Math.max(1e-9, x1 - x0))
  const plotH = Math.round(clamp(rawH, 210, 380))
  const svgW = marginLeft + plotW + marginRight
  const svgH = marginTop + plotH + marginBottom

  const sx = (v: number) => marginLeft + ((v - x0) / Math.max(1e-9, x1 - x0)) * plotW
  const sy = (v: number) => marginTop + ((y1 - v) / Math.max(1e-9, y1 - y0)) * plotH

  const siteName = (idx: number) => sites[idx]?.label || `Site ${idx + 1}`
  const activeSite = activeIndex !== null ? sites[activeIndex] : null
  const activeShare = activeIndex !== null ? shares[activeIndex] : 0

  const ariaLabel = `Voronoi diagram of ${sites.length} sites${groups.length ? ` in ${groups.length} groups` : ''}. Largest region: ${siteName(largestIdx)} (${shares[largestIdx].toFixed(1)}% of area).`

  return (
    <AtomCard
      title={title || undefined}
      subtitle={yLabel || undefined}
      bodyClassName='flex flex-col gap-3'
    >
      <svg
        role='img'
        aria-label={ariaLabel}
        viewBox={`0 0 ${svgW} ${svgH}`}
        className='block h-auto w-full'
      >
        <rect
          x={marginLeft}
          y={marginTop}
          width={plotW}
          height={plotH}
          fill='var(--aurora-inset)'
          stroke='var(--aurora-line2)'
          strokeWidth={1}
        />

        {cells.map((poly, idx) => {
          const site = sites[idx]
          const cx = sx(site.x)
          const cy = sy(site.y)
          const screenPoly: Pt[] = poly.map(([px, py]) => [sx(px), sy(py)])
          const pointsStr = screenPoly
            .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
            .join(' ')
          const selected = activeIndex === idx
          const showLabel =
            Boolean(site.label) && polyWidth(screenPoly) > Math.max(54, site.label.length * 6.8)
          const tip = `${siteName(idx)}${site.group ? ` (${site.group})` : ''}: ${
            site.value !== undefined ? `${compact(site.value)}${unit ? ` ${unit}` : ''}, ` : ''
          }${shares[idx].toFixed(1)}% of area`

          return (
            <g
              key={idx}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex((prev) => (prev === idx ? null : prev))}
              className='cursor-pointer'
            >
              <title>{tip}</title>
              {screenPoly.length >= 3 ? (
                <polygon
                  points={pointsStr}
                  fill={site.color}
                  fillOpacity={selected ? 0.36 : 0.2}
                  stroke='var(--aurora-text)'
                  strokeOpacity={selected ? 0.8 : 0.42}
                  strokeWidth={selected ? 1.6 : 1}
                  strokeLinejoin='round'
                />
              ) : null}
              <circle cx={cx} cy={cy} r={4.5} fill='var(--aurora-card)' />
              <circle cx={cx} cy={cy} r={3} fill={site.color} />
              {showLabel ? (
                <text
                  x={cx}
                  y={cy + 14}
                  textAnchor='middle'
                  fill='var(--aurora-text)'
                  fontSize={11}
                  fontWeight={selected ? 700 : 500}
                >
                  {site.label}
                </text>
              ) : null}
            </g>
          )
        })}

        {xTicks.map((tick, idx) => {
          const x = sx(tick)
          return (
            <g key={`x-${idx}`}>
              <line
                x1={x}
                y1={marginTop + plotH}
                x2={x}
                y2={marginTop + plotH + 4}
                stroke='var(--aurora-line2)'
              />
              <text
                x={x}
                y={marginTop + plotH + 17}
                textAnchor='middle'
                fill='var(--aurora-text3)'
                fontSize={10.5}
              >
                {compact(tick)}
              </text>
            </g>
          )
        })}

        {yTicks.map((tick, idx) => {
          const y = sy(tick)
          return (
            <g key={`y-${idx}`}>
              <line
                x1={marginLeft - 4}
                y1={y}
                x2={marginLeft}
                y2={y}
                stroke='var(--aurora-line2)'
              />
              <text
                x={marginLeft - 8}
                y={y}
                textAnchor='end'
                dominantBaseline='central'
                fill='var(--aurora-text3)'
                fontSize={10.5}
              >
                {compact(tick)}
              </text>
            </g>
          )
        })}
      </svg>

      {xLabel ? (
        <div className='-mt-1 text-center text-[12px] text-[var(--aurora-text3)]'>{xLabel}</div>
      ) : null}

      {groups.length > 0 ? (
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--aurora-text2)]'>
          {groups.map((g, idx) => (
            <span key={g} className='inline-flex items-center gap-1.5'>
              <span
                aria-hidden
                className='size-3 rounded-sm border'
                style={{
                  borderColor: seriesColor(idx),
                  background: `color-mix(in srgb, ${seriesColor(idx)} 28%, transparent)`,
                }}
              />
              <span>{g}</span>
            </span>
          ))}
        </div>
      ) : null}

      <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2 text-[12px] text-[var(--aurora-text2)]'>
        {activeSite && activeIndex !== null ? (
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <span className='font-semibold text-[var(--aurora-text)]'>
              {siteName(activeIndex)}
              {activeSite.group ? ` · ${activeSite.group}` : ''}
            </span>
            <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>
              ({compact(activeSite.x)}, {compact(activeSite.y)})
              {activeSite.value !== undefined
                ? ` · ${compact(activeSite.value)}${unit ? ` ${unit}` : ''}`
                : ''}{' '}
              · {activeShare.toFixed(1)}% area
            </span>
          </div>
        ) : (
          <span>
            {sites.length} sites · Largest region:{' '}
            <strong className='text-[var(--aurora-text)]'>{siteName(largestIdx)}</strong> (
            {shares[largestIdx].toFixed(1)}%)
          </span>
        )}
      </div>

      {notes.length > 0 || (version !== undefined && version > 1) ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>
          {notes.join(' ')}
          {version !== undefined && version > 1 ? ` Rendered as v1 (requested v${version}).` : ''}
        </div>
      ) : null}
    </AtomCard>
  )
}
