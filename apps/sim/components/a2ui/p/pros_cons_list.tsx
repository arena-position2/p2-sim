'use client'

import { Check, X } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, list, pick, text } from '../shared'

export default function ProsConsList({ props }: AtomProps<'pros_cons_list'>) {
  const subject = pick(props, 'subject', 'title', 'name')
  const pros = list(props.pros)
    .map((item) => text(item))
    .filter(Boolean)
  const cons = list(props.cons)
    .map((item) => text(item))
    .filter(Boolean)

  if (!pros.length && !cons.length) {
    return (
      <AtomCard title={subject || undefined}>
        <EmptyNote>No pros or cons listed.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={subject || undefined} bodyClassName='grid grid-cols-1 gap-3 sm:grid-cols-2'>
      <div className='rounded-xl border border-[var(--aurora-done)]/25 bg-[var(--aurora-done-bg)] p-3.5'>
        <div className='mb-2.5 font-bold text-[11px] text-[var(--aurora-done)] uppercase tracking-[0.08em]'>
          Pros
        </div>
        {pros.length ? (
          <ul className='flex flex-col gap-2 text-[13px] text-[var(--aurora-text)]'>
            {pros.map((item, index) => (
              <li key={index} className='flex items-start gap-2'>
                <Check className='mt-0.5 size-4 shrink-0 text-[var(--aurora-done)]' aria-hidden />
                <span className='min-w-0 break-words'>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-[12px] text-[var(--aurora-text3)]'>None listed</p>
        )}
      </div>

      <div className='rounded-xl border border-[var(--aurora-bad-text)]/25 bg-[var(--aurora-bad-bg)] p-3.5'>
        <div className='mb-2.5 font-bold text-[11px] text-[var(--aurora-bad-text)] uppercase tracking-[0.08em]'>
          Cons
        </div>
        {cons.length ? (
          <ul className='flex flex-col gap-2 text-[13px] text-[var(--aurora-text)]'>
            {cons.map((item, index) => (
              <li key={index} className='flex items-start gap-2'>
                <X className='mt-0.5 size-4 shrink-0 text-[var(--aurora-bad-text)]' aria-hidden />
                <span className='min-w-0 break-words'>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-[12px] text-[var(--aurora-text3)]'>None listed</p>
        )}
      </div>
    </AtomCard>
  )
}
