'use client'

import { Check, Circle, CircleDot, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  type Rec,
  records,
  TONE,
  type Tone,
  text,
} from '../shared'

type CapStatus = 'available' | 'unavailable' | 'partial' | 'planned'

function normalizeStatus(value: unknown): CapStatus {
  if (typeof value === 'boolean') return value ? 'available' : 'unavailable'
  const word = text(value).trim().toLowerCase()
  if (['unavailable', 'no', 'false', 'none', 'missing', 'disabled'].includes(word))
    return 'unavailable'
  if (['partial', 'beta', 'limited', 'preview'].includes(word)) return 'partial'
  if (['planned', 'roadmap', 'soon', 'upcoming'].includes(word)) return 'planned'
  return 'available'
}

const STATUS_META: Record<CapStatus, { tone: Tone; label: string; Icon: typeof Check }> = {
  available: { tone: 'success', label: 'Available', Icon: Check },
  unavailable: { tone: 'error', label: 'Unavailable', Icon: X },
  partial: { tone: 'warning', label: 'Partial', Icon: CircleDot },
  planned: { tone: 'neutral', label: 'Planned', Icon: Circle },
}

function StatusBadge({ status }: { status: CapStatus }) {
  const { tone, label, Icon } = STATUS_META[status]
  const t = TONE[tone]
  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border ${t.bg} ${t.border} ${t.text}`}
    >
      <Icon className='size-3' strokeWidth={2.5} aria-hidden />
    </span>
  )
}

export default function CapabilityChecklist({ props }: AtomProps<'capability_checklist'>) {
  const title = text(props.title)
  const capabilityNames = list(props.capability_names)
    .map((n) => text(n))
    .filter(Boolean)
  const items = records(props.items)

  const isMatrix =
    capabilityNames.length > 0 &&
    items.length > 0 &&
    items.some(
      (item) =>
        Array.isArray(item.capabilities) ||
        isRec(item.capabilities) ||
        capabilityNames.some((cap) => cap in item)
    )

  if (isMatrix) {
    return (
      <AtomCard title={title || undefined}>
        <div className='overflow-x-auto'>
          <table className='w-full border-collapse text-left text-[13px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-wider'>
                <th className='py-2 pr-4'>Item</th>
                {capabilityNames.map((cap, i) => (
                  <th key={i} className='px-3 py-2 text-center'>
                    {cap}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='divide-y divide-[var(--aurora-line)]'>
              {items.map((item, rowIdx) => {
                const label = pick(item, 'label', 'name', 'title') || `Item ${rowIdx + 1}`
                const capsArr = Array.isArray(item.capabilities) ? item.capabilities : null
                const capsObj = isRec(item.capabilities) ? item.capabilities : null
                return (
                  <tr key={rowIdx}>
                    <td className='py-2.5 pr-4 font-medium text-[var(--aurora-text)]'>{label}</td>
                    {capabilityNames.map((cap, colIdx) => {
                      let rawVal: unknown
                      if (capsArr) {
                        rawVal = capsArr[colIdx]
                      } else if (capsObj && cap in capsObj) {
                        rawVal = capsObj[cap]
                      } else if (cap in item) {
                        rawVal = item[cap]
                      } else {
                        rawVal = false
                      }
                      const st =
                        typeof rawVal === 'string'
                          ? normalizeStatus(rawVal)
                          : bool(rawVal)
                            ? 'available'
                            : 'unavailable'
                      return (
                        <td key={colIdx} className='px-3 py-2.5 text-center'>
                          <StatusBadge status={st} />
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </AtomCard>
    )
  }

  const rows: Rec[] =
    items.length > 0 ? items : capabilityNames.map((name) => ({ label: name, status: 'available' }))

  if (rows.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No capabilities listed.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined}>
      <ul className='divide-y divide-[var(--aurora-line)]'>
        {rows.map((item, idx) => {
          const label = pick(item, 'label', 'name', 'title') || `Capability ${idx + 1}`
          const status = normalizeStatus(
            item.status ?? (item.supported !== undefined ? item.supported : 'available')
          )
          const tier = pick(item, 'tier', 'plan', 'badge')
          const note = pick(item, 'description', 'note')
          return (
            <li key={idx} className='flex items-center gap-3 py-2.5 first:pt-0 last:pb-0'>
              <StatusBadge status={status} />
              <div className='min-w-0 flex-1'>
                <div className='font-medium text-[14px] text-[var(--aurora-text)]'>{label}</div>
                {note ? <div className='text-[12px] text-[var(--aurora-text3)]'>{note}</div> : null}
              </div>
              {tier ? <Pill tone='neutral'>{tier}</Pill> : null}
            </li>
          )
        })}
      </ul>
    </AtomCard>
  )
}
