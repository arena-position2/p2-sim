'use client'

import { useMemo, useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  text,
} from '../shared'
import { niceTicks } from '../shared/chart'

const W = 600
const H = 360
const PAD_L = 48
const PAD_R = 16
const PAD_T = 16
const PAD_B = 34
const PW = W - PAD_L - PAD_R
const PH = H - PAD_T - PAD_B

type Pt = [number, number]

function rampColor(index: number, total: number): string {
  const t = total <= 1 ? 0.6 : (index + 0.5) / total
  const hue = 225 - t * 25
  const sat = 65 + t * 20
  const light = 88 - t * 52
  return `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${light.toFixed(0)}%)`
}

function interp(v0: number, v1: number, t: number): number {
  const denom = v1 - v0
  if (Math.abs(denom) < 1e-12) return 0.5
  return clamp((t - v0) / denom, 0, 1)
}

/**
 * Computes filled >= threshold polygons and isoline segments for a single grid cell using marching squares.
 * Corners: tl (x0,y0), tr (x1,y0), br (x1,y1), bl (x0,y1).
 */
function cellContour(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
  t: number
): { polys: Pt[][]; lines: [Pt, Pt][] } {
  const code = (tl >= t ? 8 : 0) | (tr >= t ? 4 : 0) | (br >= t ? 2 : 0) | (bl >= t ? 1 : 0)
  if (code === 0) return { polys: [], lines: [] }
  const TL: Pt = [x0, y0]
  const TR: Pt = [x1, y0]
  const BR: Pt = [x1, y1]
  const BL: Pt = [x0, y1]
  if (code === 15) return { polys: [[TL, TR, BR, BL]], lines: [] }

  const T: Pt = [x0 + interp(tl, tr, t) * (x1 - x0), y0]
  const R: Pt = [x1, y0 + interp(tr, br, t) * (y1 - y0)]
  const B: Pt = [x0 + interp(bl, br, t) * (x1 - x0), y1]
  const L: Pt = [x0, y0 + interp(tl, bl, t) * (y1 - y0)]

  switch (code) {
    case 1:
      return { polys: [[L, B, BL]], lines: [[L, B]] }
    case 2:
      return { polys: [[B, R, BR]], lines: [[B, R]] }
    case 3:
      return { polys: [[L, R, BR, BL]], lines: [[L, R]] }
    case 4:
      return { polys: [[T, TR, R]], lines: [[T, R]] }
    case 5: {
      const avg = (tl + tr + br + bl) * 0.25
      return avg >= t
        ? {
            polys: [[T, TR, R, B, BL, L]],
            lines: [
              [L, T],
              [B, R],
            ],
          }
        : {
            polys: [
              [T, TR, R],
              [L, B, BL],
            ],
            lines: [
              [T, R],
              [L, B],
            ],
          }
    }
    case 6:
      return { polys: [[T, TR, BR, B]], lines: [[T, B]] }
    case 7:
      return { polys: [[L, T, TR, BR, BL]], lines: [[L, T]] }
    case 8:
      return { polys: [[TL, T, L]], lines: [[T, L]] }
    case 9:
      return { polys: [[TL, T, B, BL]], lines: [[T, B]] }
    case 10: {
      const avg = (tl + tr + br + bl) * 0.25
      return avg >= t
        ? {
            polys: [[TL, T, R, BR, B, L]],
            lines: [
              [T, R],
              [L, B],
            ],
          }
        : {
            polys: [
              [TL, T, L],
              [B, R, BR],
            ],
            lines: [
              [T, L],
              [B, R],
            ],
          }
    }
    case 11:
      return { polys: [[TL, T, R, BR, BL]], lines: [[T, R]] }
    case 12:
      return { polys: [[TL, TR, R, L]], lines: [[L, R]] }
    case 13:
      return { polys: [[TL, TR, R, B, BL]], lines: [[B, R]] }
    case 14:
      return { polys: [[TL, TR, BR, B, L]], lines: [[L, B]] }
    default:
      return { polys: [], lines: [] }
  }
}

