'use client'

import { KeyRound } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, isRec, list, pick, Rich, rec, text } from '../shared'

export default function KeyTakeaways({ props }: AtomProps<'key_takeaways'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading') || 'Key takeaways'
  const rawPoints = list(props.points ?? raw.items)
  const points = rawPoints
    .map((item) =>
      isRec(item) ? pick(item, 'text', 'body', 'label', 'title', 'description') : text(item)
    )
    .filter(Boolean)

  if (!points.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No takeaways listed.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      className='border-l-4 border-l-[var(--aurora-accent)]'
      style={{ background: 'color-mix(in srgb, var(--aurora-accent) 5%, var(--aurora-card))' }}
      title={
        <span className='inline-flex items-center gap-2'>
          <KeyRound aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{title}</span>
        </span>
      }
    >
      <ul className='flex flex-col gap-2.5'>
        {points.map((point, index) => (
          <li
            key={index}
            className='flex items-start gap-2.5 text-[14px] text-[var(--aurora-text)] leading-relaxed'
          >
            <span
              aria-hidden
              className='mt-2 size-1.5 shrink-0 rounded-full bg-[var(--aurora-accent)]'
            />
            <div className='min-w-0 flex-1'>
              <Rich
                value={point}
                className='text-[14px] text-[var(--aurora-text)] leading-relaxed'
              />
            </div>
          </li>
        ))}
      </ul>
    </AtomCard>
  )
}
