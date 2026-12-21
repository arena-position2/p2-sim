'use client'

import { Fragment } from 'react'
import { ArrowRight } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, Pill, pick, toneOf } from '../shared'

export default function Pipeline({ props }: AtomProps<'pipeline'>) {
  const steps = itemsOf(props, 'steps')
  if (!steps.length) {
    return <EmptyNote>No pipeline steps configured.</EmptyNote>
  }

  return (
    <AtomCard bodyClassName='overflow-x-auto'>
      <ol className='flex flex-wrap items-center gap-2'>
        {steps.map((step, index) => {
          const title = pick(step, 'title', 'label', 'name') || `Step ${index + 1}`
          const body = pick(step, 'body', 'description', 'detail', 'text')
          const status = pick(step, 'status', 'state')

          return (
            <Fragment key={index}>
              <li className='flex min-w-0 items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2'>
                <span className='inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-selected)] font-bold font-mono text-[11px] text-[var(--aurora-accent)]'>
                  {index + 1}
                </span>
                <div className='min-w-0'>
                  <div className='flex items-center gap-2'>
                    <span className='font-mono font-semibold text-[12px] text-[var(--aurora-text)]'>
                      {title}
                    </span>
                    {status ? <Pill tone={toneOf(status)}>{status}</Pill> : null}
                  </div>
                  {body ? (
                    <div className='mt-0.5 text-[11px] text-[var(--aurora-text2)]'>{body}</div>
                  ) : null}
                </div>
              </li>
              {index < steps.length - 1 ? (
                <ArrowRight aria-hidden className='size-4 shrink-0 text-[var(--aurora-text3)]' />
              ) : null}
            </Fragment>
          )
        })}
      </ol>
    </AtomCard>
  )
}
