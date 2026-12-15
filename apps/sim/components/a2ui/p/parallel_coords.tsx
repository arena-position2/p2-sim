'use client'

import { useState } from 'react'
import { AtomCard, type AtomProps, bool, EmptyNote, isRec, list, optNum, text } from '../shared'
import { compact, niceTicks, scale } from '../shared/chart'

type Dimension = {
  full: string
  label: string
  real: number[]
  values: number[]
  min: number
  max: number
  lo: number
  hi: number
  reverse: boolean
  ticks: number[]
}

const MAX_DIMS = 8
const MAX_ROWS = 200
const SVG_W = 640
const SVG_H = 260
const PAD_TOP = 16
const PAD_BOT = 244

function isValidNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1e12
}

function niceDomain(values: number[]): { min: number; max: number; ticks: number[] } {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  if (lo === hi) {
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1
    const ticks = niceTicks(lo - pad, hi + pad, 4)
    return { min: ticks[0] ?? lo - pad, max: ticks[ticks.length - 1] ?? hi + pad, ticks }
  }
  const rawTicks = niceTicks(lo, hi, 5)
  const min = rawTicks.length ? Math.min(lo, rawTicks[0]) : lo
  const max = rawTicks.length ? Math.max(hi, rawTicks[rawTicks.length - 1]) : hi
  const ticks = rawTicks.length ? rawTicks : [lo, hi]
  return { min, max, ticks }
}

