'use client'

import { useState } from 'react'
import { CheckCircle2, Circle, RefreshCw } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  cnTab,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  Rich,
  type Tone,
  text,
  useAtomValue,
} from '../shared'

type ActionStatus = 'open' | 'in_progress' | 'done'

function normalizeStatus(value: unknown): ActionStatus {
  const s = text(value)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  if (s === 'done' || s === 'completed' || s === 'complete' || s === 'closed') return 'done'
  if (s === 'in_progress' || s === 'doing' || s === 'active' || s === 'working')
    return 'in_progress'
  return 'open'
}

const NEXT_STATUS: Record<ActionStatus, ActionStatus> = {
  open: 'in_progress',
  in_progress: 'done',
  done: 'open',
}

const STATUS_META: Record<ActionStatus, { label: string; tone: Tone }> = {
  open: { label: 'Open', tone: 'neutral' },
  in_progress: { label: 'In progress', tone: 'info' },
  done: { label: 'Done', tone: 'success' },
}

function StatusIcon({ status }: { status: ActionStatus }) {
  if (status === 'done') return <CheckCircle2 className='size-3.5 shrink-0' />
  if (status === 'in_progress') return <RefreshCw className='size-3.5 shrink-0' />
  return <Circle className='size-3.5 shrink-0' />
}

export default function ActionItems({ props, bindings, emit }: AtomProps<'action_items'>) {
  const rawItems = itemsOf(props, 'items')
  const title = text(props.title)
  const [overrides, setOverrides] = useState<Record<number, ActionStatus>>({})
  const [filterValue, setFilterValue] = useAtomValue<string>(
    text(props.filter) || undefined,
    bindings?.filter,
    'all'
  )
  const filter: 'all' | ActionStatus = filterValue === 'all' ? 'all' : normalizeStatus(filterValue)
  const setFilter = (key: 'all' | ActionStatus) => {
    setFilterValue(key)
    emit('change')
  }

  const items = rawItems.map((item, index) => ({
    index,
    action: pick(item, 'action', 'title', 'label', 'text', 'description'),
    owner: pick(item, 'owner', 'assignee', 'who'),
    due: pick(item, 'due', 'due_date', 'deadline', 'date'),
    status: overrides[index] ?? normalizeStatus(item.status),
  }))

  const doneCount = items.filter((item) => item.status === 'done').length
  const visible = filter === 'all' ? items : items.filter((item) => item.status === filter)

  const cycleStatus = (index: number, current: ActionStatus) => {
    setOverrides((prev) => ({ ...prev, [index]: NEXT_STATUS[current] }))
    emit('change')
  }

  return (
    <AtomCard
      title={title || undefined}
      actions={
        items.length > 0 ? (
          <Pill tone={doneCount === items.length ? 'success' : 'neutral'}>
            {doneCount}/{items.length} done
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3'
    >
      {items.length === 0 ? (
        <EmptyNote>No action items.</EmptyNote>
      ) : (
        <>
          {items.length > 2 ? (
            <div className='flex flex-wrap gap-1.5' role='tablist' aria-label='Filter action items'>
              {(['all', 'open', 'in_progress', 'done'] as const).map((key) => (
                <button
                  key={key}
                  type='button'
                  role='tab'
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={cnTab(filter === key)}
                >
                  {key === 'all' ? 'All' : STATUS_META[key].label}
                </button>
              ))}
            </div>
          ) : null}
          <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
            <table className='w-full border-collapse text-left'>
              <thead>
                <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                  <th className='px-3.5 py-2.5'>Action</th>
                  <th className='whitespace-nowrap px-3.5 py-2.5'>Owner</th>
                  <th className='whitespace-nowrap px-3.5 py-2.5'>Due</th>
                  <th className='whitespace-nowrap px-3.5 py-2.5 text-right'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[var(--aurora-line)]'>
                {visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className='px-3.5 py-6 text-center text-[13px] text-[var(--aurora-text3)]'
                    >
                      No matching action items.
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => {
                    const meta = STATUS_META[item.status]
                    return (
                      <tr
                        key={item.index}
                        className='transition-colors hover:bg-[var(--aurora-glass2)]/60'
                      >
                        <td className='px-3.5 py-2.5 text-[13px] text-[var(--aurora-text)]'>
                          <div
                            className={
                              item.status === 'done' ? 'line-through opacity-65' : undefined
                            }
                          >
                            <Rich value={item.action || '—'} className='text-[13px] leading-5' />
                          </div>
                        </td>
                        <td className='whitespace-nowrap px-3.5 py-2.5 text-[12px] text-[var(--aurora-text2)]'>
                          {item.owner ? (
                            <span className='inline-flex items-center gap-1.5'>
                              <Avatar name={item.owner} size={20} />
                              <span>{item.owner}</span>
                            </span>
                          ) : (
                            <span className='text-[var(--aurora-text3)]'>—</span>
                          )}
                        </td>
                        <td className='whitespace-nowrap px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
                          {item.due || '—'}
                        </td>
                        <td className='whitespace-nowrap px-3.5 py-2.5 text-right'>
                          <button
                            type='button'
                            onClick={() => cycleStatus(item.index, item.status)}
                            aria-label={`Change status for ${item.action || 'item'} (currently ${meta.label})`}
                            className='cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                          >
                            <Pill tone={meta.tone}>
                              <StatusIcon status={item.status} />
                              {meta.label}
                            </Pill>
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AtomCard>
  )
}
