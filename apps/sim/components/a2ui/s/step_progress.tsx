'use client'

import { Check } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, color, num, pick, records } from '../shared'

export default function StepProgress({ props }: AtomProps<'step_progress'>) {
  const steps = records(props.steps)
  if (!steps.length) return null

  const currentIdx = clamp(Math.floor(num(props.current, 1)) - 1, 0, steps.length)
  const accent = color(props.accent)

  return (
    <AtomCard as='nav' bodyClassName='overflow-x-auto'>
      <ol aria-label='Step progress' className='flex min-w-0 items-start'>
        {steps.map((step, index) => {
          const done = index < currentIdx
          const active = index === currentIdx
          const label = pick(step, 'label', 'title', 'name') || `Step ${index + 1}`
          const isLast = index === steps.length - 1

          return (
            <li
              key={index}
              aria-current={active ? 'step' : undefined}
              className='flex min-w-[72px] flex-1 flex-col items-center'
            >
              <div className='flex w-full items-center'>
                <div
                  className='h-0.5 flex-1'
                  style={{
                    background:
                      index === 0 ? 'transparent' : done || active ? accent : 'var(--aurora-line2)',
                  }}
                />
                <div
                  className='flex size-7 shrink-0 items-center justify-center rounded-full font-bold text-[12px] transition-colors'
                  style={
                    done || active
                      ? {
                          background: accent,
                          color: '#ffffff',
                          boxShadow: active
                            ? `0 0 0 4px color-mix(in srgb, ${accent} 25%, transparent)`
                            : undefined,
                        }
                      : {
                          background: 'var(--aurora-glass2)',
                          color: 'var(--aurora-text3)',
                          border: '1px solid var(--aurora-line2)',
                        }
                  }
                >
                  {done ? <Check className='size-3.5' aria-hidden /> : index + 1}
                </div>
                <div
                  className='h-0.5 flex-1'
                  style={{
                    background: isLast ? 'transparent' : done ? accent : 'var(--aurora-line2)',
                  }}
                />
              </div>

              <span
                className={`mt-2 px-1 text-center text-[11px] leading-tight ${
                  active
                    ? 'font-semibold text-[var(--aurora-text)]'
                    : done
                      ? 'font-medium text-[var(--aurora-text2)]'
                      : 'font-medium text-[var(--aurora-text3)]'
                }`}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
