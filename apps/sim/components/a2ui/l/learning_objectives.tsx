'use client'

import { CheckCircle2, Target } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, isRec, list, pick, Rich, rec, text } from '../shared'

export default function LearningObjectives({ props }: AtomProps<'learning_objectives'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading') || "What you'll learn"
  const objectives = list(props.objectives ?? raw.items)
    .map((item) => (isRec(item) ? pick(item, 'text', 'label', 'title', 'description') : text(item)))
    .filter(Boolean)

  if (!objectives.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No learning objectives specified.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Target aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{title}</span>
        </span>
      }
      style={{ background: 'color-mix(in srgb, var(--aurora-c2) 5%, var(--aurora-card))' }}
    >
      <ul className='flex flex-col gap-2.5'>
        {objectives.map((objective, index) => (
          <li
            key={index}
            className='flex items-start gap-2.5 text-[14px] text-[var(--aurora-text)] leading-relaxed'
          >
            <CheckCircle2
              aria-hidden
              className='mt-1 size-4 shrink-0 text-[var(--aurora-accent)]'
            />
            <div className='min-w-0 flex-1'>
              <Rich
                value={objective}
                className='text-[14px] text-[var(--aurora-text)] leading-relaxed'
              />
            </div>
          </li>
        ))}
      </ul>
    </AtomCard>
  )
}
