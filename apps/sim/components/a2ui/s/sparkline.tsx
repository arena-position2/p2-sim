'use client'

import { type AtomProps, clamp, color, length, list, num, optNum, pick, rec } from '../shared'
import { sparkPath } from '../shared/chart'

export default function Sparkline({ props }: AtomProps<'sparkline'>) {
  const raw = rec(props)
  const rawValues = list(props.data ?? raw.values)
    .map((v) => optNum(v))
    .filter((v): v is number => v !== undefined)

  if (!rawValues.length) return null

  const values = rawValues.length === 1 ? [rawValues[0], rawValues[0]] : rawValues
  const stroke = color(props.color, 'var(--aurora-accent)')
  const lineWidth = clamp(num(props.line_width, 2), 1, 6)
  const cssWidth = length(props.width, '140px') ?? '140px'
  const cssHeight = length(props.height, '36px') ?? '36px'
  const label = pick(raw, 'label', 'title')

  const viewW = 140
  const viewH = 36
  const pad = 3
  const linePath = sparkPath(values, viewW, viewH, pad)

  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const lastX = viewW - pad
  const lastY = viewH - pad - ((values[values.length - 1] - min) / span) * (viewH - pad * 2)
  const areaPath = linePath
    ? `${linePath} L${lastX.toFixed(1)},${(viewH - pad).toFixed(1)} L${pad.toFixed(1)},${(viewH - pad).toFixed(1)} Z`
    : ''

  return (
    <div className='inline-flex max-w-full items-center gap-2.5 align-middle'>
      {label ? (
        <span className='font-medium text-[12px] text-[var(--aurora-text2)]'>{label}</span>
      ) : null}
      <svg
        role='img'
        aria-label={
          label
            ? `${label}: ${values[0]} to ${values[values.length - 1]}`
            : `Sparkline from ${min} to ${max}, latest ${values[values.length - 1]}`
        }
        viewBox={`0 0 ${viewW} ${viewH}`}
        preserveAspectRatio='none'
        className='block max-w-full overflow-visible'
        style={{ width: cssWidth, height: cssHeight }}
      >
        {areaPath ? <path d={areaPath} fill={stroke} fillOpacity={0.14} /> : null}
        {linePath ? (
          <path
            d={linePath}
            fill='none'
            stroke={stroke}
            strokeWidth={lineWidth}
            strokeLinecap='round'
            strokeLinejoin='round'
            vectorEffect='non-scaling-stroke'
          />
        ) : null}
        <circle cx={lastX} cy={lastY} r={Math.max(2.5, lineWidth + 0.5)} fill={stroke} />
      </svg>
    </div>
  )
}
