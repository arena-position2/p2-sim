'use client'

import { useState } from 'react'
import { Check, ClipboardList } from 'lucide-react'
import { AtomCard, type AtomProps, bool, EmptyNote, itemsOf, Pill, pick, Rich } from '../shared'

export default function PrerequisiteChecklist({
  props,
  emit,
}: AtomProps<'prerequisite_checklist'>) {
  const title = pick(props, 'title', 'heading') || 'Prerequisites'
  const items = itemsOf(props, 'items', 'prerequisites', 'requirements')
  const [checked, setChecked] = useState<Record<number, boolean>>({})

  if (!items.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No prerequisites listed.</EmptyNote>
      </AtomCard>
    )
  }

  const isDone = (idx: number) =>
    Object.hasOwn(checked, idx)
      ? checked[idx]
      : bool(items[idx]?.done ?? items[idx]?.checked, false)

  const doneCount = items.reduce((sum, _, idx) => sum + (isDone(idx) ? 1 : 0), 0)

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <ClipboardList className='size-4 shrink-0 text-[var(--aurora-warn-text)]' aria-hidden />
          <span>{title}</span>
        </span>
      }
      actions={
        <Pill tone={doneCount === items.length ? 'success' : 'warning'}>
          {doneCount}/{items.length} ready
        </Pill>
      }
      bodyClassName='flex flex-col gap-1.5'
    >
      <ul className='flex flex-col gap-1.5'>
        {items.map((item, idx) => {
          const label = pick(item, 'text', 'label', 'title', 'name', 'description')
          const done = isDone(idx)
          return (
            <li key={idx}>
              <button
                type='button'
                role='checkbox'
                aria-checked={done}
                onClick={() => {
                  setChecked((prev) => ({ ...prev, [idx]: !done }))
                  emit('change')
                }}
                className='flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <span
                  aria-hidden
                  className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    done
                      ? 'border-[var(--aurora-done)] bg-[var(--aurora-done)] text-white'
                      : 'border-[var(--aurora-line2)] bg-[var(--aurora-card)]'
                  }`}
                >
                  {done ? <Check className='size-3' /> : null}
                </span>
                <span
                  className={`min-w-0 flex-1 text-[13px] leading-relaxed ${
                    done ? 'text-[var(--aurora-text3)] line-through' : 'text-[var(--aurora-text)]'
                  }`}
                >
                  <Rich value={label} className='text-inherit [&>p]:m-0' />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </AtomCard>
  )
}
