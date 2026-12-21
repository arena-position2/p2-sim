'use client'

import { useState } from 'react'
import { Table as TableIcon } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  EmptyNote,
  isRec,
  list,
  optNum,
  Pill,
  seriesColor,
  text,
} from '../shared'
import { niceTicks, scale } from '../shared/chart'

type QuartileMethod = 'linear' | 'exclusive' | 'inclusive'

type GroupStats = {
  label: string
  n: number
  min: number
  q1: number
  median: number
  q3: number
  max: number
  lo: number
  hi: number
  mean: number
  notchLo?: number
  notchHi?: number
  outliers: number[]
  values: number[]
  color: string
}

function quantileLinear(sorted: number[], p: number): number {
  const n = sorted.length
  if (!n) return 0
  if (n === 1 || p <= 0) return sorted[0]
  if (p >= 1) return sorted[n - 1]
  const idx = (n - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo)
}

function medianSorted(sorted: number[]): number {
  const n = sorted.length
  if (!n) return 0
  const mid = Math.floor(n / 2)
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

function computeQuartiles(sorted: number[], method: QuartileMethod): [number, number, number] {
  const med = medianSorted(sorted)
  if (method === 'linear') {
    return [quantileLinear(sorted, 0.25), med, quantileLinear(sorted, 0.75)]
  }
  const n = sorted.length
  const mid = Math.floor(n / 2)
  if (method === 'exclusive') {
    const lower = sorted.slice(0, mid)
    const upper = sorted.slice(n % 2 === 1 ? mid + 1 : mid)
    return [medianSorted(lower), med, medianSorted(upper)]
  }
  const lower = sorted.slice(0, n % 2 === 1 ? mid + 1 : mid)
  const upper = sorted.slice(mid)
  return [medianSorted(lower), med, medianSorted(upper)]
}

function kdeProfile(sorted: number[], bandwidthOpt?: number): Array<[number, number]> {
  const n = sorted.length
  if (n < 2) return []
  const min = sorted[0]
  const max = sorted[n - 1]
  const range = max - min
  if (range <= 0) return []
  const mean = sorted.reduce((a, b) => a + b, 0) / n
  const variance = sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / n
  const sd = Math.sqrt(variance)
  const iqr = quantileLinear(sorted, 0.75) - quantileLinear(sorted, 0.25)
  const spread = iqr > 0 ? Math.min(sd, iqr / 1.34) : sd
  const defaultBw = 0.9 * (spread > 0 ? spread : range / 4) * n ** -0.2
  const bw = Math.max(bandwidthOpt && bandwidthOpt > 0 ? bandwidthOpt : defaultBw, range * 1e-6)

  const steps = 36
  const pts: Array<[number, number]> = []
  let maxDensity = 0
  for (let i = 0; i <= steps; i += 1) {
    const x = min + (i / steps) * range
    let sum = 0
    for (let j = 0; j < n; j += 1) {
      const u = (x - sorted[j]) / bw
      sum += Math.exp(-0.5 * u * u)
    }
    const d = sum / (n * bw * Math.sqrt(2 * Math.PI))
    if (d > maxDensity) maxDensity = d
    pts.push([x, d])
  }
  if (maxDensity <= 0) return []
  return pts.map(([x, d]) => [x, d / maxDensity])
}

function dodgeBeeswarm(positions: number[], maxOffset: number, radius = 3.2): number[] {
  const placed: Array<{ x: number; y: number }> = []
  const out: number[] = []
  const minDistSq = (radius * 2) ** 2

  for (const x of positions) {
    let bestY = 0
    const candidates = [0]
    for (let step = 1; step <= 12; step += 1) {
      const dy = step * radius * 1.45
      if (dy <= maxOffset) {
        candidates.push(dy, -dy)
      }
    }
    let found = false
    for (const cy of candidates) {
      let collides = false
      for (let i = placed.length - 1; i >= 0; i -= 1) {
        const dx = x - placed[i].x
        if (dx > radius * 2.2) break
        const dy = cy - placed[i].y
        if (dx * dx + dy * dy < minDistSq) {
          collides = true
          break
        }
      }
      if (!collides) {
        bestY = cy
        found = true
        break
      }
    }
    if (!found) {
      bestY = placed.length % 2 === 0 ? maxOffset : -maxOffset
    }
    placed.push({ x, y: bestY })
    out.push(bestY)
  }
  return out
}

function fmtVal(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) >= 1000 || (Math.abs(value) > 0 && Math.abs(value) < 0.01)) {
    return value.toPrecision(3)
  }
  return Number(value.toFixed(2)).toString()
}

