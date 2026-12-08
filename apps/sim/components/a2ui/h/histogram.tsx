'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  optNum,
  type Rec,
  seriesColor,
  text,
} from '../shared'
import {
  HG_MAX_BINS,
  HG_RATIO_CAP,
  hgBin,
  hgDecimals,
  hgFinite,
  hgFixed,
  hgFormatNum,
  hgNice,
  hgRidge,
  hgTarget,
  hgTicks,
  hgUsable,
  hgYFormat,
} from './_hl1-histogram-math'

const FUNCS: Record<string, string> = {
  count: 'Count',
  sum: 'Sum of weights',
  avg: 'Average weight',
  min: 'Smallest weight',
  max: 'Largest weight',
}

const NORMS: Record<string, string> = {
  percent: 'Percent',
  probability: 'Probability',
  density: 'Density',
  'probability density': 'Probability density',
}

function computeAxisTicks(edges: Array<[number, number]>, labels: string[]) {
  const ev = [...edges.map((e) => e[0]), edges[edges.length - 1][1]]
  const X0 = edges[0][0]
  const X1 = edges[edges.length - 1][1]
  const span = X1 - X0
  const maxLen = Math.max(1, ...labels.map((s) => s.length))
  const want = Math.max(2, Math.min(8, Math.floor(48 / maxLen)))
  const stride = Math.max(1, Math.ceil(ev.length / want))
  const out: Array<{ pct: number; label: string }> = []
  for (let i = 0; i < ev.length; i += 1) {
    if (i % stride === 0 && (span > 0 || i === 0)) {
      out.push({ pct: span > 0 ? ((ev[i] - X0) / span) * 100 : 50, label: labels[i] })
    }
  }
  return out
}

