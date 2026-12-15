'use client'

import { useState } from 'react'
import { color, isRec, optNum, type Rec, text } from '../shared'

export type ColorStop = [number, [number, number, number]]

export const HEATMAP_CAP = 40
export const HEATMAP_COMPACT = 8

export const PLOTLY_SCALES: Record<string, ColorStop[]> = {
  Greys: [
    [0, [0, 0, 0]],
    [1, [255, 255, 255]],
  ],
  YlGnBu: [
    [0, [8, 29, 88]],
    [0.125, [37, 52, 148]],
    [0.25, [34, 94, 168]],
    [0.375, [29, 145, 192]],
    [0.5, [65, 182, 196]],
    [0.625, [127, 205, 187]],
    [0.75, [199, 233, 180]],
    [0.875, [237, 248, 217]],
    [1, [255, 255, 217]],
  ],
  Greens: [
    [0, [0, 68, 27]],
    [0.125, [0, 109, 44]],
    [0.25, [35, 139, 69]],
    [0.375, [65, 171, 93]],
    [0.5, [116, 196, 118]],
    [0.625, [161, 217, 155]],
    [0.75, [199, 233, 192]],
    [0.875, [229, 245, 224]],
    [1, [247, 252, 245]],
  ],
  YlOrRd: [
    [0, [128, 0, 38]],
    [0.125, [189, 0, 38]],
    [0.25, [227, 26, 28]],
    [0.375, [252, 78, 42]],
    [0.5, [253, 141, 60]],
    [0.625, [254, 178, 76]],
    [0.75, [254, 217, 118]],
    [0.875, [255, 237, 160]],
    [1, [255, 255, 204]],
  ],
  Bluered: [
    [0, [0, 0, 255]],
    [1, [255, 0, 0]],
  ],
  RdBu: [
    [0, [5, 10, 172]],
    [0.35, [106, 137, 247]],
    [0.5, [190, 190, 190]],
    [0.6, [220, 170, 132]],
    [0.7, [230, 145, 90]],
    [1, [178, 10, 28]],
  ],
  Reds: [
    [0, [220, 220, 220]],
    [0.2, [245, 195, 157]],
    [0.4, [245, 160, 105]],
    [1, [178, 10, 28]],
  ],
  Blues: [
    [0, [5, 10, 172]],
    [0.35, [40, 60, 190]],
    [0.5, [70, 100, 245]],
    [0.6, [90, 120, 245]],
    [0.7, [106, 137, 247]],
    [1, [220, 220, 220]],
  ],
  Picnic: [
    [0, [0, 0, 255]],
    [0.1, [51, 153, 255]],
    [0.2, [102, 204, 255]],
    [0.3, [153, 204, 255]],
    [0.4, [204, 204, 255]],
    [0.5, [255, 255, 255]],
    [0.6, [255, 204, 255]],
    [0.7, [255, 153, 255]],
    [0.8, [255, 102, 204]],
    [0.9, [255, 102, 102]],
    [1, [255, 0, 0]],
  ],
  Rainbow: [
    [0, [150, 0, 90]],
    [0.125, [0, 0, 200]],
    [0.25, [0, 25, 255]],
    [0.375, [0, 152, 255]],
    [0.5, [44, 255, 150]],
    [0.625, [151, 255, 0]],
    [0.75, [255, 234, 0]],
    [0.875, [255, 111, 0]],
    [1, [255, 0, 0]],
  ],
  Portland: [
    [0, [12, 51, 131]],
    [0.25, [10, 136, 186]],
    [0.5, [242, 211, 56]],
    [0.75, [242, 143, 56]],
    [1, [217, 30, 30]],
  ],
  Jet: [
    [0, [0, 0, 131]],
    [0.125, [0, 60, 170]],
    [0.375, [5, 255, 255]],
    [0.625, [255, 255, 0]],
    [0.875, [250, 0, 0]],
    [1, [128, 0, 0]],
  ],
  Hot: [
    [0, [0, 0, 0]],
    [0.3, [230, 0, 0]],
    [0.6, [255, 210, 0]],
    [1, [255, 255, 255]],
  ],
  Blackbody: [
    [0, [0, 0, 0]],
    [0.2, [230, 0, 0]],
    [0.4, [230, 210, 0]],
    [0.7, [255, 255, 255]],
    [1, [160, 200, 255]],
  ],
  Earth: [
    [0, [0, 0, 130]],
    [0.1, [0, 180, 180]],
    [0.2, [40, 210, 40]],
    [0.4, [230, 230, 50]],
    [0.6, [120, 70, 20]],
    [1, [255, 255, 255]],
  ],
  Electric: [
    [0, [0, 0, 0]],
    [0.15, [30, 0, 100]],
    [0.4, [120, 0, 100]],
    [0.6, [160, 90, 0]],
    [0.8, [230, 200, 0]],
    [1, [255, 250, 220]],
  ],
  Viridis: [
    [0, [68, 1, 84]],
    [0.062745, [72, 24, 106]],
    [0.12549, [71, 45, 123]],
    [0.188235, [66, 64, 134]],
    [0.25098, [59, 82, 139]],
    [0.313725, [51, 99, 141]],
    [0.376471, [44, 114, 142]],
    [0.439216, [38, 130, 142]],
    [0.501961, [33, 145, 140]],
    [0.564706, [31, 160, 136]],
    [0.627451, [40, 174, 128]],
    [0.690196, [63, 188, 115]],
    [0.752941, [94, 201, 98]],
    [0.815686, [132, 212, 75]],
    [0.878431, [173, 220, 48]],
    [0.941176, [216, 226, 25]],
    [1, [253, 231, 37]],
  ],
  Cividis: [
    [0, [0, 32, 76]],
    [0.058824, [0, 42, 102]],
    [0.117647, [0, 52, 110]],
    [0.176471, [39, 63, 108]],
    [0.235294, [60, 74, 107]],
    [0.294118, [76, 85, 107]],
    [0.352941, [91, 95, 109]],
    [0.411765, [104, 106, 112]],
    [0.470588, [117, 117, 117]],
    [0.529412, [131, 129, 120]],
    [0.588235, [146, 140, 120]],
    [0.647059, [161, 152, 118]],
    [0.705882, [176, 165, 114]],
    [0.764706, [192, 177, 109]],
    [0.823529, [209, 191, 102]],
    [0.882353, [225, 204, 92]],
    [0.941176, [243, 219, 79]],
    [1, [255, 233, 69]],
  ],
}

