'use client'

import { Area, CartesianGrid, ComposedChart, Legend, Line, Tooltip, XAxis, YAxis } from 'recharts'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  isRec,
  list,
  num,
  type Rec,
  rec,
  seriesColor,
  text,
} from '../shared'
import {
  AXIS_PROPS,
  ChartFrame,
  chartData,
  GRID_PROPS,
  LEGEND_PROPS,
  TOOLTIP_PROPS,
} from '../shared/chart'

const DASH_MAP: Record<string, string | undefined> = {
  solid: undefined,
  dash: '6 4',
  dot: '2 4',
  dashdot: '6 3 2 3',
  longdash: '10 4',
  longdashdot: '10 3 2 3',
}

interface LineSeriesMeta {
  key: string
  name: string
  color: string
  dash?: string
  showPoints: boolean
  fill: boolean
  curve: 'monotone' | 'linear' | 'stepAfter' | 'stepBefore'
}

export default function ChartjsLine({ props }: AtomProps<'chartjs_line'>) {
  const raw = rec(props)
  const title = text(props.title)
  const xLabel = text(props.x_label)
  const yLabel = text(props.y_label)
  const smooth = bool(raw.smooth, false)
  const areaFill = bool(raw.area_fill, false)
  const defaultPoints = bool(raw.show_points, true)

  const richSeries = list(props.series).filter(isRec)
  let rows: Rec[] = []
  let lineSeries: LineSeriesMeta[] = []

  if (richSeries.length > 0 && richSeries.some((s) => Array.isArray(s.y))) {
    const xKeys: string[] = []
    const byX = new Map<string, Rec>()

    richSeries.slice(0, 8).forEach((s, idx) => {
      const ys = list(s.y)
      const xs = list(s.x)
      const key = `s${idx}`
      const mode = text(s.mode, ys.length <= 20 ? 'lines+markers' : 'lines').toLowerCase()
      const shape = text(s.shape, smooth ? 'spline' : 'linear').toLowerCase()
      const curve: LineSeriesMeta['curve'] =
        shape === 'spline'
          ? 'monotone'
          : shape === 'hv'
            ? 'stepAfter'
            : shape === 'vh'
              ? 'stepBefore'
              : 'linear'

      lineSeries.push({
        key,
        name: text(s.label ?? s.name, `Series ${idx + 1}`),
        color: color(s.color, seriesColor(idx)),
        dash: DASH_MAP[text(s.dash).toLowerCase()],
        showPoints: mode.includes('markers'),
        fill: Boolean(text(s.fill)) || areaFill,
        curve,
      })

      ys.forEach((yv, ptIdx) => {
        const xv = xs[ptIdx] !== undefined ? text(xs[ptIdx]) : String(ptIdx)
        let row = byX.get(xv)
        if (!row) {
          row = { label: xv }
          byX.set(xv, row)
          xKeys.push(xv)
        }
        row[key] = num(yv)
      })
    })

    rows = xKeys.map((k) => byX.get(k) ?? { label: k })
  } else {
    const normalized = chartData(raw)
    rows = normalized.rows
    const rawDatasets = list(raw.datasets ?? raw.series).filter(isRec)
    lineSeries = normalized.series.map((s, idx) => {
      const ds = rawDatasets[idx]
      return {
        key: s.key,
        name: s.name,
        color: color(s.color, seriesColor(idx)),
        showPoints: defaultPoints && rows.length <= 24,
        fill: areaFill || bool(ds?.fill, false),
        curve: smooth ? 'monotone' : 'linear',
      }
    })
  }

  if (rows.length === 0 || lineSeries.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No line chart data provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <ChartFrame
      title={title || undefined}
      subtitle={yLabel || xLabel ? [yLabel, xLabel].filter(Boolean).join(' · ') : undefined}
      height={270}
    >
      <ComposedChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid {...GRID_PROPS} />
        <XAxis dataKey='label' {...AXIS_PROPS} />
        <YAxis {...AXIS_PROPS} />
        <Tooltip {...TOOLTIP_PROPS} />
        {lineSeries.length > 1 || (lineSeries.length === 1 && lineSeries[0].name !== 'Value') ? (
          <Legend {...LEGEND_PROPS} />
        ) : null}
        {lineSeries.map((s) =>
          s.fill ? (
            <Area
              key={s.key}
              type={s.curve}
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              fill={s.color}
              fillOpacity={0.16}
              strokeWidth={2.2}
              strokeDasharray={s.dash}
              dot={
                s.showPoints
                  ? { r: 3.5, fill: 'var(--aurora-card)', stroke: s.color, strokeWidth: 2 }
                  : false
              }
              activeDot={{ r: 5 }}
            />
          ) : (
            <Line
              key={s.key}
              type={s.curve}
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.2}
              strokeDasharray={s.dash}
              dot={
                s.showPoints
                  ? { r: 3.5, fill: 'var(--aurora-card)', stroke: s.color, strokeWidth: 2 }
                  : false
              }
              activeDot={{ r: 5 }}
            />
          )
        )}
      </ComposedChart>
    </ChartFrame>
  )
}
