'use client'

import { Check } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, num } from '../shared'

export default function ProgressCheckpoint({ props }: AtomProps<'progress_checkpoint'>) {
  const total = Math.max(1, Math.round(num(props.total_steps, 1)))
  const current = clamp(Math.round(num(props.current_step, 1)), 0, total)
  const pct = Math.round((current / total) * 100)
  const visibleDots = Math.min(total, 20)

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        {Array.from({ length: visibleDots }, (_, index) => {
          const stepNum = index + 1
          const isCompleted = stepNum < current
          const isCurrent = stepNum === current
          return (
            <div
              key={stepNum}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex size-7 shrink-0 items-center justify-center rounded-full font-bold text-[12px] transition-colors ${
                isCompleted
                  ? 'bg-[var(--aurora-accent)] text-white'
                  : isCurrent
                    ? 'border-2 border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                    : 'border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]'
              }`}
            >
              {isCompleted ? <Check className='size-3.5' aria-hidden /> : stepNum}
            </div>
          )
        })}
        {total > visibleDots ? (
          <span className='text-[12px] text-[var(--aurora-text3)]'>+{total - visibleDots}</span>
        ) : null}
      </div>

      <div
        role='progressbar'
        aria-label={`Step ${current} of ${total}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        className='h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
      >
        <div
          className='h-full rounded-full bg-[image:var(--aurora-grad-primary)] transition-[width] duration-500 ease-out'
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className='flex items-center justify-between text-[12px] text-[var(--aurora-text2)]'>
        <span>
          Step <strong className='font-semibold text-[var(--aurora-text)]'>{current}</strong> of{' '}
          {total}
        </span>
        <span className='font-mono font-semibold text-[var(--aurora-accent)]'>{pct}%</span>
      </div>
    </AtomCard>
  )
}