const SCALE_NAMES: Record<string, string> = Object.fromEntries(
  Object.keys(PLOTLY_SCALES).map((k) => [k.toLowerCase(), k])
)

const LEGACY_SCHEMES: Record<string, ColorStop[]> = {
  purple: [
    [0, [237, 233, 254]],
    [1, [88, 28, 135]],
  ],
  blue: [
    [0, [219, 234, 254]],
    [1, [30, 58, 138]],
  ],
  green: [
    [0, [220, 252, 231]],
    [1, [22, 101, 52]],
  ],
  red: [
    [0, [254, 226, 226]],
    [1, [127, 29, 29]],
  ],
}

export function parseHexColorScale(value: unknown): ColorStop[] | null {
  if (!Array.isArray(value) || value.length < 2) return null
  const rgbs: Array<[number, number, number]> = []
  for (const raw of value.slice(0, 32)) {
    if (typeof raw !== 'string') return null
    const m = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
    if (!m) return null
    let hex = m[1]
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
    rgbs.push([
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ])
  }
  const denom = rgbs.length - 1
  return rgbs.map((rgb, i) => [i / denom, rgb])
}

export function resolveHeatmapStops(
  scaleName: unknown,
  colorScale: unknown,
  colorScheme?: unknown
): { stops: ColorStop[]; note?: string } {
  const sname = text(scaleName).trim()
  if (sname) {
    const matched = SCALE_NAMES[sname.toLowerCase()]
    if (matched) return { stops: PLOTLY_SCALES[matched] }
    return {
      stops: PLOTLY_SCALES.Viridis,
      note: `Unknown scale "${sname.slice(0, 30)}"; drawn with Viridis.`,
    }
  }
  const hexStops = parseHexColorScale(colorScale)
  if (hexStops) return { stops: hexStops }
  const scheme = text(colorScheme).trim().toLowerCase()
  if (scheme) {
    if (SCALE_NAMES[scheme]) return { stops: PLOTLY_SCALES[SCALE_NAMES[scheme]] }
    if (SCALE_NAMES[`${scheme}s`]) return { stops: PLOTLY_SCALES[SCALE_NAMES[`${scheme}s`]] }
    if (LEGACY_SCHEMES[scheme]) return { stops: LEGACY_SCHEMES[scheme] }
  }
  return { stops: PLOTLY_SCALES.Viridis }
}

export function sampleHeatmapRgb(stops: ColorStop[], tRaw: number): [number, number, number] {
  const t = Math.min(1, Math.max(0, tRaw))
  for (let i = 1; i < stops.length; i += 1) {
    if (t <= stops[i][0] || i === stops.length - 1) {
      const [p0, c0] = stops[i - 1]
      const [p1, c1] = stops[i]
      const f = p1 === p0 ? 0 : Math.min(1, Math.max(0, (t - p0) / (p1 - p0)))
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ]
    }
  }
  return stops[0][1]
}

