'use client'

import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { AtomCard, type AtomProps, bool, isRec, num, Pill, pick, text } from '../shared'

function formatNumber(val: number): string {
  if (Number.isInteger(val)) return val.toLocaleString('en-US')
  return Number(val.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 })
}

export default function MetricComparisonCard({ props }: AtomProps<'metric_comparison_card'>) {
  const label = pick(props, 'label', 'title') || 'Metric'

  const baselineObj = isRec(props.baseline) ? props.baseline : null
  const compObj = isRec(props.comparison) ? props.comparison : null

  let prevLabel = 'Previous'
  let currLabel = 'Current'
  let prevVal = num(props.previous, 0)
  let currVal = num(props.value, 0)
  let prevUnit = text(props.unit)
  let currUnit = text(props.unit)
  let higherBetter = !bool(props.lower_is_better, true)

  if (baselineObj || compObj) {
    prevLabel = baselineObj ? pick(baselineObj, 'label', 'title') || 'Baseline' : 'Baseline'
    currLabel = compObj ? pick(compObj, 'label', 'title') || 'Comparison' : 'Comparison'
    prevVal = baselineObj ? num(baselineObj.value, 0) : 0
    currVal = compObj ? num(compObj.value, 0) : 0
    prevUnit = baselineObj ? text(baselineObj.unit) : ''
    currUnit = compObj ? text(compObj.unit) : ''
    higherBetter = bool(props.higher_is_better, true)
  }

  const deltaPct = prevVal !== 0 ? ((currVal - prevVal) / Math.abs(prevVal)) * 100 : 0
  const isFlat = Math.abs(deltaPct) < 0.05
  const isUp = currVal >= prevVal
  const isBetter = higherBetter ? currVal >= prevVal : currVal <= prevVal
  const tone = isFlat ? 'neutral' : isBetter ? 'success' : 'error'
  const sign = deltaPct > 0 ? '+' : deltaPct < 0 ? '-' : ''
  const deltaText = `${sign}${Math.abs(deltaPct).toFixed(1)}%`

  return (
    <AtomCard title={label}>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div className='min-w-0 flex-1'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            {prevLabel}
          </div>
          <div className='mt-1 flex items-baseline gap-1 font-bold font-mono text-[22px] text-[var(--aurora-text2)] tracking-[-0.02em]'>
            <span>{formatNumber(prevVal)}</span>
            {prevUnit ? (
              <span className='font-medium text-[12px] text-[var(--aurora-text3)]'>{prevUnit}</span>
            ) : null}
          </div>
        </div>

        <Pill tone={tone} className='px-3 py-1 text-[12px]'>
          {isFlat ? (
            <Minus aria-hidden className='size-3.5' />
          ) : isUp ? (
            <TrendingUp aria-hidden className='size-3.5' />
          ) : (
            <TrendingDown aria-hidden className='size-3.5' />
          )}
          <span className='font-mono'>{deltaText}</span>
        </Pill>

        <div className='min-w-0 flex-1 sm:text-right'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            {currLabel}
          </div>
          <div className='mt-1 flex items-baseline gap-1 font-bold font-mono text-[26px] text-[var(--aurora-text)] tracking-[-0.03em] sm:justify-end'>
            <span>{formatNumber(currVal)}</span>
            {currUnit ? (
              <span className='font-medium text-[12px] text-[var(--aurora-text3)]'>{currUnit}</span>
            ) : null}
          </div>
        </div>
      </div>
    </AtomCard>
  )
}
