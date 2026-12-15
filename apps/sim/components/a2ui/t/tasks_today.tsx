'use client'

import { Calendar, Check, CheckSquare } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  EmptyNote,
  num,
  Pill,
  pick,
  rec,
  records,
  text,
  useAtomValue,
} from '../shared'

function itemKey(item: Record<string, unknown>, index: number): string {
  return pick(item, 'id') || `today-${index}`
}

export default function TasksToday({ props, bindings, emit }: AtomProps<'tasks_today'>) {
  const raw = rec(props)
  const title = text(props.title, "Today's Tasks")
  const listName = text(props.list_name)
  const maxResults = clamp(num(props.max_results, 10), 1, 100)
  const allItems = records(props.items ?? raw.tasks).slice(0, maxResults)

  const initialDone = allItems
    .map((item, index) => {
      const done =
        bool(item.completed) || bool(item.done) || text(item.status).toLowerCase() === 'completed'
      return done ? itemKey(item, index) : null
    })
    .filter((id): id is string => id !== null)

  const [doneIds, setDoneIds] = useAtomValue<string[]>(
    Array.isArray(raw.value)
      ? raw.value.filter((v): v is string => typeof v === 'string')
      : undefined,
    bindings?.value,
    initialDone
  )

  const doneSet = new Set(doneIds)
  const remaining = allItems.filter((item, i) => !doneSet.has(itemKey(item, i))).length

  const toggleItem = (id: string) => {
    const next = new Set(doneSet)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setDoneIds(Array.from(next))
    emit('change')
  }

  return (
    <AtomCard
      eyebrow={listName || undefined}
      title={
        <span className='inline-flex items-center gap-2'>
          <CheckSquare className='size-4 text-[var(--aurora-accent)]' />
          <span>{title}</span>
        </span>
      }
      actions={
        allItems.length ? (
          <Pill tone={remaining === 0 ? 'success' : 'info'}>
            {remaining === 0 ? 'All done' : `${remaining} left`}
          </Pill>
        ) : null
      }
    >
      {!allItems.length ? (
        <EmptyNote>No tasks for today.</EmptyNote>
      ) : (
        <ul className='flex flex-col gap-1.5'>
          {allItems.map((item, index) => {
            const id = itemKey(item, index)
            const label = pick(item, 'title', 'text', 'label', 'name')
            if (!label) return null
            const isDone = doneSet.has(id)
            const notes = pick(item, 'notes', 'description', 'subtitle')
            const due = pick(item, 'due', 'due_date', 'time')

            return (
              <li
                key={id}
                className='flex items-start justify-between gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]/60 px-3 py-2.5 transition-colors hover:bg-[var(--aurora-glass2)]'
              >
                <button
                  type='button'
                  role='checkbox'
                  aria-checked={isDone}
                  onClick={() => toggleItem(id)}
                  className='flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                >
                  <span
                    aria-hidden
                    className={`mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isDone
                        ? 'border-[var(--aurora-done)] bg-[var(--aurora-done)] text-white'
                        : 'border-[var(--aurora-line2)] bg-[var(--aurora-panel)] text-transparent'
                    }`}
                  >
                    <Check className='size-3' strokeWidth={3} />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <div
                      className={`font-medium text-[13.5px] ${
                        isDone
                          ? 'text-[var(--aurora-text3)] line-through'
                          : 'text-[var(--aurora-text)]'
                      }`}
                    >
                      {label}
                    </div>
                    {notes ? (
                      <div className='mt-0.5 text-[12px] text-[var(--aurora-text3)]'>{notes}</div>
                    ) : null}
                  </div>
                </button>

                {due ? (
                  <span className='inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--aurora-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--aurora-text3)]'>
                    <Calendar aria-hidden className='size-3' />
                    {due}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
