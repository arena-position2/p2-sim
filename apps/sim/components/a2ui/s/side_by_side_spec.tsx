'use client'

import { AtomCard, type AtomProps, EmptyNote, pick, rec, records, text } from '../shared'

type SpecRow = {
  label: string
  value: string
}

export default function SideBySideSpec({ props }: AtomProps<'side_by_side_spec'>) {
  const raw = rec(props)
  const leftObj = rec(raw.left)
  const rightObj = rec(raw.right)

  const nameA = text(props.item_a_name) || pick(leftObj, 'title', 'name') || 'Option A'
  const nameB = text(props.item_b_name) || pick(rightObj, 'title', 'name') || 'Option B'

  let rowsA: SpecRow[] = []
  let rowsB: SpecRow[] = []

  if (Array.isArray(props.specs) && props.specs.length > 0) {
    const specs = records(props.specs)
    rowsA = specs.map((s) => ({
      label: pick(s, 'name', 'label', 'key'),
      value: pick(s, 'item_a', 'a', 'left', 'value'),
    }))
    rowsB = specs.map((s) => ({
      label: pick(s, 'name', 'label', 'key'),
      value: pick(s, 'item_b', 'b', 'right', 'value'),
    }))
  } else {
    const leftSpecs = records(leftObj.specs)
    const rightSpecs = records(rightObj.specs)
    rowsA = leftSpecs.map((s) => ({
      label: pick(s, 'label', 'name', 'key'),
      value: pick(s, 'value', 'text'),
    }))
    rowsB = rightSpecs.map((s) => ({
      label: pick(s, 'label', 'name', 'key'),
      value: pick(s, 'value', 'text'),
    }))
  }

  if (!rowsA.length && !rowsB.length) {
    return (
      <AtomCard>
        <EmptyNote>No specifications provided for comparison.</EmptyNote>
      </AtomCard>
    )
  }

  const panes = [
    { name: nameA, rows: rowsA, accent: true },
    { name: nameB, rows: rowsB, accent: false },
  ]

  return (
    <div className='aurora-g !rounded-2xl grid min-w-0 grid-cols-1 overflow-hidden sm:grid-cols-2'>
      {panes.map((pane, pIdx) => (
        <div
          key={pIdx}
          className={`min-w-0 ${pIdx === 1 ? 'border-[var(--aurora-line)] border-t sm:border-t-0 sm:border-l' : ''}`}
        >
          <div
            className={`px-4 py-3 font-semibold text-[14px] ${
              pane.accent
                ? 'bg-[image:var(--aurora-grad-primary)] text-white'
                : 'border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
            }`}
          >
            {pane.name}
          </div>
          <dl className='divide-y divide-[var(--aurora-line)]'>
            {pane.rows.map((row, idx) => (
              <div
                key={idx}
                className={`grid grid-cols-[minmax(0,44%)_minmax(0,1fr)] gap-3 px-4 py-2.5 text-[13px] ${
                  idx % 2 === 1 ? 'bg-[var(--aurora-glass2)]' : ''
                }`}
              >
                <dt className='truncate font-medium text-[var(--aurora-text3)]'>
                  {row.label || '—'}
                </dt>
                <dd className='min-w-0 break-words font-semibold text-[var(--aurora-text)]'>
                  {row.value || '—'}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