function fmtNum(v: number): string {
  if (Math.abs(v) >= 1000) return v.toFixed(0)
  if (Math.abs(v) >= 10) return Number(v.toFixed(1)).toString()
  return Number(v.toFixed(2)).toString()
}

type ContourBand = {
  threshold: number
  fill: string
  fillPath: string
  linePath: string
  label: string
}

export default function ContourPlot({ props }: AtomProps<'contour_plot'>) {
  const title = text(props.title)
  const unit = text(props.unit).slice(0, 12)
  const unitSuffix = unit ? ` ${unit}` : ''
  const [activeBand, setActiveBand] = useState<number | null>(null)

  const computed = useMemo(() => {
    const rawGrid = isRec(props.grid) ? props.grid : null
    const rawPoints = Array.isArray(props.points) ? props.points : []
    const reqThresholds = optNum(props.thresholds)
    const bandwidth = clamp(num(props.bandwidth, 20), 5, 60)

    let gw = 0
    let gh = 0
    let values: number[] = []
    let x0 = 0
    let x1 = 1
    let y0 = 0
    let y1 = 1
    let flipY = false
    let mode: 'grid' | 'points' = 'grid'
    let dots: Pt[] = []
    let note = ''

    if (rawGrid) {
      const w = Math.floor(num(rawGrid.width, 0))
      const h = Math.floor(num(rawGrid.height, 0))
      const vals = list(rawGrid.values)
      if (w >= 2 && w <= 100 && h >= 2 && h <= 100 && vals.length === w * h) {
        gw = w
        gh = h
        values = vals.map((v) => {
          const n = optNum(v)
          return n !== undefined && Math.abs(n) <= 1e12 ? n : Number.NaN
        })
        x0 = 0
        x1 = w
        y0 = 0
        y1 = h
        flipY = false
        mode = 'grid'
        if (rawPoints.length) note = 'Both a grid and points were given; showing the grid.'
      }
    }

    if (!values.length && rawPoints.length) {
      const xy: Pt[] = []
      for (const item of rawPoints.slice(0, 2000)) {
        if (!isRec(item)) continue
        const px = optNum(item.x)
        const py = optNum(item.y)
        if (px !== undefined && py !== undefined) xy.push([px, py])
      }
      if (xy.length >= 3) {
        mode = 'points'
        flipY = true
        const xs = xy.map((p) => p[0])
        const ys = xy.map((p) => p[1])
        const minX = Math.min(...xs)
        const maxX = Math.max(...xs)
        const minY = Math.min(...ys)
        const maxY = Math.max(...ys)
        const padX = minX === maxX ? 1 : (maxX - minX) * 0.08
        const padY = minY === maxY ? 1 : (maxY - minY) * 0.08
        x0 = minX - padX
        x1 = maxX + padX
        y0 = minY - padY
        y1 = maxY + padY

        gw = 48
        gh = 32
        const sigmaX = (bandwidth / PW) * gw
        const sigmaY = (bandwidth / PH) * gh
        const inv2sx2 = 1 / (2 * Math.max(0.5, sigmaX * sigmaX))
        const inv2sy2 = 1 / (2 * Math.max(0.5, sigmaY * sigmaY))

        const gpts = xy.map(([px, py]) => [
          ((px - x0) / (x1 - x0)) * (gw - 1),
          ((y1 - py) / (y1 - y0)) * (gh - 1),
        ])
        dots = xy.map(([px, py]) => [
          PAD_L + ((px - x0) / (x1 - x0)) * PW,
          PAD_T + ((y1 - py) / (y1 - y0)) * PH,
        ])

        values = new Array<number>(gw * gh).fill(0)
        for (let row = 0; row < gh; row++) {
          for (let col = 0; col < gw; col++) {
            let sum = 0
            for (const [gx, gy] of gpts) {
              const dx = col - gx
              const dy = row - gy
              sum += Math.exp(-(dx * dx * inv2sx2 + dy * dy * inv2sy2))
            }
            values[row * gw + col] = sum
          }
        }
      }
    }

    const finite = values.filter(Number.isFinite)
    if (!finite.length || gw < 2 || gh < 2) return null

    const minV = Math.min(...finite)
    const maxV = Math.max(...finite)
    if (maxV <= minV) return null

    const targetCount = clamp(
      Math.floor(
        reqThresholds ??
          (mode === 'points' ? 8 : Math.max(4, Math.ceil(Math.log2(finite.length) + 1)))
      ),
      3,
      14
    )
    const rawTicks = niceTicks(minV, maxV, targetCount).filter((t) => t > minV && t < maxV)
    const thresholds =
      rawTicks.length >= 2
        ? rawTicks
        : Array.from(
            { length: targetCount },
            (_, i) => minV + ((i + 1) / (targetCount + 1)) * (maxV - minV)
          )

    const dx = PW / (gw - 1)
    const dy = PH / (gh - 1)

    const bands: ContourBand[] = thresholds.map((t, bIdx) => {
      const fillParts: string[] = []
      const lineParts: string[] = []

      for (let r = 0; r < gh - 1; r++) {
        const cy0 = PAD_T + r * dy
        const cy1 = PAD_T + (r + 1) * dy
        for (let c = 0; c < gw - 1; c++) {
          const tl = values[r * gw + c]
          const tr = values[r * gw + c + 1]
          const br = values[(r + 1) * gw + c + 1]
          const bl = values[(r + 1) * gw + c]
          if (
            !Number.isFinite(tl) ||
            !Number.isFinite(tr) ||
            !Number.isFinite(br) ||
            !Number.isFinite(bl)
          )
            continue

          const cx0 = PAD_L + c * dx
          const cx1 = PAD_L + (c + 1) * dx
          const { polys, lines } = cellContour(cx0, cy0, cx1, cy1, tl, tr, br, bl, t)
          for (const poly of polys) {
            fillParts.push(
              `M${poly.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join('L')}Z`
            )
          }
          for (const [p1, p2] of lines) {
            lineParts.push(
              `M${p1[0].toFixed(1)},${p1[1].toFixed(1)}L${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
            )
          }
        }
      }

      const nextT = thresholds[bIdx + 1]
      const suffix = mode === 'grid' ? unitSuffix : ''
      const label =
        nextT !== undefined ? `${fmtNum(t)} – ${fmtNum(nextT)}${suffix}` : `${fmtNum(t)}${suffix}+`

      return {
        threshold: t,
        fill: rampColor(bIdx, thresholds.length),
        fillPath: fillParts.join(''),
        linePath: lineParts.join(''),
        label,
      }
    })

    const xTicks = niceTicks(x0, x1, 5)
    const yTicks = niceTicks(y0, y1, 5)

    return {
      mode,
      bands,
      dots,
      x0,
      x1,
      y0,
      y1,
      flipY,
      xTicks,
      yTicks,
      note,
      minV,
      maxV,
    }
  }, [props.grid, props.points, props.thresholds, props.bandwidth, unitSuffix])

  if (!computed) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          Provide a numeric grid (width, height, values) or at least 3 (x, y) points to render a
          contour plot.
        </EmptyNote>
      </AtomCard>
    )
  }

  const xLabel = text(props.x_label) || (computed.mode === 'grid' ? 'Column' : 'X')
  const yLabel = text(props.y_label) || (computed.mode === 'grid' ? 'Row' : 'Y')
  const valueLabel = computed.mode === 'grid' ? text(props.value_label, 'Value') : 'Density'

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='w-full overflow-hidden'>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className='block h-auto w-full'
          role='img'
          aria-label={title || `Contour plot with ${computed.bands.length} levels`}
        >
          <rect
            x={PAD_L}
            y={PAD_T}
            width={PW}
            height={PH}
            fill='var(--aurora-inset)'
            stroke='var(--aurora-line2)'
            strokeWidth={1}
          />

          {computed.bands.map((band, idx) => {
            const dimmed = activeBand !== null && activeBand !== idx
            return (
              <g key={idx} opacity={dimmed ? 0.25 : 1} className='transition-opacity'>
                {band.fillPath ? <path d={band.fillPath} fill={band.fill} /> : null}
                {band.linePath ? (
                  <path
                    d={band.linePath}
                    fill='none'
                    stroke='rgba(15,23,42,0.35)'
                    strokeWidth={0.9}
                  />
                ) : null}
              </g>
            )
          })}

          {computed.dots.map(([dx, dy], idx) => (
            <circle key={idx} cx={dx} cy={dy} r={2} fill='var(--aurora-text)' opacity={0.4} />
          ))}

          {computed.xTicks.map((tick, idx) => {
            const tx = PAD_L + ((tick - computed.x0) / (computed.x1 - computed.x0)) * PW
            if (tx < PAD_L - 1 || tx > PAD_L + PW + 1) return null
            return (
              <g key={idx}>
                <line
                  x1={tx}
                  y1={PAD_T + PH}
                  x2={tx}
                  y2={PAD_T + PH + 4}
                  stroke='var(--aurora-line2)'
                />
                <text
                  x={tx}
                  y={PAD_T + PH + 16}
                  textAnchor='middle'
                  fontSize={10}
                  fill='var(--aurora-text3)'
                >
                  {fmtNum(tick)}
                </text>
              </g>
            )
          })}

          {computed.yTicks.map((tick, idx) => {
            const ratio = (tick - computed.y0) / (computed.y1 - computed.y0)
            const ty = PAD_T + (computed.flipY ? (1 - ratio) * PH : ratio * PH)
            if (ty < PAD_T - 1 || ty > PAD_T + PH + 1) return null
            return (
              <g key={idx}>
                <line x1={PAD_L - 4} y1={ty} x2={PAD_L} y2={ty} stroke='var(--aurora-line2)' />
                <text
                  x={PAD_L - 8}
                  y={ty + 3}
                  textAnchor='end'
                  fontSize={10}
                  fill='var(--aurora-text3)'
                >
                  {fmtNum(tick)}
                </text>
              </g>
            )
          })}

          <text
            x={PAD_L + PW / 2}
            y={H - 4}
            textAnchor='middle'
            fontSize={11}
            fill='var(--aurora-text2)'
          >
            {xLabel}
          </text>
          <text
            x={12}
            y={PAD_T + PH / 2}
            textAnchor='middle'
            fontSize={11}
            fill='var(--aurora-text2)'
            transform={`rotate(-90 12 ${PAD_T + PH / 2})`}
          >
            {yLabel}
          </text>
        </svg>
      </div>

      <div className='flex flex-col gap-1.5'>
        <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.07em]'>
          {valueLabel}
        </div>
        <div className='flex flex-wrap gap-1.5'>
          {computed.bands.map((band, idx) => (
            <button
              key={idx}
              type='button'
              onMouseEnter={() => setActiveBand(idx)}
              onMouseLeave={() => setActiveBand(null)}
              onFocus={() => setActiveBand(idx)}
              onBlur={() => setActiveBand(null)}
              className='inline-flex items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-0.5 text-[11px] text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-accent)]'
            >
              <span
                className='size-2.5 shrink-0 rounded-sm border border-black/15'
                style={{ background: band.fill }}
              />
              <span>{band.label}</span>
            </button>
          ))}
        </div>
      </div>

      {computed.note ? (
        <div className='text-[12px] text-[var(--aurora-text3)]'>{computed.note}</div>
      ) : null}
    </AtomCard>
  )
}