export function heatmapDomain(
  vals: number[],
  zMin?: number,
  zMax?: number,
  zMid?: number
): { lo: number; hi: number; midOn: boolean } {
  let lo = zMin !== undefined ? zMin : Math.min(...vals)
  let hi = zMax !== undefined ? zMax : Math.max(...vals)
  const midOn = zMid !== undefined && !(zMin !== undefined && zMax !== undefined)
  if (midOn && zMid !== undefined) {
    const d = Math.max(Math.abs(zMid - lo), Math.abs(hi - zMid))
    lo = zMid - d
    hi = zMid + d
  }
  return { lo, hi: hi > lo ? hi : lo + 1, midOn }
}

export function formatHeatmapValue(x: number, spec?: string): string {
  const m = spec ? spec.match(/^(,)?(?:\.([0-9]))?([f%d])?$/) : null
  if (!m) {
    const s = x.toFixed(2)
    return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s
  }
  const comma = Boolean(m[1])
  const typ = m[3]
  const digits = m[2] ? Number(m[2]) : typ === '%' || typ === 'd' ? 0 : 2
  let s: string
  if (!typ && !m[2]) {
    s = x.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
  } else {
    s = (typ === '%' ? x * 100 : x).toFixed(digits)
  }
  if (comma) {
    const neg = s.startsWith('-')
    const body = neg ? s.slice(1) : s
    const [ip, fp] = body.split('.')
    const grouped = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    s = `${neg ? '-' : ''}${grouped}${fp !== undefined ? `.${fp}` : ''}`
  }
  return `${s}${typ === '%' ? '%' : ''}`
}

export function heatmapNumber(v: unknown): number | null {
  if (typeof v === 'boolean' || v === null || v === undefined || v === '') return null
  const n = optNum(v)
  if (n === undefined || !Number.isFinite(n) || Math.abs(n) > 1e12) return null
  return n
}

export function pivotLegacyHeatmap(
  raw: unknown
): { matrix: Array<Array<number | null>>; rowLabels: string[]; colLabels: string[] } | null {
  if (!Array.isArray(raw) || !raw.length || !raw.every(isRec) || !raw.some((x) => 'value' in x))
    return null
  const rowLabels: string[] = []
  const colLabels: string[] = []
  const cells = new Map<string, number | null>()
  for (const item of raw as Rec[]) {
    const r = text(item.row ?? item.y).trim()
    const c = text(item.col ?? item.x).trim()
    if (!r || !c) continue
    if (!rowLabels.includes(r)) rowLabels.push(r)
    if (!colLabels.includes(c)) colLabels.push(c)
    cells.set(`${r}\0${c}`, heatmapNumber(item.value))
  }
  if (!rowLabels.length || !colLabels.length) return null
  const matrix = rowLabels.map((r) => colLabels.map((c) => cells.get(`${r}\0${c}`) ?? null))
  return { matrix, rowLabels, colLabels }
}

