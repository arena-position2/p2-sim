'use client'

import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { AtomCard, type AtomProps, Eyebrow, Pill, pick, text } from '../shared'

export default function MetricDelta({ props }: AtomProps<'metric_delta'>) {
  const label = pick(props, 'label', 'title') || 'Metric'
  const currentValue = pick(props, 'current_value', 'value') || '—'
  const deltaValue = pick(props, 'delta_value', 'delta')
  const unit = text(props.unit).trim()
  const period = pick(props, 'previous_period_label', 'comparison_period')

  const rawType = text(props.delta_type).trim().toLowerCase()
  const deltaType =
    rawType === 'increase' || rawType === 'decrease' || rawType === 'no_change'
      ? rawType
      : deltaValue.trim().startsWith('-')
        ? 'decrease'
        : deltaValue.trim() === '0' || deltaValue.trim() === '0%'
          ? 'no_change'
          : 'increase'

  const tone = deltaType === 'increase' ? 'success' : deltaType === 'decrease' ? 'error' : 'neutral'

  return (
    <AtomCard>
      <Eyebrow>{label}</Eyebrow>
      <div className='mt-1 flex flex-wrap items-baseline gap-1.5'>
        <span className='font-bold text-[28px] text-[var(--aurora-text)] leading-tight tracking-[-0.03em]'>
          {currentValue}
        </span>
        {unit ? (
          <span className='font-medium text-[13px] text-[var(--aurora-text3)]'>{unit}</span>
        ) : null}
      </div>

      <div className='mt-2.5 flex flex-wrap items-center gap-2'>
        {deltaValue ? (
          <Pill tone={tone} className='text-[12px]'>
            {deltaType === 'increase' ? (
              <TrendingUp aria-hidden className='size-3.5' />
            ) : deltaType === 'decrease' ? (
              <TrendingDown aria-hidden className='size-3.5' />
            ) : (
              <Minus aria-hidden className='size-3.5' />
            )}
            <span>{deltaValue}</span>
          </Pill>
        ) : null}
        {period ? <span className='text-[12px] text-[var(--aurora-text3)]'>{period}</span> : null}
      </div>
    </AtomCard>
  )
}
