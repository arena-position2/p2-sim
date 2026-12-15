'use client'

import { type AtomProps, pick, records, text } from '../shared'

type LozengeAppearance = 'default' | 'success' | 'removed' | 'inprogress' | 'moved' | 'new'

const APPEARANCE_CLASSES: Record<LozengeAppearance, string> = {
  default: 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]',
  success: 'border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]',
  removed:
    'border-[var(--aurora-bad-text)]/30 bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]',
  inprogress:
    'border-[var(--aurora-c2)]/30 bg-[var(--aurora-running-bg)] text-[var(--aurora-running-text)]',
  moved:
    'border-[var(--aurora-warn-text)]/30 bg-[var(--aurora-warn-bg)] text-[var(--aurora-warn-text)]',
  new: 'border-[var(--aurora-c3)]/35 bg-[var(--aurora-c3)]/12 text-[var(--aurora-c3)]',
}

function resolveAppearance(raw: unknown): LozengeAppearance {
  const key = text(raw, 'default').trim().toLowerCase()
  if (key === 'success' || key === 'done' || key === 'green') return 'success'
  if (key === 'removed' || key === 'danger' || key === 'error' || key === 'red') return 'removed'
  if (key === 'inprogress' || key === 'in_progress' || key === 'info' || key === 'blue')
    return 'inprogress'
  if (key === 'moved' || key === 'warning' || key === 'yellow' || key === 'amber') return 'moved'
  if (key === 'new' || key === 'teal' || key === 'purple') return 'new'
  return 'default'
}

export default function Lozenge({ props }: AtomProps<'lozenge'>) {
  const listItems = Array.isArray(props.items) ? records(props.items) : []
  const entries =
    listItems.length > 0
      ? listItems.map((item) => ({
          label: pick(item, 'text', 'label', 'title', 'name'),
          appearance: resolveAppearance(item.appearance ?? item.color),
        }))
      : text(props.text)
        ? [
            {
              label: text(props.text),
              appearance: resolveAppearance(props.appearance ?? props.color),
            },
          ]
        : []

  if (!entries.length) return null

  return (
    <div className='flex flex-wrap items-center gap-1.5'>
      {entries.map((entry, idx) => (
        <span
          key={`${entry.label}-${idx}`}
          className={`inline-flex max-w-full items-center truncate rounded border px-2 py-0.5 font-bold text-[11px] uppercase tracking-[0.06em] ${APPEARANCE_CLASSES[entry.appearance]}`}
        >
          {entry.label}
        </span>
      ))}
    </div>
  )
}
