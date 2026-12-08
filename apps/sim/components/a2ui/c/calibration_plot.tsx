'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  optNum,
  seriesColor,
  text,
} from '../shared'

interface CalibrationPoint {
  predicted: number
  observed: number
  n?: number
  ciLow?: number
  ciHigh?: number
}

interface CalibrationSeries {
  label: string
  color: string
  points: CalibrationPoint[]
}

export default function CalibrationPlot({ props }: AtomProps<'calibration_plot'>) {
  const title = text(props.title)
  const xLabel = text(props.x_label, 'Predicted probability')
  const yLabel = text(props.y_label, 'Observed accuracy')

  const series: CalibrationSeries[] = list(props.series)
    .filter(isRec)
    .map((entry, idx) => {
      const pts: CalibrationPoint[] = []
      for (const pt of list(entry.points).filter(isRec)) {
        const predicted = optNum(pt.predicted ?? pt.x)
        const observed = optNum(pt.observed ?? pt.y)
        if (predicted === undefined || observed === undefined) continue
        pts.push({
          predicted: clamp(predicted, 0, 1),
          observed: clamp(observed, 0, 1),
          n: optNum(pt.n ?? pt.count),
          ciLow: optNum(pt.ci_low ?? pt.ciLow),
          ciHigh: optNum(pt.ci_high ?? pt.ciHigh),
        })
      }
      pts.sort((a, b) => a.predicted - b.predicted)

      return {
        label: text(entry.label ?? entry.name, `Series ${idx + 1}`),
        color: color(entry.color, seriesColor(idx)),
        points: pts,
      }
    })
    .filter((s) => s.points.length > 0)

  const [hidden, setHidden] = useState<Record<number, boolean>>({})
  const [hovered, setHovered] = useState<{ seriesIdx: number; ptIdx: number } | null>(null)

  if (series.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No calibration data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const W = 520
  const H = 300
  const padL = 54
  const padR = 20
  const padT = 18
  const padB = 44
  const chartW = W - padL - padR
  const chartH = H - padT - padB

  const px = (v: number) => padL + clamp(v, 0, 1) * chartW
  const py = (v: number) => padT + (1 - clamp(v, 0, 1)) * chartH

  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const activePoint =
    hovered && series[hovered.seriesIdx]?.points[hovered.ptIdx]
      ? { s: series[hovered.seriesIdx], pt: series[hovered.seriesIdx].points[hovered.ptIdx] }
      : null

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activePoint
          ? `${activePoint.s.label}: predicted ${(activePoint.pt.predicted * 100).toFixed(1)}%, observed ${(activePoint.pt.observed * 100).toFixed(1)}%${
              activePoint.pt.n !== undefined ? ` (n=${activePoint.pt.n})` : ''
            }${
              activePoint.pt.ciLow !== undefined && activePoint.pt.ciHigh !== undefined
                ? ` · CI [${(activePoint.pt.ciLow * 100).toFixed(0)}–${(activePoint.pt.ciHigh * 100).toFixed(0)}%]`
                : ''
            }`
          : 'Dashed diagonal indicates perfect calibration'
      }
      footer={
        <div className='flex flex-wrap items-center gap-2'>
          {series.map((s, i) => {
            const isHidden = Boolean(hidden[i])
            return (
              <button
                key={i}
                type='button'
                aria-pressed={!isHidden}
                onClick={() => setHidden((prev) => ({ ...prev, [i]: !prev[i] }))}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aurora-line)] px-2.5 py-1 text-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                  isHidden ? 'opacity-40' : 'bg-[var(--aurora-glass2)]'
                }`}
              >
                <span className='size-2.5 rounded-full' style={{ background: s.color }} />
                <span className='text-[var(--aurora-text2)]'>{s.label}</span>
              </button>
            )
          })}
        </div>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role='img'
        aria-label={
          title ? `${title}: ${xLabel} vs ${yLabel}` : `Calibration plot: ${xLabel} vs ${yLabel}`
        }
        className='h-auto w-full max-w-full overflow-visible'
      >
        {ticks.map((frac) => {
          const gx = px(frac)
          const gy = py(frac)
          return (
            <g key={frac}>
              <line
                x1={padL}
                y1={gy}
                x2={padL + chartW}
                y2={gy}
                stroke='var(--aurora-line)'
                strokeDasharray='2 3'
              />
              <text
                x={padL - 8}
                y={gy + 3}
                textAnchor='end'
                fontSize={10}
                fill='var(--aurora-text3)'
                fontFamily='ui-monospace, monospace'
              >
                {frac.toFixed(2)}
              </text>
              <line
                x1={gx}
                y1={padT}
                x2={gx}
                y2={padT + chartH}
                stroke='var(--aurora-line)'
                strokeDasharray='2 3'
              />
              <text
                x={gx}
                y={padT + chartH + 16}
                textAnchor='middle'
                fontSize={10}
                fill='var(--aurora-text3)'
                fontFamily='ui-monospace, monospace'
              >
                {frac.toFixed(2)}
              </text>
            </g>
          )
        })}

        <line
          x1={px(0)}
          y1={py(0)}
          x2={px(1)}
          y2={py(1)}
          stroke='var(--aurora-text3)'
          strokeWidth={1.5}
          strokeDasharray='5 4'
          opacity={0.7}
        />

        {series.map((s, sIdx) => {
          if (hidden[sIdx]) return null
          const linePath =
            s.points.length > 1
              ? s.points
                  .map(
                    (pt, i) =>
                      `${i === 0 ? 'M' : 'L'}${px(pt.predicted).toFixed(1)},${py(pt.observed).toFixed(1)}`
                  )
                  .join(' ')
              : ''
          return (
            <g key={sIdx}>
              {linePath ? (
                <path d={linePath} fill='none' stroke={s.color} strokeWidth={1.5} opacity={0.45} />
              ) : null}
              {s.points.map((pt, pIdx) => {
                const cx = px(pt.predicted)
                const cy = py(pt.observed)
                const r = pt.n && pt.n > 0 ? clamp(3.5 + Math.sqrt(pt.n) * 0.4, 3.5, 9) : 4.5
                const isActive = hovered?.seriesIdx === sIdx && hovered?.ptIdx === pIdx
                return (
                  <g
                    key={pIdx}
                    onMouseEnter={() => setHovered({ seriesIdx: sIdx, ptIdx: pIdx })}
                    onMouseLeave={() => setHovered(null)}
                    className='cursor-pointer'
                  >
                    {pt.ciLow !== undefined && pt.ciHigh !== undefined ? (
                      <line
                        x1={cx}
                        y1={py(pt.ciLow)}
                        x2={cx}
                        y2={py(pt.ciHigh)}
                        stroke={s.color}
                        strokeWidth={1.6}
                        opacity={0.6}
                      />
                    ) : null}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isActive ? r + 2 : r}
                      fill={s.color}
                      fillOpacity={0.85}
                      stroke='var(--aurora-card)'
                      strokeWidth={1.5}
                    >
                      <title>{`${s.label}: predicted ${pt.predicted.toFixed(2)}, observed ${pt.observed.toFixed(2)}${pt.n ? ` (n=${pt.n})` : ''}`}</title>
                    </circle>
                  </g>
                )
              })}
            </g>
          )
        })}

        <text
          x={padL + chartW / 2}
          y={H - 6}
          textAnchor='middle'
          fontSize={11}
          fill='var(--aurora-text2)'
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={padT + chartH / 2}
          textAnchor='middle'
          fontSize={11}
          fill='var(--aurora-text2)'
          transform={`rotate(-90 14 ${padT + chartH / 2})`}
        >
          {yLabel}
        </text>
      </svg>
    </AtomCard>
  )
}
