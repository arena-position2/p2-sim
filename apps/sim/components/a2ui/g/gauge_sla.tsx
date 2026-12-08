'use client'

import { useId } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  num,
  optNum,
  Pill,
  records,
  seriesColor,
  text,
} from '../shared'

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, startDeg)
  const [x2, y2] = polar(cx, cy, r, endDeg)
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

export default function GaugeSla({ props }: AtomProps<'gauge_sla'>) {
  const uid = useId().replace(/:/g, '')
  const title = text(props.title)
  const value = num(props.value, 0)
  const minOpt = optNum(props.min)
  const minVal = minOpt ?? 0
  const rawMax = num(props.max_value, 100)
  const maxVal = rawMax > minVal ? rawMax : minVal + 100
  const unit = text(props.unit)
  const label = text(props.label, 'SLA Status')
  const threshold = optNum(props.threshold)
  const version = optNum(props.version)

  const rawSteps = records(props.steps).slice(0, 8)
  const isScaleMode = minOpt !== undefined || rawSteps.length > 0

  const span = maxVal - minVal
  const pct = clamp(((value - minVal) / span) * 100, 0, 100)
  const angle = 180 + (pct / 100) * 180

  const cx = 150
  const cy = 140
  const radius = 100
  const pathLen = Math.PI * radius
  const dashOffset = pathLen - (pct / 100) * pathLen
  const [nx, ny] = polar(cx, cy, 82, angle)

  let statusColor = 'var(--aurora-done)'
  let statusTone: 'success' | 'warning' | 'error' = 'success'
  let statusLabel = 'HEALTHY'
  if (threshold !== undefined) {
    if (value >= threshold) {
      statusColor = 'var(--aurora-done)'
      statusTone = 'success'
      statusLabel = 'ABOVE TARGET'
    } else if (value >= threshold * 0.9) {
      statusColor = 'var(--aurora-warn-text)'
      statusTone = 'warning'
      statusLabel = 'NEAR TARGET'
    } else {
      statusColor = 'var(--aurora-bad-text)'
      statusTone = 'error'
      statusLabel = 'BELOW TARGET'
    }
  } else if (pct < 85) {
    statusColor = 'var(--aurora-bad-text)'
    statusTone = 'error'
    statusLabel = 'BREACHED'
  } else if (pct < 95) {
    statusColor = 'var(--aurora-warn-text)'
    statusTone = 'warning'
    statusLabel = 'WARNING'
  }

  const bands = rawSteps.map((step, i) => {
    const from = clamp(num(step.from, minVal), minVal, maxVal)
    const to = clamp(num(step.to, maxVal), from, maxVal)
    const bandColor = color(step.color, seriesColor(i))
    return { from, to, color: bandColor, label: text(step.label) }
  })

  const threshAngle =
    threshold !== undefined
      ? 180 + clamp(((threshold - minVal) / span) * 100, 0, 100) * 1.8
      : undefined
  const threshInner = threshAngle !== undefined ? polar(cx, cy, radius - 14, threshAngle) : null
  const threshOuter = threshAngle !== undefined ? polar(cx, cy, radius + 12, threshAngle) : null

  const formattedValue = Number.isInteger(value)
    ? value.toLocaleString()
    : value.toLocaleString(undefined, { maximumFractionDigits: 2 })

  return (
    <AtomCard
      title={title || undefined}
      actions={
        <Pill tone={statusTone} dot>
          {statusLabel}
        </Pill>
      }
      bodyClassName='flex flex-col items-center gap-3'
    >
      <div className='w-full max-w-[320px]'>
        <svg
          role='img'
          aria-label={`${title || label}: ${formattedValue}${unit} (${statusLabel})`}
          viewBox='0 0 300 175'
          className='h-auto w-full overflow-visible'
        >
          <defs>
            <linearGradient id={`${uid}-grad`} x1='0' y1='0' x2='1' y2='0'>
              <stop offset='0%' stopColor='#ef4444' />
              <stop offset='60%' stopColor='#f59e0b' />
              <stop offset='100%' stopColor='#10b981' />
            </linearGradient>
          </defs>

          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill='none'
            stroke='var(--aurora-track)'
            strokeWidth='14'
            strokeLinecap='round'
          />

          {isScaleMode && bands.length > 0 ? (
            bands.map((band, i) => {
              const sDeg = 180 + ((band.from - minVal) / span) * 180
              const eDeg = 180 + ((band.to - minVal) / span) * 180
              if (eDeg - sDeg <= 0.5) return null
              return (
                <path
                  key={i}
                  d={arcPath(cx, cy, radius, sDeg, eDeg)}
                  fill='none'
                  stroke={band.color}
                  strokeWidth='14'
                  opacity={0.85}
                />
              )
            })
          ) : (
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
              fill='none'
              stroke={`url(#${uid}-grad)`}
              strokeWidth='14'
              strokeLinecap='round'
              strokeDasharray={pathLen}
              strokeDashoffset={dashOffset}
            />
          )}

          <line x1='50' y1='140' x2='60' y2='140' stroke='var(--aurora-line2)' strokeWidth='2' />
          <line x1='150' y1='40' x2='150' y2='50' stroke='var(--aurora-line2)' strokeWidth='2' />
          <line x1='240' y1='140' x2='250' y2='140' stroke='var(--aurora-line2)' strokeWidth='2' />

          {threshInner && threshOuter ? (
            <line
              x1={threshInner[0]}
              y1={threshInner[1]}
              x2={threshOuter[0]}
              y2={threshOuter[1]}
              stroke='var(--aurora-text)'
              strokeWidth='2.5'
              strokeLinecap='round'
            />
          ) : null}

          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke={statusColor}
            strokeWidth='3'
            strokeLinecap='round'
          />
          <circle
            cx={cx}
            cy={cy}
            r='7'
            fill='var(--aurora-panel)'
            stroke={statusColor}
            strokeWidth='3'
          />

          <text
            x={cx}
            y='112'
            textAnchor='middle'
            fontSize='24'
            fontWeight='800'
            fill='var(--aurora-text)'
            className='font-mono'
          >
            {formattedValue}
            {unit}
          </text>
          <text
            x={cx}
            y='129'
            textAnchor='middle'
            fontSize='9'
            fontWeight='700'
            fill='var(--aurora-text3)'
            letterSpacing='0.08em'
          >
            {label.toUpperCase()}
          </text>
          <text x='50' y='160' textAnchor='middle' fontSize='10' fill='var(--aurora-text3)'>
            {minVal}
            {unit}
          </text>
          <text x='250' y='160' textAnchor='middle' fontSize='10' fill='var(--aurora-text3)'>
            {maxVal}
            {unit}
          </text>
        </svg>
      </div>

      {isScaleMode && threshold !== undefined ? (
        <div className='text-center text-[12px] text-[var(--aurora-text2)]'>
          Threshold:{' '}
          <span className='font-mono font-semibold text-[var(--aurora-text)]'>
            {threshold}
            {unit}
          </span>{' '}
          ({value >= threshold ? 'at or above target' : 'below target'})
        </div>
      ) : null}

      {isScaleMode && bands.length > 0 ? (
        <>
          <div className='flex flex-wrap justify-center gap-2'>
            {bands.map((band, i) => (
              <span
                key={i}
                className='inline-flex items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-0.5 text-[11px] text-[var(--aurora-text2)]'
              >
                <span
                  aria-hidden
                  className='size-2 rounded-full'
                  style={{ background: band.color }}
                />
                <span>
                  {band.label ? `${band.label}: ` : ''}
                  {band.from}–{band.to}
                  {unit}
                </span>
              </span>
            ))}
          </div>
          <table className='sr-only'>
            <caption>{title || label} scale bands</caption>
            <thead>
              <tr>
                <th>Band</th>
                <th>From</th>
                <th>To</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((band, i) => (
                <tr key={i}>
                  <td>{band.label || `Band ${i + 1}`}</td>
                  <td>
                    {band.from}
                    {unit}
                  </td>
                  <td>
                    {band.to}
                    {unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}

      {isScaleMode && version !== undefined && Number.isInteger(version) && version > 1 ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>
          Scale gauge v{version} rendered with v1 layout.
        </div>
      ) : null}
    </AtomCard>
  )
}
