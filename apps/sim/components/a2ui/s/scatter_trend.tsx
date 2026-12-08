'use client'

import { useId, useMemo, useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  seriesColor,
  text,
} from '../shared'
import { compact } from '../shared/chart'

interface Point {
  x: number
  y: number
  label?: string
}

interface ParsedSeries {
  label: string
  color: string
  mode: string
  points: Point[]
}

function parsePoints(raw: unknown): Point[] {
  const out: Point[] = []
  for (const item of list(raw)) {
    if (Array.isArray(item) && item.length >= 2) {
      const x = num(item[0], Number.NaN)
      const y = num(item[1], Number.NaN)
      if (Number.isFinite(x) && Number.isFinite(y)) out.push({ x, y })
    } else if (isRec(item)) {
      const x = num(item.x, Number.NaN)
      const y = num(item.y, Number.NaN)
      if (Number.isFinite(x) && Number.isFinite(y)) {
        out.push({ x, y, label: text(item.label ?? item.name) || undefined })
      }
    }
  }
  return out
}

export default function ScatterTrend({ props }: AtomProps<'scatter_trend'>) {
  const title = text(props.title)
  const labelX = text(props.x_label ?? props.label_x)
  const labelY = text(props.y_label ?? props.label_y)
  const uid = useId().replace(/:/g, '')
  const [hovered, setHovered] = useState<{ seriesIdx: number; pt: Point } | null>(null)

  const parsed = useMemo(() => {
    const rawSeries = list(props.series).filter(isRec)
    const maxPts = Math.min(2000, Math.max(50, Math.floor(optNum(props.max_points) ?? 2000)))
    const notes: string[] = []

    if (rawSeries.length > 0) {
      const seriesList: ParsedSeries[] = rawSeries
        .slice(0, 8)
        .map((s, idx) => {
          const xs = list(s.x)
          const ys = list(s.y)
          const labels = list(s.text)
          const pts: Point[] = []
          for (let i = 0; i < ys.length; i += 1) {
            const y = num(ys[i], Number.NaN)
            const xRaw = i < xs.length ? xs[i] : i
            const x =
              typeof xRaw === 'string' && /^\d{4}-\d{2}-\d{2}/.test(xRaw)
                ? Date.parse(xRaw)
                : num(xRaw, i)
            if (Number.isFinite(x) && Number.isFinite(y)) {
              pts.push({ x, y, label: text(labels[i]) || undefined })
            }
          }
          let thinned = pts
          if (pts.length > maxPts) {
            notes.push(
              `Series "${text(s.label, `Series ${idx + 1}`)}" thinned from ${pts.length} to ${maxPts} points.`
            )
            const step = (pts.length - 1) / (maxPts - 1)
            thinned = Array.from({ length: maxPts }, (_, k) => pts[Math.round(k * step)])
          }
          const defaultMode = thinned.length <= 20 ? 'lines+markers' : 'lines'
          return {
            label: text(s.label, `Series ${idx + 1}`),
            color: color(s.color, seriesColor(idx)),
            mode: text(s.mode, defaultMode),
            points: thinned,
          }
        })
        .filter((s) => s.points.length > 0)

      return { mode: 'series' as const, series: seriesList, points: [] as Point[], notes }
    }

    const pts = parsePoints(props.data_points ?? (props as Record<string, unknown>).data)
    return { mode: 'trend' as const, series: [] as ParsedSeries[], points: pts, notes }
  }, [props])

  const allPoints =
    parsed.mode === 'series' ? parsed.series.flatMap((s) => s.points) : parsed.points

  if (!allPoints.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No scatter data points provided.</EmptyNote>
      </AtomCard>
    )
  }

  const w = 540
  const h = 260
  const padL = 56
  const padR = 24
  const padT = 24
  const padB = 46
  const chartW = w - padL - padR
  const chartH = h - padT - padB

  const xs = allPoints.map((p) => p.x)
  const ys = allPoints.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const rngX = maxX - minX || 1
  const rngY = maxY - minY || 1

  const projX = (x: number) => padL + ((x - minX) / rngX) * chartW
  const projY = (y: number) => padT + (1 - (y - minY) / rngY) * chartH

  let trend: { x1: number; y1: number; x2: number; y2: number; slope: number } | null = null
  if (parsed.mode === 'trend' && parsed.points.length >= 2) {
    const n = parsed.points.length
    const sumX = xs.reduce((a, b) => a + b, 0)
    const sumY = ys.reduce((a, b) => a + b, 0)
    const sumXY = parsed.points.reduce((a, p) => a + p.x * p.y, 0)
    const sumXX = xs.reduce((a, x) => a + x * x, 0)
    const denom = n * sumXX - sumX * sumX
    const m = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0
    const c = (sumY - m * sumX) / n
    trend = {
      x1: projX(minX),
      y1: projY(m * minX + c),
      x2: projX(maxX),
      y2: projY(m * maxX + c),
      slope: m,
    }
  }

  const subtitle = hovered
    ? `${hovered.pt.label ? `${hovered.pt.label} · ` : ''}x: ${compact(hovered.pt.x)}, y: ${compact(hovered.pt.y)}`
    : trend
      ? `${allPoints.length} points · trend slope ${trend.slope >= 0 ? '+' : ''}${trend.slope.toFixed(2)}`
      : `${allPoints.length} points`

  return (
    <AtomCard title={title || undefined} subtitle={subtitle}>
      <div className='w-full overflow-x-auto'>
        <svg
          role='img'
          aria-label={title || 'Scatter trend chart'}
          viewBox={`0 0 ${w} ${h}`}
          className='block h-auto w-full min-w-[280px]'
        >
          <defs>
            <filter id={`${uid}-glow`} x='-30%' y='-30%' width='160%' height='160%'>
              <feGaussianBlur stdDeviation='2' result='blur' />
              <feMerge>
                <feMergeNode in='blur' />
                <feMergeNode in='SourceGraphic' />
              </feMerge>
            </filter>
          </defs>

          {[0, 1, 2, 3, 4].map((idx) => {
            const gy = padT + (idx / 4) * chartH
            const gv = maxY - (idx / 4) * rngY
            const gx = padL + (idx / 4) * chartW
            const xv = minX + (idx / 4) * rngX
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={gy}
                  x2={padL + chartW}
                  y2={gy}
                  stroke='var(--aurora-line)'
                  strokeDasharray='3 3'
                />
                <text
                  x={padL - 8}
                  y={gy + 3}
                  textAnchor='end'
                  className='fill-[var(--aurora-text3)] font-mono text-[9px]'
                >
                  {compact(gv)}
                </text>
                <line
                  x1={gx}
                  y1={padT}
                  x2={gx}
                  y2={padT + chartH}
                  stroke='var(--aurora-line)'
                  strokeOpacity='0.4'
                />
                <text
                  x={gx}
                  y={padT + chartH + 15}
                  textAnchor='middle'
                  className='fill-[var(--aurora-text3)] font-mono text-[9px]'
                >
                  {compact(xv)}
                </text>
              </g>
            )
          })}

          {labelX ? (
            <text
              x={padL + chartW / 2}
              y={h - 6}
              textAnchor='middle'
              className='fill-[var(--aurora-text2)] font-medium text-[10px]'
            >
              {labelX}
            </text>
          ) : null}

          {labelY ? (
            <text
              x={14}
              y={padT + chartH / 2}
              textAnchor='middle'
              transform={`rotate(-90, 14, ${padT + chartH / 2})`}
              className='fill-[var(--aurora-text2)] font-medium text-[10px]'
            >
              {labelY}
            </text>
          ) : null}

          {trend ? (
            <line
              x1={trend.x1}
              y1={trend.y1}
              x2={trend.x2}
              y2={trend.y2}
              stroke='var(--aurora-c2, var(--aurora-accent))'
              strokeWidth={2.2}
              strokeDasharray='5 4'
              filter={`url(#${uid}-glow)`}
            />
          ) : null}

          {parsed.mode === 'trend'
            ? parsed.points.map((pt, i) => (
                <circle
                  key={i}
                  cx={projX(pt.x)}
                  cy={projY(pt.y)}
                  r={hovered?.pt === pt ? 6 : 4.5}
                  fill='var(--aurora-c1, #10b981)'
                  stroke='var(--aurora-panel)'
                  strokeWidth={1.5}
                  className='cursor-pointer transition-all'
                  onMouseEnter={() => setHovered({ seriesIdx: 0, pt })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <title>{`(${compact(pt.x)}, ${compact(pt.y)})`}</title>
                </circle>
              ))
            : parsed.series.map((s, si) => {
                const showLines = s.mode.includes('lines')
                const showMarkers = s.mode.includes('markers') || !showLines
                const pathD = s.points
                  .map(
                    (p, idx) =>
                      `${idx === 0 ? 'M' : 'L'}${projX(p.x).toFixed(1)},${projY(p.y).toFixed(1)}`
                  )
                  .join(' ')
                return (
                  <g key={si}>
                    {showLines && s.points.length > 1 ? (
                      <path
                        d={pathD}
                        fill='none'
                        stroke={s.color}
                        strokeWidth={2}
                        strokeOpacity={0.85}
                      />
                    ) : null}
                    {showMarkers
                      ? s.points.map((pt, pi) => (
                          <circle
                            key={pi}
                            cx={projX(pt.x)}
                            cy={projY(pt.y)}
                            r={hovered?.pt === pt ? 5.5 : 3.8}
                            fill={s.color}
                            stroke='var(--aurora-panel)'
                            strokeWidth={1.2}
                            className='cursor-pointer'
                            onMouseEnter={() => setHovered({ seriesIdx: si, pt })}
                            onMouseLeave={() => setHovered(null)}
                          >
                            <title>{`${s.label}: (${compact(pt.x)}, ${compact(pt.y)})`}</title>
                          </circle>
                        ))
                      : null}
                  </g>
                )
              })}
        </svg>
      </div>

      {parsed.mode === 'series' && parsed.series.length > 1 ? (
        <div className='mt-2 flex flex-wrap gap-3 text-[12px] text-[var(--aurora-text2)]'>
          {parsed.series.map((s, idx) => (
            <span key={idx} className='inline-flex items-center gap-1.5'>
              <span aria-hidden className='size-2.5 rounded-full' style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      ) : null}

      {parsed.notes.length > 0 ? (
        <p className='mt-2 text-[11px] text-[var(--aurora-text3)]'>{parsed.notes.join(' ')}</p>
      ) : null}
    </AtomCard>
  )
}
