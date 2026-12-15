'use client'

import { useId } from 'react'
import { AtomCard, type AtomProps, clamp, color, MotionStyles, num, optNum, text } from '../shared'

const SIZE_KEYWORDS: Record<string, number> = {
  sm: 112,
  md: 152,
  lg: 196,
}

function resolveSize(value: unknown): number {
  const raw = text(value).trim().toLowerCase()
  if (raw in SIZE_KEYWORDS) return SIZE_KEYWORDS[raw]
  const parsed = optNum(value)
  return parsed !== undefined && parsed > 0 ? clamp(Math.round(parsed), 64, 280) : 152
}

export default function DonutStat({ props }: AtomProps<'donut_stat'>) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  const val = num(props.value, 0)
  const maxRaw = optNum(props.max_value)
  const maxVal = maxRaw !== undefined && maxRaw > 0 ? maxRaw : 100
  const pct = clamp((val / maxVal) * 100, 0, 100)
  const label = text(props.label)
  const unit = props.unit === undefined || props.unit === null ? '%' : text(props.unit)
  const stroke = color(props.color, 'var(--aurora-accent)')
  const size = resolveSize(props.size)

  const strokeWidth = clamp(Math.round(size * 0.08), 8, 16)
  const r = Math.max(12, size / 2 - strokeWidth)
  const cx = size / 2
  const cy = size / 2
  const circ = 2 * Math.PI * r
  const dashOffset = circ * (1 - pct / 100)
  const keyframeName = `a2ui-donut_stat-draw-${uid}`

  const displayVal = Number.isInteger(val) ? String(val) : val.toFixed(1)

  return (
    <AtomCard
      className='inline-flex flex-col items-center text-center'
      bodyClassName='flex flex-col items-center'
    >
      <div data-a2ui-motion className='flex flex-col items-center'>
        <MotionStyles />
        <style>{`@keyframes ${keyframeName} { from { stroke-dashoffset: ${circ.toFixed(2)}; } to { stroke-dashoffset: ${dashOffset.toFixed(2)}; } }`}</style>
        <svg
          role='img'
          aria-label={label ? `${label}: ${displayVal}${unit}` : `${displayVal}${unit}`}
          viewBox={`0 0 ${size} ${size}`}
          width={size}
          height={size}
          className='block max-w-full'
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill='none'
            stroke='var(--aurora-track)'
            strokeWidth={strokeWidth}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill='none'
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap='round'
            strokeDasharray={circ.toFixed(2)}
            strokeDashoffset={dashOffset.toFixed(2)}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{ animation: `${keyframeName} 900ms cubic-bezier(.2,.7,.2,1) both` }}
          />
          <text
            x={cx}
            y={cy - (unit ? 2 : -6)}
            textAnchor='middle'
            fontSize={Math.round(size * 0.19)}
            fontWeight={700}
            fill='var(--aurora-text)'
          >
            {displayVal}
          </text>
          {unit ? (
            <text
              x={cx}
              y={cy + Math.round(size * 0.14)}
              textAnchor='middle'
              fontSize={Math.round(size * 0.1)}
              fill='var(--aurora-text3)'
            >
              {unit}
            </text>
          ) : null}
        </svg>
        {label ? (
          <div className='mt-2 font-medium text-[13px] text-[var(--aurora-text2)]'>{label}</div>
        ) : null}
      </div>
    </AtomCard>
  )
}
