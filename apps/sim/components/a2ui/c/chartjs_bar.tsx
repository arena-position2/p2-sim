'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  list,
  optNum,
  rec,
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

export default function ChartjsBar({ props }: AtomProps<'chartjs_bar'>) {
  const raw = rec(props)
  const title = text(raw.title)
  const { rows: rawRows, series, categoryKey } = chartData(raw)

  if (rawRows.length === 0 || series.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No bar chart data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const orientWord = text(props.orientation, 'v').toLowerCase()
  const horizontal = orientWord === 'h' || orientWord === 'horizontal'
  const mode = text(props.mode, 'group').toLowerCase()
  const isLog = text(props.y_scale).toLowerCase() === 'log'
  const stacked = !isLog && (mode === 'stack' || mode === 'relative')
  const showValues = bool(props.show_values, false)
  const yReverse = bool(props.y_reverse, false)
  const legendPos = text(props.legend_position, series.length > 1 ? 'top' : 'none').toLowerCase()

  const rangeList = list(props.y_range)
    .map((v) => optNum(v))
    .filter((v): v is number => v !== undefined)
  const domain: [number | 'auto', number | 'auto'] | undefined =
    rangeList.length === 2 && rangeList[0] !== rangeList[1]
      ? [Math.min(rangeList[0], rangeList[1]), Math.max(rangeList[0], rangeList[1])]
      : isLog
        ? ['auto', 'auto']
        : undefined

  const rows = isLog
    ? rawRows.map((row) => {
        const next = { ...row }
        for (const s of series) {
          const val = Number(next[s.key])
          if (!(val > 0)) next[s.key] = null
        }
        return next
      })
    : rawRows

  const hasNegative = !isLog && rows.some((r) => series.some((s) => Number(r[s.key]) < 0))
  const chartHeight = horizontal ? Math.max(220, Math.min(480, rows.length * 42 + 48)) : 270

  return (
    <ChartFrame title={title || undefined} height={chartHeight}>
      <BarChart
        data={rows}
        layout={horizontal ? 'vertical' : 'horizontal'}
        stackOffset={mode === 'relative' ? 'sign' : undefined}
        margin={{
          top: showValues ? 20 : 8,
          right: horizontal && showValues ? 36 : 16,
          left: horizontal ? 12 : 0,
          bottom: 4,
        }}
      >
        <CartesianGrid {...GRID_PROPS} horizontal={!horizontal} vertical={horizontal} />
        {horizontal ? (
          <>
            <XAxis
              type='number'
              scale={isLog ? 'log' : 'auto'}
              domain={domain}
              reversed={yReverse}
              {...AXIS_PROPS}
            />
            <YAxis type='category' dataKey={categoryKey} width={96} {...AXIS_PROPS} />
          </>
        ) : (
          <>
            <XAxis dataKey={categoryKey} {...AXIS_PROPS} />
            <YAxis
              type='number'
              scale={isLog ? 'log' : 'auto'}
              domain={domain}
              reversed={yReverse}
              {...AXIS_PROPS}
            />
          </>
        )}
        <Tooltip {...TOOLTIP_PROPS} />
        {legendPos !== 'none' ? (
          <Legend {...LEGEND_PROPS} verticalAlign={legendPos === 'bottom' ? 'bottom' : 'top'} />
        ) : null}
        {hasNegative ? (
          horizontal ? (
            <ReferenceLine x={0} stroke='var(--aurora-line2)' />
          ) : (
            <ReferenceLine y={0} stroke='var(--aurora-line2)' />
          )
        ) : null}
        {series.map((s) => {
          const fill = color(s.color, s.color)
          return (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              fill={fill}
              stackId={stacked ? 'stack' : undefined}
              radius={stacked ? [0, 0, 0, 0] : horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
              fillOpacity={mode === 'overlay' ? 0.72 : 0.92}
            >
              {showValues ? (
                <LabelList
                  dataKey={s.key}
                  position={stacked ? 'center' : horizontal ? 'right' : 'top'}
                  fill='var(--aurora-text2)'
                  fontSize={11}
                />
              ) : null}
            </Bar>
          )
        })}
      </BarChart>
    </ChartFrame>
  )
}
