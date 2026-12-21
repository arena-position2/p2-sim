'use client'

import { BookOpen, Bug, CheckSquare, CornerDownRight, Zap } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  EmptyNote,
  list,
  Pill,
  pick,
  rec,
  records,
  text,
} from '../shared'

const PRIORITY_DOT: Record<string, string> = {
  highest: 'bg-[var(--aurora-bad-text)]',
  high: 'bg-[#fb923c]',
  medium: 'bg-[var(--aurora-warn-text)]',
  low: 'bg-[var(--aurora-c2)]',
  lowest: 'bg-[var(--aurora-text3)]',
}

function IssueTypeIcon({ type }: { type: string }) {
  const lower = type.toLowerCase()
  if (lower === 'bug')
    return <Bug aria-hidden className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-bad-text)]' />
  if (lower === 'story')
    return <BookOpen aria-hidden className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-done)]' />
  if (lower === 'epic')
    return <Zap aria-hidden className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-accent)]' />
  if (lower === 'subtask')
    return (
      <CornerDownRight aria-hidden className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-c2)]' />
    )
  return <CheckSquare aria-hidden className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-c2)]' />
}

export default function SprintBoard({ props, emit }: AtomProps<'sprint_board'>) {
  const raw = rec(props)
  const sprintName = pick(raw, 'sprint_name', 'title', 'name')
  const columns = records(props.columns).slice(0, 20)

  if (!columns.length) {
    return (
      <AtomCard title={sprintName || undefined}>
        <EmptyNote>No sprint columns to display.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={sprintName || undefined}>
      <div className='flex min-w-0 max-w-full gap-3 overflow-x-auto pb-1'>
        {columns.map((col, colIndex) => {
          const colName = pick(col, 'name', 'title', 'label') || `Column ${colIndex + 1}`
          const items = records(col.items ?? col.cards).slice(0, 50)
          return (
            <div
              key={`${colName}-${colIndex}`}
              className='flex min-w-[210px] flex-1 flex-col gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3'
            >
              <div className='mb-1 flex items-center justify-between gap-2'>
                <span className='truncate font-bold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                  {colName}
                </span>
                <Pill tone='neutral'>{items.length}</Pill>
              </div>

              {items.length ? (
                items.map((item, itemIndex) => {
                  const summary =
                    pick(item, 'summary', 'title', 'label', 'name') || 'Untitled issue'
                  const key = pick(item, 'key', 'id')
                  const type = text(item.type, 'task')
                  const priority = text(item.priority).toLowerCase()
                  const dotClass = PRIORITY_DOT[priority] ?? 'bg-[var(--aurora-line2)]'
                  const assignee = text(item.assignee)
                  const labels = list(item.labels)
                    .map((l) => text(l))
                    .filter(Boolean)
                    .slice(0, 6)

                  return (
                    <button
                      key={`${key || itemIndex}-${itemIndex}`}
                      type='button'
                      onClick={() => emit('press')}
                      className='flex w-full cursor-pointer items-start gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-2.5 text-left transition-colors hover:border-[var(--aurora-line2)] hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                    >
                      <IssueTypeIcon type={type} />
                      <div className='min-w-0 flex-1'>
                        <div className='font-medium text-[13px] text-[var(--aurora-text)] leading-snug'>
                          {summary}
                        </div>
                        <div className='mt-1.5 flex items-center gap-2'>
                          {key ? (
                            <span className='font-mono font-semibold text-[11px] text-[var(--aurora-accent)]'>
                              {key}
                            </span>
                          ) : null}
                          {priority ? (
                            <span
                              title={`Priority: ${priority}`}
                              aria-label={`Priority ${priority}`}
                              className={`size-2 shrink-0 rounded-full ${dotClass}`}
                            />
                          ) : null}
                        </div>
                        {labels.length ? (
                          <div className='mt-1.5 flex flex-wrap gap-1'>
                            {labels.map((lbl, li) => (
                              <Pill key={li} tone='accent'>
                                {lbl}
                              </Pill>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      {assignee ? <Avatar name={assignee} size={22} /> : null}
                    </button>
                  )
                })
              ) : (
                <div className='rounded-lg border border-[var(--aurora-line)] border-dashed px-2.5 py-4 text-center text-[12px] text-[var(--aurora-text3)]'>
                  No issues
                </div>
              )}
            </div>
          )
        })}
      </div>
    </AtomCard>
  )
}
