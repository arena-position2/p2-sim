'use client'

import { type AtomProps, isRec, list, Rich, text } from '../shared'

type LayerStatus = 'present' | 'partial' | 'absent'

function normalizeStatus(value: unknown): LayerStatus {
  const word = text(value).trim().toLowerCase()
  if (word === 'absent') return 'absent'
  if (word === 'partial') return 'partial'
  return 'present'
}

const STATUS_BORDER: Record<LayerStatus, string> = {
  present: 'var(--aurora-accent)',
  partial: 'var(--aurora-warn-text)',
  absent: 'var(--aurora-text3)',
}

type LayerCell = {
  field: string
  note: string
  status: LayerStatus
}

export default function StackLayer({ props }: AtomProps<'stack_layer'>) {
  const name = text(props.name).trim()
  const badge = text(props.badge).trim()
  const status = normalizeStatus(props.status)
  const examples = list(props.examples)
    .map((x) => text(x).trim())
    .filter(Boolean)

  const rawCells = Array.isArray(props.cells) ? props.cells.filter(isRec) : []
  const cells: LayerCell[] = rawCells.length
    ? rawCells.map((cell) => ({
        field: text(cell.field).trim(),
        note: text(cell.note).trim(),
        status: normalizeStatus(cell.status ?? status),
      }))
    : [
        {
          field: text(props.field).trim(),
          note: text(props.note).trim(),
          status,
        },
      ]

  if (!name && !badge && !examples.length && cells.every((c) => !c.field && !c.note)) {
    return null
  }

  return (
    <div
      className='aurora-g !rounded-xl min-w-0 border border-[var(--aurora-line)] p-3.5 sm:p-4'
      style={{ borderLeftWidth: 3, borderLeftColor: STATUS_BORDER[status] }}
    >
      <div className='grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(6rem,9rem)_minmax(0,1fr)] sm:items-start'>
        <div className='flex min-w-0 flex-col gap-1 pt-0.5'>
          {badge ? (
            <span className='font-bold font-mono text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.09em]'>
              {badge}
            </span>
          ) : null}
          {name ? (
            <span className='break-words font-mono font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
              {name}
            </span>
          ) : null}
        </div>

        <div
          className='grid min-w-0 gap-2.5'
          style={{
            gridTemplateColumns:
              cells.length > 1
                ? `repeat(${Math.min(cells.length, 4)}, minmax(0, 1fr))`
                : 'minmax(0, 1fr)',
          }}
        >
          {cells.map((cell, idx) => {
            const isAbsent = cell.status === 'absent'
            const isPartial = cell.status === 'partial'
            return (
              <div
                key={idx}
                className={`min-w-0 rounded-lg border px-3 py-2.5 ${
                  isAbsent
                    ? 'border-[var(--aurora-line2)] border-dashed bg-transparent text-[var(--aurora-text3)]'
                    : isPartial
                      ? 'border-[var(--aurora-warn-text)]/35 bg-[var(--aurora-warn-bg)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
                }`}
              >
                {cell.field ? (
                  <div className='break-words font-mono font-semibold text-[12px] text-[var(--aurora-text)]'>
                    {cell.field}
                  </div>
                ) : null}
                {cell.note ? (
                  <Rich
                    value={cell.note}
                    className={`mt-1 text-[13px] leading-relaxed ${
                      isAbsent ? 'text-[var(--aurora-text3)] italic' : 'text-[var(--aurora-text2)]'
                    }`}
                  />
                ) : null}
                {!cell.field && !cell.note && isAbsent ? (
                  <span className='text-[12px] text-[var(--aurora-text3)] italic'>
                    Not defined at this layer
                  </span>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      {examples.length ? (
        <div className='mt-3 flex flex-wrap gap-1.5'>
          {examples.map((example, idx) => (
            <span
              key={idx}
              className='inline-flex items-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--aurora-text2)]'
            >
              {example}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}
