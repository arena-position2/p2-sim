'use client'

import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  itemsOf,
  Meter,
  Pill,
  pick,
  safeUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function OnboardingStepper({ props, emit }: AtomProps<'onboarding_stepper'>) {
  const title = text(props.title) || 'Get Started'
  const accent = color(props.accent)
  const steps = itemsOf(props, 'steps')

  const [completed, setCompleted] = useState<Set<number>>(() => {
    const initial = new Set<number>()
    steps.forEach((step, idx) => {
      if (bool(step.completed, false)) initial.add(idx)
    })
    return initial
  })

  if (!steps.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No onboarding steps</EmptyNote>
      </AtomCard>
    )
  }

  const doneCount = completed.size
  const pct = (doneCount / steps.length) * 100

  const toggleStep = (index: number) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
    emit('change')
  }

  return (
    <AtomCard
      eyebrow='Onboarding'
      title={title}
      actions={
        <Pill tone={doneCount === steps.length ? 'success' : 'accent'}>
          {doneCount} / {steps.length} complete
        </Pill>
      }
      bodyClassName='flex flex-col gap-4'
    >
      <Meter
        value={pct}
        color={doneCount === steps.length ? 'var(--aurora-done)' : accent}
        label='Onboarding progress'
      />

      <ol className='flex flex-col'>
        {steps.map((step, index) => {
          const isDone = completed.has(index)
          const stepTitle = pick(step, 'label', 'name', 'title') || `Step ${index + 1}`
          const desc = pick(step, 'description', 'body', 'text')
          const icon = text(step.icon)
          const actionLabel = text(step.action_label) || 'Mark complete'
          const actionUrl = safeUrl(step.action_url ?? step.url)

          return (
            <li key={index} className='flex gap-3.5 pb-5 last:pb-0'>
              <div className='flex flex-col items-center'>
                <div
                  className='flex size-8 shrink-0 items-center justify-center rounded-full border-2 font-bold text-[12px] transition-colors'
                  style={
                    isDone
                      ? {
                          borderColor: 'var(--aurora-done)',
                          background: 'var(--aurora-done-bg)',
                          color: 'var(--aurora-done)',
                        }
                      : {
                          borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`,
                          background: `color-mix(in srgb, ${accent} 10%, transparent)`,
                          color: accent,
                        }
                  }
                >
                  {isDone ? (
                    <Check aria-hidden className='size-4' />
                  ) : icon ? (
                    <AtomIcon name={icon} size={15} />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < steps.length - 1 ? (
                  <span
                    className='mt-1.5 w-px flex-1'
                    style={{
                      background: isDone ? 'var(--aurora-done)' : 'var(--aurora-line2)',
                    }}
                  />
                ) : null}
              </div>

              <div className='min-w-0 flex-1 pb-1'>
                <div
                  className={`font-semibold text-[14px] ${
                    isDone ? 'text-[var(--aurora-text2)] line-through' : 'text-[var(--aurora-text)]'
                  }`}
                >
                  {stepTitle}
                </div>
                {desc ? (
                  <p className='mt-0.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
                    {desc}
                  </p>
                ) : null}
                <div className='mt-2.5 flex flex-wrap items-center gap-2'>
                  <button
                    type='button'
                    aria-pressed={isDone}
                    onClick={() => toggleStep(index)}
                    className={
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ' +
                      (isDone
                        ? 'border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                        : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)]')
                    }
                  >
                    {isDone ? (
                      <>
                        <Check aria-hidden className='size-3.5' />
                        <span>Done</span>
                      </>
                    ) : (
                      <span>{actionLabel}</span>
                    )}
                  </button>
                  {actionUrl && actionUrl !== '#' ? (
                    <a
                      href={actionUrl}
                      {...(/^https:/i.test(actionUrl)
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      onClick={() => emit('press')}
                      className='inline-flex items-center gap-1 font-semibold text-[12px] hover:underline'
                      style={{ color: accent }}
                    >
                      <span>Open</span>
                      <ArrowRight aria-hidden className='size-3.5' />
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
