'use client'

import { ArrowRight } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, itemsOf, pick, safeUrl, text } from '../shared'

export default function NextStepStrip({ props, emit }: AtomProps<'next_step_strip'>) {
  const steps = itemsOf(props, 'steps')
  const accent = color(props.accent)

  if (!steps.length) {
    return (
      <AtomCard>
        <EmptyNote>No next steps provided</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard className='!p-0 overflow-hidden'>
      <ol className='grid grid-cols-1 divide-y divide-[var(--aurora-line)] sm:grid-cols-2 sm:divide-y-0 lg:flex lg:divide-x lg:divide-y-0'>
        {steps.slice(0, 12).map((step, index) => {
          const number = text(step.number) || String(index + 1)
          const label = pick(step, 'label', 'title', 'name')
          const detail = pick(step, 'detail', 'action', 'description', 'body')
          const href = safeUrl(step.url ?? step.href)

          return (
            <li
              key={index}
              className='flex min-w-0 flex-1 flex-col justify-between gap-2 p-4 sm:border-[var(--aurora-line)] sm:border-r sm:border-b lg:border-0'
            >
              <div>
                <div
                  className='mb-1.5 font-black font-mono text-[20px] leading-none tracking-tight'
                  style={{ color: accent }}
                >
                  {number}
                </div>
                {label ? (
                  <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>{label}</div>
                ) : null}
                {detail ? (
                  <p className='mt-1 text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
                    {detail}
                  </p>
                ) : null}
              </div>

              {href && href !== '#' ? (
                <a
                  href={href}
                  {...(/^https:/i.test(href)
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  onClick={() => emit('press')}
                  className='mt-1 inline-flex w-fit items-center gap-1 font-semibold text-[12px] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  style={{ color: accent }}
                >
                  <span>Open</span>
                  <ArrowRight aria-hidden className='size-3.5' />
                </a>
              ) : null}
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