export function HeatmapGrid({
  grid,
  rowLabels,
  colLabels,
  stops,
  lo,
  hi,
  midOn,
  zMid,
  unit,
  showValues,
  showColorbar,
  valueFormat,
  notes,
  xAxisTitle,
  yAxisTitle,
}: {
  grid: Array<Array<number | null>>
  rowLabels: string[]
  colLabels: string[]
  stops: ColorStop[]
  lo: number
  hi: number
  midOn: boolean
  zMid?: number
  unit: string
  showValues: boolean
  showColorbar: boolean
  valueFormat?: string
  notes: string[]
  xAxisTitle?: string
  yAxisTitle?: string
}) {
  const [hovered, setHovered] = useState<{ row: string; col: string; value: number | null } | null>(
    null
  )
  const R = grid.length
  const C = colLabels.length
  const compact = C > HEATMAP_COMPACT
  const displayValues = showValues && !compact
  const unitSuffix = unit ? ` ${unit}` : ''
  const fmt = (v: number) => formatHeatmapValue(v, valueFormat)

  const grad = stops
    .map(([p, [r, g, b]]) => `rgb(${r},${g},${b}) ${(p * 100).toFixed(1)}%`)
    .join(', ')
  const colSpanStep = compact ? Math.ceil(C / 4) : 1

  return (
    <div className='flex min-w-0 flex-col gap-2.5'>
      <div className='flex min-w-0 items-center gap-2'>
        {yAxisTitle ? (
          <div className='shrink-0 rotate-180 font-medium text-[11px] text-[var(--aurora-text3)] [writing-mode:vertical-rl]'>
            {yAxisTitle}
          </div>
        ) : null}
        <div className='min-w-0 flex-1 overflow-x-auto'>
          <div
            role='img'
            aria-label={`Heatmap, ${R} ${R === 1 ? 'row' : 'rows'} by ${C} ${C === 1 ? 'column' : 'columns'}`}
            className='grid gap-[2px]'
            style={{
              gridTemplateColumns: `minmax(64px, auto) repeat(${C}, minmax(${compact ? '14px' : '28px'}, 1fr))`,
            }}
          >
            <div />
            {compact
              ? Array.from({ length: Math.ceil(C / colSpanStep) }, (_, idx) => {
                  const j = idx * colSpanStep
                  const span = Math.min(colSpanStep, C - j)
                  return (
                    <div
                      key={j}
                      className='truncate pb-1 text-left text-[11px] text-[var(--aurora-text3)]'
                      style={{ gridColumn: `span ${span}` }}
                    >
                      {colLabels[j]}
                    </div>
                  )
                })
              : colLabels.map((c, j) => (
                  <div
                    key={j}
                    className='truncate pb-1 text-center text-[11px] text-[var(--aurora-text3)]'
                    title={c}
                  >
                    {c}
                  </div>
                ))}

            {grid.map((row, i) => (
              <div key={i} className='contents'>
                <div
                  className='flex max-w-[110px] items-center justify-end truncate pr-2 text-right text-[11px] text-[var(--aurora-text3)]'
                  title={rowLabels[i]}
                >
                  {rowLabels[i]}
                </div>
                {row.map((val, j) => {
                  if (val === null) {
                    return (
                      <div
                        key={j}
                        title={`${rowLabels[i]}, ${colLabels[j]}: no data`}
                        onMouseEnter={() =>
                          setHovered({ row: rowLabels[i], col: colLabels[j], value: null })
                        }
                        onMouseLeave={() => setHovered(null)}
                        className='flex items-center justify-center rounded-[3px] border border-[var(--aurora-line2)] border-dashed text-[11px] text-[var(--aurora-text3)]'
                        style={{ minHeight: compact ? 16 : 32 }}
                      >
                        –
                      </div>
                    )
                  }
                  const [r, g, b] = sampleHeatmapRgb(stops, (val - lo) / (hi - lo))
                  const fg = 0.299 * r + 0.587 * g + 0.114 * b < 140 ? '#ffffff' : '#111827'
                  return (
                    <div
                      key={j}
                      title={`${rowLabels[i]}, ${colLabels[j]}: ${fmt(val)}${unitSuffix}`}
                      onMouseEnter={() =>
                        setHovered({ row: rowLabels[i], col: colLabels[j], value: val })
                      }
                      onMouseLeave={() => setHovered(null)}
                      className='flex items-center justify-center rounded-[3px] font-medium text-[11px] transition-transform hover:z-10 hover:scale-[1.04] hover:ring-1 hover:ring-[var(--aurora-text)]'
                      style={{
                        minHeight: compact ? 16 : 32,
                        backgroundColor: `rgb(${r},${g},${b})`,
                        color: fg,
                      }}
                    >
                      {displayValues ? fmt(val) : null}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          {xAxisTitle ? (
            <div className='mt-1.5 text-center font-medium text-[11px] text-[var(--aurora-text3)]'>
              {xAxisTitle}
            </div>
          ) : null}
        </div>
      </div>

      <div className='min-h-[18px] text-[12px] text-[var(--aurora-text2)]'>
        {hovered ? (
          <span>
            <strong className='font-semibold text-[var(--aurora-text)]'>{hovered.row}</strong> ·{' '}
            {hovered.col}:{' '}
            {hovered.value === null ? 'no data' : `${fmt(hovered.value)}${unitSuffix}`}
          </span>
        ) : (
          <span className='text-[var(--aurora-text3)]'>Hover a cell to inspect values</span>
        )}
      </div>

      {showColorbar ? (
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2 text-[11px] text-[var(--aurora-text3)]'>
            <span className='shrink-0 font-mono'>
              {fmt(lo)}
              {unitSuffix}
            </span>
            <div
              className='h-3 flex-1 rounded-sm border border-[var(--aurora-line)]'
              style={{ background: `linear-gradient(to right, ${grad})` }}
            />
            <span className='shrink-0 font-mono'>
              {fmt(hi)}
              {unitSuffix}
            </span>
          </div>
          {midOn && zMid !== undefined ? (
            <div className='text-[11px] text-[var(--aurora-text3)]'>
              Colour midpoint: {fmt(zMid)}
              {unitSuffix}
            </div>
          ) : null}
        </div>
      ) : null}

      {notes.length > 0 ? (
        <div className='flex flex-col gap-0.5 text-[11px] text-[var(--aurora-text3)]'>
          {notes.map((n, idx) => (
            <p key={idx}>{n}</p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function safeHexOrColor(v: unknown, fallback: string): string {
  return color(v, fallback)
}