export default function BoxPlot({ props }: AtomProps<'box_plot'>) {
  const title = text(props.title).slice(0, 80)
  const xLabel = text(props.x_label).slice(0, 40)
  const unit = text(props.unit).slice(0, 12)
  const methodRaw = text(props.quartile_method, 'linear').toLowerCase()
  const method: QuartileMethod =
    methodRaw === 'exclusive' || methodRaw === 'inclusive' ? methodRaw : 'linear'
  const showMean = bool(props.show_mean, false)
  const orientation = text(props.orientation, 'h').toLowerCase() === 'v' ? 'v' : 'h'
  const notches = bool(props.notches, false)
  const shape = text(props.shape, 'box').toLowerCase() === 'violin' ? 'violin' : 'box'
  const bandwidthOpt = optNum(props.bandwidth)
  const showPoints = bool(props.show_points, false) && shape === 'box'
  const version = optNum(props.version)

  const [hovered, setHovered] = useState<number | null>(null)
  const [showTable, setShowTable] = useState(false)

  const rawGroups = list(props.groups)
  const groups: GroupStats[] = []
  const notes: string[] = []
  let leftOut = 0

  for (let i = 0; i < Math.min(rawGroups.length, 12); i += 1) {
    const entry = rawGroups[i]
    if (!isRec(entry)) {
      leftOut += 1
      continue
    }
    const label = text(entry.label, `Group ${i + 1}`).slice(0, 30)
    const color = seriesColor(i)
    const statsObj = isRec(entry.stats) ? entry.stats : null
    const rawVals = list(entry.values).slice(0, 2000)
    const usable = rawVals
      .filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1e12
      )
      .sort((a, b) => a - b)

    if (
      statsObj &&
      optNum(statsObj.q1) !== undefined &&
      optNum(statsObj.median) !== undefined &&
      optNum(statsObj.q3) !== undefined
    ) {
      const q1 = optNum(statsObj.q1) ?? 0
      const median = optNum(statsObj.median) ?? 0
      const q3 = optNum(statsObj.q3) ?? 0
      if (q1 <= median && median <= q3) {
        const lo = optNum(statsObj.lo) ?? optNum(statsObj.min) ?? q1
        const hi = optNum(statsObj.hi) ?? optNum(statsObj.max) ?? q3
        const min = optNum(statsObj.min) ?? lo
        const max = optNum(statsObj.max) ?? hi
        const mean = optNum(statsObj.mean) ?? median
        const n = Math.max(1, Math.round(optNum(statsObj.n) ?? (usable.length || 5)))
        const iqr = q3 - q1
        const notchHalf = (1.57 * iqr) / Math.sqrt(n)
        groups.push({
          label,
          n,
          min,
          q1,
          median,
          q3,
          max,
          lo,
          hi,
          mean,
          notchLo: clamp(median - notchHalf, q1, q3),
          notchHi: clamp(median + notchHalf, q1, q3),
          outliers: [],
          values: usable,
          color,
        })
        continue
      }
    }

    if (usable.length < 5) {
      leftOut += 1
      continue
    }

    const [q1, median, q3] = computeQuartiles(usable, method)
    const iqr = q3 - q1
    const lowerFence = q1 - 1.5 * iqr
    const upperFence = q3 + 1.5 * iqr
    let lo = q1
    let hi = q3
    const outliers: number[] = []
    for (const v of usable) {
      if (v < lowerFence || v > upperFence) outliers.push(v)
      else {
        if (v < lo) lo = v
        if (v > hi) hi = v
      }
    }
    const mean = usable.reduce((a, b) => a + b, 0) / usable.length
    const notchHalf = (1.57 * iqr) / Math.sqrt(usable.length)
    groups.push({
      label,
      n: usable.length,
      min: usable[0],
      q1,
      median,
      q3,
      max: usable[usable.length - 1],
      lo,
      hi,
      mean,
      notchLo: clamp(median - notchHalf, q1, q3),
      notchHi: clamp(median + notchHalf, q1, q3),
      outliers,
      values: usable,
      color,
    })
  }

  if (leftOut > 0) {
    notes.push(
      `${leftOut} group${leftOut === 1 ? '' : 's'} had fewer than 5 usable numbers and ${leftOut === 1 ? 'was' : 'were'} omitted.`
    )
  }
  if (rawGroups.length > 12) {
    notes.push(
      `${rawGroups.length - 12} group${rawGroups.length - 12 === 1 ? '' : 's'} beyond the first 12 were omitted.`
    )
  }
  if (version && version > 1) {
    notes.push(`Rendered with box_plot v1 contract (requested v${version}).`)
  }

  if (!groups.length) {
    return (
      <AtomCard title={title || 'Box plot'}>
        <EmptyNote>A box plot needs at least one group with 5 usable numbers.</EmptyNote>
      </AtomCard>
    )
  }

  const allMin = Math.min(...groups.map((g) => Math.min(g.min, g.lo)))
  const allMax = Math.max(...groups.map((g) => Math.max(g.max, g.hi)))
  const padDomain = (allMax - allMin) * 0.06 || 1
  const ticks = niceTicks(allMin - padDomain, allMax + padDomain, 5)
  const d0 = ticks.length ? Math.min(ticks[0], allMin) : allMin - padDomain
  const d1 = ticks.length ? Math.max(ticks[ticks.length - 1], allMax) : allMax + padDomain
  const unitSuffix = unit ? ` ${unit}` : ''
  const axisCaption = xLabel ? (unit ? `${xLabel} (${unit})` : xLabel) : unit

  const isHorizontal = orientation === 'h'
  const svgW = 620
  const rowH = showPoints ? 64 : shape === 'violin' ? 56 : 44
  const svgH = isHorizontal ? 24 + groups.length * rowH + 38 : 280

  const padL = isHorizontal ? 116 : 56
  const padR = 24
  const padT = 18
  const padB = isHorizontal ? 38 : 44
  const plotW = svgW - padL - padR
  const plotH = svgH - padT - padB

  const activeGroup = hovered !== null ? groups[hovered] : null

  return (
    <AtomCard
      title={title || (shape === 'violin' ? 'Violin plot' : 'Box plot')}
      subtitle={
        activeGroup
          ? `${activeGroup.label}: median ${fmtVal(activeGroup.median)}${unitSuffix} · IQR ${fmtVal(activeGroup.q1)}–${fmtVal(activeGroup.q3)}${unitSuffix} · n=${activeGroup.n}`
          : axisCaption || undefined
      }
      actions={
        <div className='flex items-center gap-1.5'>
          {shape === 'violin' ? <Pill tone='accent'>Violin</Pill> : null}
          <button
            type='button'
            onClick={() => setShowTable((prev) => !prev)}
            aria-expanded={showTable}
            className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <TableIcon className='size-3' />
            {showTable ? 'Hide table' : 'Summary'}
          </button>
        </div>
      }
      footer={
        notes.length ? (
          <div className='space-y-1 text-[11px] text-[var(--aurora-text3)]'>
            {notes.map((note, idx) => (
              <p key={idx} className='m-0'>
                {note}
              </p>
            ))}
          </div>
        ) : undefined
      }
    >
      <div className='w-full overflow-x-auto'>
        <svg
          role='img'
          aria-label={title || `Box plot of ${groups.length} groups`}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className='h-auto w-full min-w-[300px]'
        >
          {isHorizontal ? (
            <>
              {ticks.map((tick) => {
                const x = scale(tick, d0, d1, padL, padL + plotW)
                return (
                  <g key={tick}>
                    <line
                      x1={x}
                      y1={padT}
                      x2={x}
                      y2={padT + plotH}
                      stroke='var(--aurora-line)'
                      strokeDasharray='3 3'
                    />
                    <text
                      x={x}
                      y={padT + plotH + 16}
                      textAnchor='middle'
                      fontSize='11'
                      fill='var(--aurora-text3)'
                    >
                      {fmtVal(tick)}
                    </text>
                  </g>
                )
              })}
              <line
                x1={padL}
                y1={padT + plotH}
                x2={padL + plotW}
                y2={padT + plotH}
                stroke='var(--aurora-line2)'
              />

              {groups.map((g, idx) => {
                const cy = padT + idx * rowH + rowH / 2
                const boxH = shape === 'violin' ? 10 : showPoints ? 22 : 24
                const xLo = scale(g.lo, d0, d1, padL, padL + plotW)
                const xHi = scale(g.hi, d0, d1, padL, padL + plotW)
                const xQ1 = scale(g.q1, d0, d1, padL, padL + plotW)
                const xMed = scale(g.median, d0, d1, padL, padL + plotW)
                const xQ3 = scale(g.q3, d0, d1, padL, padL + plotW)
                const xMean = scale(g.mean, d0, d1, padL, padL + plotW)
                const isActive = hovered === idx

                const violinPts =
                  shape === 'violin' && g.values.length >= 5
                    ? kdeProfile(g.values, bandwidthOpt)
                    : []
                const violinPath = violinPts.length
                  ? [
                      ...violinPts.map(
                        ([vx, vd], i) =>
                          `${i === 0 ? 'M' : 'L'}${scale(vx, d0, d1, padL, padL + plotW).toFixed(1)},${(cy - vd * (rowH * 0.4)).toFixed(1)}`
                      ),
                      ...[...violinPts]
                        .reverse()
                        .map(
                          ([vx, vd]) =>
                            `L${scale(vx, d0, d1, padL, padL + plotW).toFixed(1)},${(cy + vd * (rowH * 0.4)).toFixed(1)}`
                        ),
                      'Z',
                    ].join(' ')
                  : ''

                const maxDots = Math.max(5, Math.floor(300 / groups.length))
                const sampled =
                  showPoints && g.values.length
                    ? g.values.length <= maxDots
                      ? g.values
                      : Array.from(
                          { length: maxDots },
                          (_, k) =>
                            g.values[Math.round((k * (g.values.length - 1)) / (maxDots - 1))]
                        )
                    : []
                const dotXs = sampled.map((v) => scale(v, d0, d1, padL, padL + plotW))
                const dotYs = sampled.length ? dodgeBeeswarm(dotXs, rowH * 0.38) : []

                const notchPath =
                  notches && g.notchLo !== undefined && g.notchHi !== undefined
                    ? `M${xQ1},${cy - boxH / 2} L${scale(g.notchLo, d0, d1, padL, padL + plotW)},${cy - boxH / 2} L${xMed},${cy - boxH * 0.22} L${scale(g.notchHi, d0, d1, padL, padL + plotW)},${cy - boxH / 2} L${xQ3},${cy - boxH / 2} L${xQ3},${cy + boxH / 2} L${scale(g.notchHi, d0, d1, padL, padL + plotW)},${cy + boxH / 2} L${xMed},${cy + boxH * 0.22} L${scale(g.notchLo, d0, d1, padL, padL + plotW)},${cy + boxH / 2} L${xQ1},${cy + boxH / 2} Z`
                    : ''

                return (
                  <g
                    key={`${g.label}-${idx}`}
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                    className='cursor-pointer'
                  >
                    <rect
                      x={padL}
                      y={cy - rowH / 2}
                      width={plotW}
                      height={rowH}
                      fill={isActive ? 'var(--aurora-glass2)' : 'transparent'}
                      rx={6}
                    />
                    <text
                      x={padL - 10}
                      y={cy + 4}
                      textAnchor='end'
                      fontSize='12'
                      fontWeight={isActive ? 600 : 500}
                      fill={isActive ? 'var(--aurora-text)' : 'var(--aurora-text2)'}
                    >
                      {g.label.length > 15 ? `${g.label.slice(0, 14)}…` : g.label}
                    </text>

                    {violinPath ? (
                      <path
                        d={violinPath}
                        fill={g.color}
                        fillOpacity={0.22}
                        stroke={g.color}
                        strokeWidth={1.5}
                      />
                    ) : null}

                    {dotXs.map((dx, di) => (
                      <circle
                        key={di}
                        cx={dx}
                        cy={cy + dotYs[di]}
                        r={2.5}
                        fill={g.color}
                        fillOpacity={0.55}
                      />
                    ))}

                    <line
                      x1={xLo}
                      y1={cy}
                      x2={xHi}
                      y2={cy}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />
                    <line
                      x1={xLo}
                      y1={cy - boxH * 0.34}
                      x2={xLo}
                      y2={cy + boxH * 0.34}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />
                    <line
                      x1={xHi}
                      y1={cy - boxH * 0.34}
                      x2={xHi}
                      y2={cy + boxH * 0.34}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />

                    {notchPath ? (
                      <path
                        d={notchPath}
                        fill={g.color}
                        fillOpacity={showPoints ? 0.16 : 0.28}
                        stroke={g.color}
                        strokeWidth={1.75}
                      />
                    ) : (
                      <rect
                        x={xQ1}
                        y={cy - boxH / 2}
                        width={Math.max(2, xQ3 - xQ1)}
                        height={boxH}
                        rx={3}
                        fill={g.color}
                        fillOpacity={showPoints ? 0.16 : 0.28}
                        stroke={g.color}
                        strokeWidth={1.75}
                      />
                    )}

                    <line
                      x1={xMed}
                      y1={cy - boxH / 2}
                      x2={xMed}
                      y2={cy + boxH / 2}
                      stroke={g.color}
                      strokeWidth={3}
                    />

                    {showMean ? (
                      <polygon
                        points={`${xMean},${cy - 5} ${xMean + 5},${cy} ${xMean},${cy + 5} ${xMean - 5},${cy}`}
                        fill='var(--aurora-panel)'
                        stroke={g.color}
                        strokeWidth={1.75}
                      />
                    ) : null}

                    {g.outliers.slice(0, 40).map((o, oi) => (
                      <circle
                        key={oi}
                        cx={scale(o, d0, d1, padL, padL + plotW)}
                        cy={cy}
                        r={3.2}
                        fill='var(--aurora-panel)'
                        stroke={g.color}
                        strokeWidth={1.5}
                      />
                    ))}
                  </g>
                )
              })}
            </>
          ) : (
            <>
              {ticks.map((tick) => {
                const y = scale(tick, d0, d1, padT + plotH, padT)
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={padL + plotW}
                      y2={y}
                      stroke='var(--aurora-line)'
                      strokeDasharray='3 3'
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor='end'
                      fontSize='11'
                      fill='var(--aurora-text3)'
                    >
                      {fmtVal(tick)}
                    </text>
                  </g>
                )
              })}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke='var(--aurora-line2)' />

              {groups.map((g, idx) => {
                const colW = plotW / groups.length
                const cx = padL + idx * colW + colW / 2
                const boxW = Math.min(34, colW * 0.45)
                const yLo = scale(g.lo, d0, d1, padT + plotH, padT)
                const yHi = scale(g.hi, d0, d1, padT + plotH, padT)
                const yQ1 = scale(g.q1, d0, d1, padT + plotH, padT)
                const yMed = scale(g.median, d0, d1, padT + plotH, padT)
                const yQ3 = scale(g.q3, d0, d1, padT + plotH, padT)
                const yMean = scale(g.mean, d0, d1, padT + plotH, padT)
                const isActive = hovered === idx

                return (
                  <g
                    key={`${g.label}-${idx}`}
                    onMouseEnter={() => setHovered(idx)}
                    onMouseLeave={() => setHovered(null)}
                    className='cursor-pointer'
                  >
                    <line
                      x1={cx}
                      y1={yLo}
                      x2={cx}
                      y2={yHi}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />
                    <line
                      x1={cx - boxW * 0.34}
                      y1={yLo}
                      x2={cx + boxW * 0.34}
                      y2={yLo}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />
                    <line
                      x1={cx - boxW * 0.34}
                      y1={yHi}
                      x2={cx + boxW * 0.34}
                      y2={yHi}
                      stroke='var(--aurora-text3)'
                      strokeWidth={1.5}
                    />
                    <rect
                      x={cx - boxW / 2}
                      y={yQ3}
                      width={boxW}
                      height={Math.max(2, yQ1 - yQ3)}
                      rx={3}
                      fill={g.color}
                      fillOpacity={0.28}
                      stroke={g.color}
                      strokeWidth={1.75}
                    />
                    <line
                      x1={cx - boxW / 2}
                      y1={yMed}
                      x2={cx + boxW / 2}
                      y2={yMed}
                      stroke={g.color}
                      strokeWidth={3}
                    />
                    {showMean ? (
                      <polygon
                        points={`${cx},${yMean - 5} ${cx + 5},${yMean} ${cx},${yMean + 5} ${cx - 5},${yMean}`}
                        fill='var(--aurora-panel)'
                        stroke={g.color}
                        strokeWidth={1.75}
                      />
                    ) : null}
                    {g.outliers.slice(0, 40).map((o, oi) => (
                      <circle
                        key={oi}
                        cx={cx}
                        cy={scale(o, d0, d1, padT + plotH, padT)}
                        r={3.2}
                        fill='var(--aurora-panel)'
                        stroke={g.color}
                        strokeWidth={1.5}
                      />
                    ))}
                    <text
                      x={cx}
                      y={padT + plotH + 18}
                      textAnchor='middle'
                      fontSize='11'
                      fontWeight={isActive ? 600 : 500}
                      fill={isActive ? 'var(--aurora-text)' : 'var(--aurora-text2)'}
                    >
                      {g.label.length > 12 ? `${g.label.slice(0, 11)}…` : g.label}
                    </text>
                  </g>
                )
              })}
            </>
          )}
        </svg>
      </div>

      {showTable ? (
        <div className='mt-3 overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left text-[12px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]'>
                <th className='px-3 py-2 font-semibold'>Group</th>
                <th className='px-2 py-2 font-semibold'>n</th>
                <th className='px-2 py-2 font-semibold'>Min</th>
                <th className='px-2 py-2 font-semibold'>Q1</th>
                <th className='px-2 py-2 font-semibold'>Median</th>
                <th className='px-2 py-2 font-semibold'>Q3</th>
                <th className='px-2 py-2 font-semibold'>Max</th>
                {showMean ? <th className='px-2 py-2 font-semibold'>Mean</th> : null}
                <th className='px-2 py-2 font-semibold'>Outliers</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g, idx) => (
                <tr
                  key={`${g.label}-${idx}`}
                  className='border-[var(--aurora-line)] border-b last:border-b-0'
                >
                  <td className='px-3 py-1.5 font-medium text-[var(--aurora-text)]'>{g.label}</td>
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>{g.n}</td>
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                    {fmtVal(g.min)}
                    {unitSuffix}
                  </td>
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                    {fmtVal(g.q1)}
                    {unitSuffix}
                  </td>
                  <td className='px-2 py-1.5 font-mono font-semibold text-[var(--aurora-text)]'>
                    {fmtVal(g.median)}
                    {unitSuffix}
                  </td>
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                    {fmtVal(g.q3)}
                    {unitSuffix}
                  </td>
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                    {fmtVal(g.max)}
                    {unitSuffix}
                  </td>
                  {showMean ? (
                    <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                      {fmtVal(g.mean)}
                      {unitSuffix}
                    </td>
                  ) : null}
                  <td className='px-2 py-1.5 font-mono text-[var(--aurora-text2)]'>
                    {g.outliers.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </AtomCard>
  )
}