export default function ParallelCoords({ props }: AtomProps<'parallel_coords'>) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)

  const title = text(props.title).trim().slice(0, 80)
  const rawDims = Array.isArray(props.dimensions) ? props.dimensions : []
  const notes: string[] = []

  type RawDim = {
    full: string
    label: string
    raw: unknown[]
    explicitMin?: number
    explicitMax?: number
    reverse: boolean
  }

  const parsed: RawDim[] = []
  let droppedDims = 0
  rawDims.slice(0, MAX_DIMS).forEach((entry, index) => {
    if (!isRec(entry) || !Array.isArray(entry.values)) {
      droppedDims += 1
      return
    }
    const full = text(entry.label).trim()
    const mn = optNum(entry.min)
    const mx = optNum(entry.max)
    const hasRange = mn !== undefined && mx !== undefined && mn < mx
    parsed.push({
      full,
      label: full ? full.slice(0, 24) : `Dimension ${index + 1}`,
      raw: entry.values,
      explicitMin: hasRange ? mn : undefined,
      explicitMax: hasRange ? mx : undefined,
      reverse: bool(entry.reverse, false),
    })
  })

  if (droppedDims > 0) {
    notes.push(
      `${droppedDims} ${droppedDims === 1 ? 'dimension was' : 'dimensions were'} not usable and left out.`
    )
  }
  if (rawDims.length > MAX_DIMS) {
    const extra = rawDims.length - MAX_DIMS
    notes.push(
      `${extra} ${extra === 1 ? 'dimension' : 'dimensions'} beyond the first ${MAX_DIMS} not drawn.`
    )
  }

  const longest = parsed.reduce((acc, d) => Math.max(acc, d.raw.length), 0)
  const nrows = Math.min(MAX_ROWS, longest)
  const keepIndices: number[] = []
  for (let i = 0; i < nrows; i += 1) {
    if (parsed.every((d) => i < d.raw.length && isValidNumber(d.raw[i]))) {
      keepIndices.push(i)
    }
  }

  const droppedRows = nrows - keepIndices.length
  if (droppedRows > 0) {
    notes.push(
      `${droppedRows} ${droppedRows === 1 ? 'row had' : 'rows had'} a missing or non-numeric value and left out.`
    )
  }
  if (longest > MAX_ROWS) {
    notes.push(`${longest - MAX_ROWS} rows beyond the first ${MAX_ROWS} not drawn.`)
  }

  if (parsed.length < 2 || keepIndices.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          Parallel coordinates need at least 2 numeric dimensions and at least 1 complete row.
        </EmptyNote>
      </AtomCard>
    )
  }

  let clampedCount = 0
  const dims: Dimension[] = parsed.map((d) => {
    const real = keepIndices.map((i) => d.raw[i] as number)
    const values = real.map((v) => {
      if (d.explicitMin !== undefined && d.explicitMax !== undefined) {
        if (v < d.explicitMin || v > d.explicitMax) {
          clampedCount += 1
          return Math.min(d.explicitMax, Math.max(d.explicitMin, v))
        }
      }
      return v
    })
    const lo = Math.min(...real)
    const hi = Math.max(...real)
    const domain =
      d.explicitMin !== undefined && d.explicitMax !== undefined
        ? {
            min: d.explicitMin,
            max: d.explicitMax,
            ticks: niceTicks(d.explicitMin, d.explicitMax, 5),
          }
        : niceDomain(values)
    return {
      full: d.full,
      label: d.label,
      real,
      values,
      min: domain.min,
      max: domain.max,
      lo,
      hi,
      reverse: d.reverse,
      ticks: domain.ticks,
    }
  })

  if (clampedCount > 0) {
    notes.push(
      `${clampedCount} ${clampedCount === 1 ? 'value was' : 'values were'} clamped to the axis range.`
    )
  }

  const rawColorBy = props.color_by
  let colorByIdx: number | null = null
  if (typeof rawColorBy === 'string' && rawColorBy.trim() !== '') {
    const target = rawColorBy.trim()
    const idx = dims.findIndex((d) => d.label === target || d.full === target)
    if (idx >= 0) colorByIdx = idx
    else {
      const asNum = optNum(target)
      if (asNum !== undefined && Number.isInteger(asNum) && asNum >= 0 && asNum < dims.length)
        colorByIdx = asNum
    }
  } else if (
    typeof rawColorBy === 'number' &&
    Number.isInteger(rawColorBy) &&
    rawColorBy >= 0 &&
    rawColorBy < dims.length
  ) {
    colorByIdx = rawColorBy
  }
  if (colorByIdx === null && text(rawColorBy).trim()) {
    notes.push(
      `color_by "${text(rawColorBy).slice(0, 40)}" matched no dimension; lines use a single accent.`
    )
  }

  const rawLabels = list(props.row_labels)
  const rowNames = keepIndices.map((origIdx, r) => {
    const lbl = text(rawLabels[origIdx]).trim()
    return lbl ? lbl.slice(0, 30) : `Row ${r + 1}`
  })

  const colCount = dims.length
  const xs = dims.map((_, i) => ((i + 0.5) / colCount) * SVG_W)

  const yOf = (dim: Dimension, val: number) =>
    dim.reverse
      ? scale(val, dim.min, dim.max, PAD_TOP, PAD_BOT)
      : scale(val, dim.min, dim.max, PAD_BOT, PAD_TOP)

  const colorDim = colorByIdx !== null ? dims[colorByIdx] : null
  const rowStroke = (r: number) => {
    if (!colorDim) return 'var(--aurora-accent)'
    const span = colorDim.hi - colorDim.lo
    const ratio = span > 0 ? (colorDim.real[r] - colorDim.lo) / span : 0.5
    const pct = Math.round(32 + ratio * 68)
    return `color-mix(in srgb, var(--aurora-accent) ${pct}%, var(--aurora-c2))`
  }

  const paths = keepIndices.map((_, r) =>
    dims
      .map((d, c) => `${c === 0 ? 'M' : 'L'}${xs[c].toFixed(1)},${yOf(d, d.values[r]).toFixed(1)}`)
      .join(' ')
  )

  const activeRow = hoveredRow !== null && hoveredRow < keepIndices.length ? hoveredRow : null

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='overflow-x-auto' role='region' aria-label='Parallel coordinates chart'>
        <div className='min-w-[360px]' style={{ minWidth: Math.max(320, colCount * 96) }}>
          <div
            className='mb-1.5 grid'
            style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
          >
            {dims.map((d, idx) => (
              <div
                key={idx}
                className='px-1 text-center font-semibold text-[12px] text-[var(--aurora-text)] leading-tight'
              >
                <div className='truncate' title={d.full || d.label}>
                  {d.label}
                </div>
                {d.reverse ? (
                  <div className='font-normal text-[10px] text-[var(--aurora-text3)]'>reversed</div>
                ) : null}
              </div>
            ))}
          </div>

          <div className='relative h-[260px] w-full'>
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              preserveAspectRatio='none'
              className='block size-full'
              role='img'
              aria-label={`Parallel coordinates of ${keepIndices.length} rows across ${colCount} dimensions`}
            >
              {xs.map((x, idx) => (
                <line
                  key={`axis-${idx}`}
                  x1={x}
                  x2={x}
                  y1={PAD_TOP}
                  y2={PAD_BOT}
                  stroke='var(--aurora-line2)'
                  strokeWidth={1.5}
                  vectorEffect='non-scaling-stroke'
                />
              ))}

              <g fill='none' strokeLinejoin='round'>
                {paths.map((d, r) => {
                  const isActive = activeRow === r
                  const dimmed = activeRow !== null && !isActive
                  return (
                    <path
                      key={r}
                      d={d}
                      stroke={rowStroke(r)}
                      strokeWidth={isActive ? 2.75 : 1.5}
                      strokeOpacity={dimmed ? 0.16 : isActive ? 1 : 0.72}
                      vectorEffect='non-scaling-stroke'
                      className='cursor-pointer transition-opacity duration-150'
                      onMouseEnter={() => setHoveredRow(r)}
                      onMouseLeave={() => setHoveredRow(null)}
                    />
                  )
                })}
              </g>
            </svg>

            {dims.map((d, c) =>
              d.ticks.map((tick, tIdx) => {
                const y = yOf(d, tick)
                if (y < PAD_TOP - 4 || y > PAD_BOT + 4) return null
                return (
                  <span
                    key={`${c}-${tIdx}`}
                    aria-hidden
                    className='-translate-x-full -translate-y-1/2 pointer-events-none absolute pr-1.5 font-mono text-[10px] text-[var(--aurora-text3)]'
                    style={{ left: `${(xs[c] / SVG_W) * 100}%`, top: `${(y / SVG_H) * 100}%` }}
                  >
                    {compact(tick)}
                  </span>
                )
              })
            )}
          </div>
        </div>
      </div>

      {activeRow !== null ? (
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[12px]'>
          <span className='font-semibold text-[var(--aurora-text)]'>{rowNames[activeRow]}</span>
          {dims.map((d, c) => (
            <span key={c} className='text-[var(--aurora-text2)]'>
              <span className='text-[var(--aurora-text3)]'>{d.label}: </span>
              <span className='font-medium font-mono text-[var(--aurora-text)]'>
                {compact(d.real[activeRow])}
              </span>
            </span>
          ))}
        </div>
      ) : null}

      {colorDim ? (
        <div className='flex flex-wrap items-center gap-2 text-[11px] text-[var(--aurora-text3)]'>
          <span className='font-medium text-[var(--aurora-text2)]'>{colorDim.label}</span>
          <span className='font-mono'>{compact(colorDim.lo)}</span>
          <span
            aria-hidden
            className='h-2 w-24 rounded-full'
            style={{ background: 'linear-gradient(90deg, var(--aurora-c2), var(--aurora-accent))' }}
          />
          <span className='font-mono'>{compact(colorDim.hi)}</span>
        </div>
      ) : null}

      {notes.length > 0 ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>{notes.join(' ')}</div>
      ) : null}

      <table className='sr-only'>
        <thead>
          <tr>
            <th>Row</th>
            {dims.map((d, i) => (
              <th key={i}>{d.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowNames.map((name, r) => (
            <tr key={r}>
              <td>{name}</td>
              {dims.map((d, c) => (
                <td key={c}>{d.real[r]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  )
}
