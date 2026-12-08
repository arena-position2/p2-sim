'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  num,
  optNum,
  pick,
  records,
  seriesColor,
  text,
} from '../shared'
import { compact } from '../shared/chart'

type Stage = {
  label: string
  value: number
  hasValue: boolean
}

export default function ConversionFunnel({ props }: AtomProps<'conversion_funnel'>) {
  const title = text(props.title)
  const shape = text(props.shape, 'bars').toLowerCase()
  const [hovered, setHovered] = useState<number | null>(null)

  const rawSteps = records(props.steps).slice(0, 12)
  const steps: Stage[] = rawSteps
    .map((s, idx) => {
      const val = optNum(s.value ?? s.count ?? s.total)
      return {
        label: pick(s, 'stage', 'label', 'name', 'title') || `Stage ${idx + 1}`,
        value: val !== undefined ? Math.max(0, val) : Math.max(1, rawSteps.length - idx),
        hasValue: val !== undefined,
      }
    })
    .filter((s) => s.label)

  if (!steps.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No funnel stages provided.</EmptyNote>
      </AtomCard>
    )
  }

  const maxVal = Math.max(...steps.map((s) => s.value), 1)
  const firstVal = steps[0]?.value || 1
  const totalVal = steps.reduce((acc, s) => acc + s.value, 0) || 1

  if (shape === 'area') {
    const W = 480
    const H = 260
    const padX = 24
    const padY = 12
    const drawW = W - padX * 2
    const drawH = H - padY * 2
    const cx = W / 2
    let yCursor = padY

    const bands = steps.map((step, idx) => {
      const share = step.value / totalVal
      const bandH = Math.max(18, share * drawH)
      const topFrac = 1 - (yCursor - padY) / drawH
      const botFrac = Math.max(0.18, 1 - (yCursor + bandH - padY) / drawH)
      const topHalf = (drawW * (0.28 + 0.72 * topFrac)) / 2
      const botHalf = (drawW * (0.28 + 0.72 * botFrac)) / 2
      const y1 = yCursor
      const y2 = Math.min(padY + drawH, yCursor + bandH - 2)
      yCursor += bandH
      return {
        ...step,
        idx,
        sharePct: share * 100,
        color: seriesColor(idx),
        pts: `${(cx - topHalf).toFixed(1)},${y1.toFixed(1)} ${(cx + topHalf).toFixed(1)},${y1.toFixed(1)} ${(cx + botHalf).toFixed(1)},${y2.toFixed(1)} ${(cx - botHalf).toFixed(1)},${y2.toFixed(1)}`,
        midY: (y1 + y2) / 2,
      }
    })

    return (
      <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className='block h-auto w-full'
          role='img'
          aria-label={title || 'Conversion funnel'}
        >
          {bands.map((b) => (
            <g
              key={b.idx}
              opacity={hovered !== null && hovered !== b.idx ? 0.45 : 1}
              onMouseEnter={() => setHovered(b.idx)}
              onMouseLeave={() => setHovered(null)}
              className='transition-opacity'
            >
              <polygon
                points={b.pts}
                fill={b.color}
                stroke='var(--aurora-panel)'
                strokeWidth={1.5}
              />
              <text
                x={cx}
                y={b.midY + 4}
                textAnchor='middle'
                fontSize={11}
                fontWeight={700}
                fill='#ffffff'
              >
                {b.label} ({b.sharePct.toFixed(0)}%)
              </text>
            </g>
          ))}
        </svg>
        <div className='flex flex-wrap gap-2'>
          {bands.map((b) => (
            <span
              key={b.idx}
              className='inline-flex items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-0.5 text-[11px] text-[var(--aurora-text2)]'
            >
              <span className='size-2 rounded-full' style={{ background: b.color }} />
              <span className='font-medium text-[var(--aurora-text)]'>{b.label}</span>
              {b.hasValue ? <span>{compact(b.value)}</span> : null}
            </span>
          ))}
        </div>
      </AtomCard>
    )
  }

  const W = 520
  const stepH = 44
  const padT = 10
  const padB = 10
  const H = padT + padB + steps.length * stepH
  const padL = 74
  const padR = 74
  const drawW = W - padL - padR
  const cx = padL + drawW / 2

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className='block h-auto w-full'
        role='img'
        aria-label={title || 'Conversion funnel'}
      >
        {steps.map((step, i) => {
          const currRatio = Math.max(0.24, step.value / maxVal)
          const nextStep = steps[i + 1]
          const nextRatio = nextStep
            ? Math.max(0.2, nextStep.value / maxVal)
            : Math.max(0.2, currRatio * 0.88)
          const y1 = padT + i * stepH
          const y2 = y1 + stepH - 8
          const half1 = (currRatio * drawW) / 2
          const half2 = (nextRatio * drawW) / 2
          const pts = `${(cx - half1).toFixed(1)},${y1.toFixed(1)} ${(cx + half1).toFixed(1)},${y1.toFixed(1)} ${(cx + half2).toFixed(1)},${y2.toFixed(1)} ${(cx - half2).toFixed(1)},${y2.toFixed(1)}`
          const fill = seriesColor(i)
          const retention = firstVal > 0 ? Math.round((step.value / firstVal) * 100) : 100
          const prevVal = i > 0 ? steps[i - 1].value : step.value
          const dropPct =
            i > 0 && prevVal > 0 ? Math.round(((prevVal - step.value) / prevVal) * 100) : 0

          return (
            <g
              key={i}
              opacity={hovered !== null && hovered !== i ? 0.5 : 1}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className='transition-opacity'
            >
              <polygon points={pts} fill={fill} fillOpacity={0.86} stroke={fill} strokeWidth={1} />
              <text
                x={cx}
                y={(y1 + y2) / 2 + 4}
                textAnchor='middle'
                fontSize={12}
                fontWeight={700}
                fill='#ffffff'
              >
                {step.label}
                {step.hasValue ? ` · ${compact(step.value)}` : ''}
              </text>
              {step.hasValue ? (
                <text
                  x={cx + half1 + 8}
                  y={(y1 + y2) / 2 + 4}
                  textAnchor='start'
                  fontSize={11}
                  fontWeight={600}
                  fill='var(--aurora-text2)'
                >
                  {retention}%
                </text>
              ) : null}
              {i > 0 && dropPct > 0 && step.hasValue ? (
                <text
                  x={cx - half1 - 8}
                  y={(y1 + y2) / 2 + 4}
                  textAnchor='end'
                  fontSize={11}
                  fontWeight={600}
                  fill='var(--aurora-bad-text)'
                >
                  -{dropPct}%
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>

      {num(props.version, 1) > 1 ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>
          Rendered using conversion_funnel v1 layout.
        </div>
      ) : null}
    </AtomCard>
  )
}
