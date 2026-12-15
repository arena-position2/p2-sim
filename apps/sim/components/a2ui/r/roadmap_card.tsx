'use client'

import { ArrowRight, Check, Circle, Pause } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  rec,
  TONE,
  type Tone,
  text,
} from '../shared'

type RoadmapStatus = 'done' | 'in-progress' | 'planned' | 'deferred'

type RoadmapItem = {
  text: string
  status: RoadmapStatus
}

type RoadmapPeriod = {
  label: string
  items: RoadmapItem[]
}

const STATUS_META: Record<RoadmapStatus, { label: string; tone: Tone }> = {
  done: { label: 'Done', tone: 'success' },
  'in-progress': { label: 'In progress', tone: 'info' },
  planned: { label: 'Planned', tone: 'neutral' },
  deferred: { label: 'Deferred', tone: 'warning' },
}

function normalizeStatus(value: unknown): RoadmapStatus {
  const word = text(value)
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
  if (word === 'done' || word === 'complete' || word === 'completed' || word === 'shipped')
    return 'done'
  if (word === 'in-progress' || word === 'active' || word === 'wip' || word === 'running')
    return 'in-progress'
  if (word === 'deferred' || word === 'paused' || word === 'delayed' || word === 'backlog')
    return 'deferred'
  return 'planned'
}

function StatusIcon({ status }: { status: RoadmapStatus }) {
  if (status === 'done') return <Check aria-hidden className='size-3' />
  if (status === 'in-progress') return <ArrowRight aria-hidden className='size-3' />
  if (status === 'deferred') return <Pause aria-hidden className='size-3' />
  return <Circle aria-hidden className='size-2.5' />
}

export default function RoadmapCard({ props }: AtomProps<'roadmap_card'>) {
  const raw = rec(props)
  const title = text(props.title)
  const description = text(raw.description)

  const periods: RoadmapPeriod[] = []
  const rawPeriods = list(props.periods)

  if (rawPeriods.length > 0) {
    for (const entry of rawPeriods.slice(0, 50)) {
      if (isRec(entry)) {
        const label = pick(entry, 'label', 'quarter', 'title', 'name')
        const entryItems = list(entry.items ?? entry.milestones).slice(0, 100)
        const items: RoadmapItem[] = []
        for (const item of entryItems) {
          if (isRec(item)) {
            const labelText = pick(item, 'text', 'title', 'label', 'name')
            if (labelText) items.push({ text: labelText, status: normalizeStatus(item.status) })
          } else {
            const labelText = text(item).trim()
            if (labelText) items.push({ text: labelText, status: 'planned' })
          }
        }
        periods.push({ label, items })
      } else {
        const label = text(entry).trim()
        if (label) periods.push({ label, items: [] })
      }
    }
  } else if (Array.isArray(raw.items) || text(raw.quarter)) {
    const legacyStatus = normalizeStatus(raw.status)
    const items = list(raw.items)
      .map((item) => {
        if (isRec(item)) {
          const itemText = pick(item, 'text', 'title', 'label')
          return itemText
            ? { text: itemText, status: normalizeStatus(item.status ?? legacyStatus) }
            : null
        }
        const itemText = text(item).trim()
        return itemText ? { text: itemText, status: legacyStatus } : null
      })
      .filter((item): item is RoadmapItem => item !== null)
    periods.push({ label: text(raw.quarter), items })
  }

  const totalItems = periods.reduce((sum, period) => sum + period.items.length, 0)
  const doneItems = periods.reduce(
    (sum, period) => sum + period.items.filter((item) => item.status === 'done').length,
    0
  )

  return (
    <AtomCard
      title={title || undefined}
      subtitle={description || undefined}
      actions={
        totalItems > 0 ? (
          <Pill tone='accent'>
            {doneItems}/{totalItems} done
          </Pill>
        ) : undefined
      }
    >
      {periods.length ? (
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]'>
          {periods.map((period, pIndex) => (
            <div
              key={pIndex}
              className='flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3.5'
            >
              {period.label ? (
                <div className='font-bold text-[11px] text-[var(--aurora-accent)] uppercase tracking-[0.08em]'>
                  {period.label}
                </div>
              ) : null}
              {period.items.length ? (
                <ul className='flex flex-col gap-2'>
                  {period.items.map((item, iIndex) => {
                    const meta = STATUS_META[item.status]
                    const palette = TONE[meta.tone]
                    return (
                      <li
                        key={iIndex}
                        className='flex items-start gap-2 text-[13px] text-[var(--aurora-text)] leading-snug'
                      >
                        <span
                          title={meta.label}
                          className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border ${palette.bg} ${palette.text} ${palette.border}`}
                        >
                          <StatusIcon status={item.status} />
                          <span className='sr-only'>{meta.label}: </span>
                        </span>
                        <span className='min-w-0 break-words'>{item.text}</span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className='text-[12px] text-[var(--aurora-text3)]'>Scheduled milestone</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyNote>No roadmap periods provided.</EmptyNote>
      )}
    </AtomCard>
  )
}