export default function Histogram({ props }: AtomProps<'histogram'>) {
  const [hoveredBin, setHoveredBin] = useState<number | null>(null)
  const [hoveredRidge, setHoveredRidge] = useState<number | null>(null)

  const title = text(props.title).slice(0, 80)
  const unit = text(props.unit).trim().slice(0, 12)
  const unitSuffix = unit ? ` ${unit}` : ''
  const xLabel = text(props.x_label).trim().slice(0, 40)
  const axisCaption = xLabel ? (unit ? `${xLabel} (${unit})` : xLabel) : unit
  const layout = text(props.layout, 'bars').toLowerCase()
  const version = optNum(props.version)
  const versionNote =
    version !== undefined && Number.isInteger(version) && version > 1
      ? `Written for histogram version ${version}; drawn as version 1.`
      : ''

  if (layout === 'ridge') {
    const rawSeries = Array.isArray(props.series) ? props.series : []
    const used: Array<{ label: string; values: number[] }> = []
    let skipped = 0
    let leftOut = 0

    rawSeries.slice(0, 8).forEach((entry, idx) => {
      if (!isRec(entry)) {
        leftOut += 1
        return
      }
      const rawVals = Array.isArray((entry as Rec).values)
        ? ((entry as Rec).values as unknown[]).slice(0, 2000)
        : []
      const vals = hgUsable(rawVals)
      skipped += rawVals.length - vals.length
      if (vals.length < 5) {
        leftOut += 1
        return
      }
      used.push({
        label:
          text((entry as Rec).label)
            .trim()
            .slice(0, 30) || `Series ${idx + 1}`,
        values: vals,
      })
    })

    const notes: string[] = []
    if (skipped > 0)
      notes.push(
        `${skipped} ${skipped === 1 ? 'entry was' : 'entries were'} not usable and skipped.`
      )
    if (leftOut > 0)
      notes.push(
        `${leftOut} series had fewer than 5 usable numbers and ${leftOut === 1 ? 'was' : 'were'} left out.`
      )
    if (rawSeries.length > 8)
      notes.push(`${rawSeries.length - 8} series beyond the first 8 were not drawn.`)
    if (versionNote) notes.push(versionNote)

    if (!used.length) {
      return (
        <AtomCard title={title || undefined}>
          <EmptyNote>A ridge histogram needs at least one series with 5 usable numbers.</EmptyNote>
        </AtomCard>
      )
    }

    const { edges, counts } = hgRidge(
      used.map((u) => u.values),
      hgTarget(optNum(props.bins))
    )
    const m = edges.length
    const X0 = edges[0][0]
    const X1 = edges[m - 1][1]
    const span = X1 - X0
    const shares = used.map((u, idx) => counts[idx].map((c) => c / u.values.length))
    const top = Math.max(1e-9, ...shares.flat())
    const ev = [...edges.map((e) => e[0]), X1]
    const dec = hgDecimals(ev)
    const edgeLabels = ev.map((v) => hgFormatNum(v, dec))
    const xTicks = computeAxisTicks(edges, edgeLabels)

    return (
      <AtomCard
        title={title || undefined}
        subtitle='Share of each series per bin'
        bodyClassName='flex flex-col gap-3'
      >
        <div
          role='img'
          aria-label={`Ridgeline histogram of ${used.length} series across ${m} shared bins from ${edgeLabels[0]} to ${edgeLabels[edgeLabels.length - 1]}${unitSuffix}`}
          className='flex flex-col pt-5'
        >
          {used.map((series, sIdx) => {
            const sh = shares[sIdx]
            const peakIdx = counts[sIdx].indexOf(Math.max(...counts[sIdx]))
            const stroke = seriesColor(sIdx)
            let d = 'M0,1000'
            for (let i = 0; i < m; i += 1) {
              const x = span > 0 ? ((edges[i][0] - X0) / span) * 1000 : 0
              const y = 1000 - (sh[i] / top) * 1000
              d += `H${x.toFixed(2)}V${y.toFixed(2)}`
            }
            d += 'H1000L1000,1000Z'
            const isActive = hoveredRidge === sIdx

            return (
              <div
                key={sIdx}
                onMouseEnter={() => setHoveredRidge(sIdx)}
                onMouseLeave={() => setHoveredRidge(null)}
                className='flex h-11 items-end'
              >
                <div className='w-24 shrink-0 truncate pr-2.5 pb-1 text-right font-medium text-[11px] text-[var(--aurora-text2)] sm:w-32'>
                  {series.label}
                </div>
                <div className='relative h-full min-w-0 flex-1 border-[var(--aurora-line2)] border-b'>
                  <svg
                    viewBox='0 0 1000 1000'
                    preserveAspectRatio='none'
                    aria-hidden='true'
                    className='absolute bottom-0 left-0 block h-[68px] w-full overflow-visible'
                  >
                    <title>
                      {`${series.label}: ${series.values.length} values (peak ${edgeLabels[peakIdx]}–${edgeLabels[peakIdx + 1]}${unitSuffix})`}
                    </title>
                    <path d={d} fill='var(--aurora-panel)' />
                    <path
                      d={d}
                      fill={stroke}
                      fillOpacity={isActive ? 0.55 : 0.32}
                      stroke={stroke}
                      strokeWidth={isActive ? 2.2 : 1.5}
                      vectorEffect='non-scaling-stroke'
                      strokeLinejoin='round'
                    />
                  </svg>
                </div>
              </div>
            )
          })}

          <div className='relative ml-24 h-6 sm:ml-32'>
            {xTicks.map((tick, idx) => (
              <div key={idx} className='absolute top-0' style={{ left: `${tick.pct}%` }}>
                <div className='h-1.5 w-px bg-[var(--aurora-line2)]' />
                <div className='-translate-x-1/2 whitespace-nowrap pt-0.5 text-[11px] text-[var(--aurora-text3)]'>
                  {tick.label}
                </div>
              </div>
            ))}
          </div>
          {axisCaption ? (
            <div className='mt-1 ml-24 text-center text-[11px] text-[var(--aurora-text3)] sm:ml-32'>
              {axisCaption}
            </div>
          ) : null}
        </div>

        <div className='min-h-[16px] text-[12px] text-[var(--aurora-text2)]'>
          {hoveredRidge !== null && used[hoveredRidge] ? (
            <span>
              <strong className='font-semibold text-[var(--aurora-text)]'>
                {used[hoveredRidge].label}
              </strong>
              : {used[hoveredRidge].values.length} values
            </span>
          ) : null}
        </div>

        {notes.length > 0 ? (
          <div className='flex flex-col gap-0.5 text-[11px] text-[var(--aurora-text3)]'>
            {notes.map((n, idx) => (
              <p key={idx}>{n}</p>
            ))}
          </div>
        ) : null}
      </AtomCard>
    )
  }

  // Bars mode (standard + options)
  const raw = Array.isArray(props.values) ? props.values.slice(0, 2000) : []
  const wraw = Array.isArray(props.weights) ? props.weights : null
  const weighted = wraw !== null

  const funcRaw = text(props.func).trim().toLowerCase()
  let func = funcRaw && funcRaw in FUNCS ? funcRaw : 'count'
  const normRaw = text(props.norm).trim().toLowerCase()
  let norm = normRaw && normRaw in NORMS ? normRaw : ''
  let cum = bool(props.cumulative, false)

  const ignored: string[] = []
  if (normRaw && !(normRaw in NORMS) && normRaw !== 'count') ignored.push('norm')
  if (funcRaw && !(funcRaw in FUNCS)) ignored.push('func')

  const pairs: Array<[number, number]> = []
  let skipped = 0
  for (let i = 0; i < raw.length; i += 1) {
    const v = raw[i]
    const w = weighted ? (i < wraw.length ? wraw[i] : undefined) : 1
    if (hgFinite(v) && hgFinite(w)) pairs.push([v, w])
    else skipped += 1
  }

  const notes: string[] = []
  if (skipped > 0)
    notes.push(
      `${skipped} ${skipped === 1 ? 'entry was' : 'entries were'} not a usable number and skipped.`
    )
  if (versionNote) notes.push(versionNote)

  const vals = pairs.map((p) => p[0])
  if (vals.length < 5) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A histogram needs at least 5 numbers; this list has {vals.length}.</EmptyNote>
      </AtomCard>
    )
  }

  if (func !== 'count' && !weighted) {
    notes.push(`func "${func}" needs weights; counting values instead.`)
    func = 'count'
  }

  const rawSize = optNum(props.bin_size)
  const rawStart = optNum(props.bin_start)
  const rawEnd = optNum(props.bin_end)

  let size = rawSize !== undefined && rawSize > 0 && Math.abs(rawSize) <= 1e12 ? rawSize : undefined
  let start = rawStart !== undefined && Math.abs(rawStart) <= 1e12 ? rawStart : undefined
  let end = rawEnd !== undefined && Math.abs(rawEnd) <= 1e12 ? rawEnd : undefined

  if (props.bin_size !== undefined && props.bin_size !== null && size === undefined)
    ignored.push('bin_size')
  if (props.bin_start !== undefined && props.bin_start !== null && start === undefined)
    ignored.push('bin_start')
  if (props.bin_end !== undefined && props.bin_end !== null && end === undefined)
    ignored.push('bin_end')
  if (start !== undefined && end !== undefined && end <= start) {
    end = undefined
    ignored.push('bin_end')
  }

  let edges: Array<[number, number]>
  let indices: number[]

  if (size === undefined && start === undefined && end === undefined) {
    const binned = hgBin(vals, hgTarget(optNum(props.bins)))
    edges = binned.edges
    indices = vals.map((x) => {
      const idx = edges.findIndex((e) => x >= e[0] && x < e[1])
      return idx >= 0 ? idx : edges.length - 1
    })
  } else {
    const lo = Math.min(...vals)
    const hi = Math.max(...vals)
    if (size === undefined) {
      const span0 = (end ?? hi) - (start ?? lo)
      size = span0 > 0 ? span0 / Math.max(1, Math.ceil(Math.log2(vals.length)) + 1) : 1
      if (!(size > 0)) size = 1
    }
    if (start === undefined) {
      const qs = lo / size
      start =
        end === undefined || lo < end
          ? Math.abs(qs) <= 1e15
            ? Math.floor(qs) * size
            : lo
          : end - size
    }
    let many = false
    if (end === undefined) {
      const nbin = Math.floor(Math.min((hi - start) / size, HG_RATIO_CAP)) + 1
      end = start + nbin * size
      many = nbin > HG_MAX_BINS
    }
    if (many || (end - start) / size > HG_MAX_BINS) {
      notes.push(
        `The bin size gives more than ${HG_MAX_BINS} bins; the first ${HG_MAX_BINS} are drawn.`
      )
    }
    const fixed = hgFixed(vals, start, size, end)
    edges = fixed.edges
    indices = fixed.indices
  }

  const m = edges.length
  const insideCount = indices.filter((k) => k >= 0).length
  if (insideCount < vals.length) {
    const outCount = vals.length - insideCount
    notes.push(
      `${outCount} ${outCount === 1 ? 'value is' : 'values are'} outside the bins and not counted.`
    )
  }
  if (insideCount === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No value falls inside the configured bins.</EmptyNote>
      </AtomCard>
    )
  }

  const ws: number[][] = Array.from({ length: m }, () => [])
  for (let i = 0; i < pairs.length; i += 1) {
    const k = indices[i]
    if (k >= 0) ws[k].push(pairs[i][1])
  }

  let yVals: Array<number | null> = ws.map((arr) => {
    if (!arr.length) return func === 'count' || func === 'sum' ? 0 : null
    if (func === 'count') return arr.length
    if (func === 'min') return Math.min(...arr)
    if (func === 'max') return Math.max(...arr)
    const sum = arr.reduce((acc, w) => acc + w, 0)
    return func === 'avg' ? sum / arr.length : sum
  })

  if (func !== 'count' && func !== 'sum') {
    if (norm || cum)
      notes.push(
        `norm and cumulative apply to count and sum only; showing ${FUNCS[func].toLowerCase()}.`
      )
    norm = ''
    cum = false
  }

  if (norm) {
    const tot = yVals.reduce<number>((acc, v) => acc + (v ?? 0), 0)
    if (tot === 0) {
      notes.push('The bins add up to 0, so norm was not applied.')
      norm = ''
    } else {
      yVals = yVals.map((v, k) => {
        if (v === null) return null
        const width = Math.max(1e-12, edges[k][1] - edges[k][0])
        if (norm === 'percent') return (v * 100) / tot
        if (norm === 'probability') return v / tot
        if (norm === 'density') return v / width
        return v / (tot * width)
      })
    }
  }

  if (cum) {
    let run = 0
    yVals = yVals.map((v) => {
      run += v ?? 0
      return run
    })
  }

  if (ignored.length) notes.push(`Not understood and ignored: ${ignored.join(', ')}.`)

  const numericY = yVals.filter((v): v is number => v !== null)
  const yMinRaw = Math.min(0, ...numericY)
  const yMaxRaw = Math.max(0, ...numericY)
  let yLo = 0
  let yHi = yMaxRaw
  let yTicks: number[]

  if (yMinRaw === 0 && !norm && func === 'count' && yMaxRaw <= 4) {
    yHi = Math.max(1, yMaxRaw)
    yTicks = Array.from({ length: Math.round(yHi) + 1 }, (_, i) => i)
  } else {
    ;[yLo, yHi] = hgNice(yMinRaw, yMaxRaw === yMinRaw ? yMinRaw + 1 : yMaxRaw, 4)
    yTicks = hgTicks(yLo, yHi, 4)
  }
  const ySpan = yHi - yLo || 1
  const zeroY = ((yHi - 0) / ySpan) * 1000

  const X0 = edges[0][0]
  const X1 = edges[m - 1][1]
  const xSpan = X1 - X0
  const ev = [...edges.map((e) => e[0]), X1]
  const dec = hgDecimals(ev)
  const edgeLabels = ev.map((v) => hgFormatNum(v, dec))
  const xTicks = computeAxisTicks(edges, edgeLabels)

  const ySubtitle = `${cum ? 'Cumulative ' : ''}${norm ? NORMS[norm] : FUNCS[func]} per bin`

  return (
    <AtomCard title={title || undefined} subtitle={ySubtitle} bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-col'>
        <div
          role='img'
          aria-label={`Histogram of ${insideCount} values in ${m} bins from ${edgeLabels[0]} to ${edgeLabels[edgeLabels.length - 1]}${unitSuffix}`}
          className='relative mr-4 mb-7 ml-11 h-[220px]'
        >
          {yTicks.map((t, idx) => {
            const bottomPct = ((t - yLo) / ySpan) * 100
            return (
              <div key={idx}>
                <div
                  className={`absolute inset-x-0 border-t ${t === 0 ? 'border-[var(--aurora-line2)]' : 'border-[var(--aurora-line)]'}`}
                  style={{ bottom: `${bottomPct}%` }}
                />
                <div
                  className='absolute right-full mr-2 translate-y-1/2 whitespace-nowrap font-mono text-[11px] text-[var(--aurora-text3)] leading-none'
                  style={{ bottom: `${bottomPct}%` }}
                >
                  {hgYFormat(t)}
                  {norm === 'percent' ? '%' : ''}
                </div>
              </div>
            )
          })}

          <svg
            viewBox='0 0 1000 1000'
            preserveAspectRatio='none'
            className='absolute inset-0 block size-full overflow-visible'
          >
            {edges.map((edge, i) => {
              const v = yVals[i]
              if (v === null) return null
              const x = xSpan > 0 ? ((edge[0] - X0) / xSpan) * 1000 : 0
              const w = xSpan > 0 ? ((edge[1] - edge[0]) / xSpan) * 1000 : 1000
              const yVal = ((yHi - v) / ySpan) * 1000
              const yTop = Math.min(yVal, zeroY)
              const h = Math.abs(zeroY - yVal)
              const isHover = hoveredBin === i

              return (
                <rect
                  key={i}
                  x={x}
                  y={yTop}
                  width={Math.max(1, w)}
                  height={Math.max(0, h)}
                  fill='var(--aurora-c1)'
                  fillOpacity={isHover ? 1 : 0.82}
                  stroke='var(--aurora-panel)'
                  strokeWidth={1.2}
                  vectorEffect='non-scaling-stroke'
                  onMouseEnter={() => setHoveredBin(i)}
                  onMouseLeave={() => setHoveredBin(null)}
                  className='cursor-pointer transition-opacity'
                >
                  <title>
                    {`${edgeLabels[i]} to ${edgeLabels[i + 1]}${unitSuffix}: ${hgYFormat(v)}${norm === 'percent' ? '%' : ''}`}
                  </title>
                </rect>
              )
            })}
          </svg>

          {xTicks.map((tick, idx) => (
            <div key={idx} className='absolute top-full' style={{ left: `${tick.pct}%` }}>
              <div className='h-1.5 w-px bg-[var(--aurora-line2)]' />
              <div className='-translate-x-1/2 whitespace-nowrap pt-1 font-mono text-[11px] text-[var(--aurora-text3)] leading-none'>
                {tick.label}
              </div>
            </div>
          ))}
        </div>

        {axisCaption ? (
          <div className='mr-4 ml-11 text-center font-medium text-[11px] text-[var(--aurora-text3)]'>
            {axisCaption}
          </div>
        ) : null}
      </div>

      <div className='min-h-[16px] text-[12px] text-[var(--aurora-text2)]'>
        {hoveredBin !== null && edges[hoveredBin] ? (
          <span>
            <strong className='font-mono font-semibold text-[var(--aurora-text)]'>
              {edgeLabels[hoveredBin]} – {edgeLabels[hoveredBin + 1]}
              {unitSuffix}
            </strong>
            :{' '}
            {yVals[hoveredBin] === null
              ? 'no data'
              : `${hgYFormat(yVals[hoveredBin] as number)}${norm === 'percent' ? '%' : ''}`}
          </span>
        ) : (
          <span className='text-[var(--aurora-text3)]'>Hover a bar to inspect bin values</span>
        )}
      </div>

      {notes.length > 0 ? (
        <div className='flex flex-col gap-0.5 text-[11px] text-[var(--aurora-text3)]'>
          {notes.map((n, idx) => (
            <p key={idx}>{n}</p>
          ))}
        </div>
      ) : null}
    </AtomCard>
  )
}
