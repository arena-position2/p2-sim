'use client'

import { cn } from '@sim/emcn'
import { Check, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  list,
  pick,
  type Rec,
  records,
  text,
} from '../shared'

function renderCell(value: unknown) {
  if (value === true || value === 'true') {
    return (
      <span
        className='inline-flex items-center justify-center text-[var(--aurora-done)]'
        aria-label='Yes'
      >
        <Check className='size-4 stroke-[2.5]' />
      </span>
    )
  }
  if (value === false || value === 'false') {
    return (
      <span
        className='inline-flex items-center justify-center text-[var(--aurora-bad-text)]'
        aria-label='No'
      >
        <X className='size-4 stroke-[2.5]' />
      </span>
    )
  }
  const str = text(value)
  return str ? (
    <span className='text-[13px] text-[var(--aurora-text2)]'>{str}</span>
  ) : (
    <span className='text-[var(--aurora-text3)]'>—</span>
  )
}

export default function ComparisonGrid({ props }: AtomProps<'comparison_grid'>) {
  const raw = props as Rec
  const title = text(raw.title)
  const productRecords = records(props.products)
  const productNames = productRecords.map(
    (p, i) => pick(p, 'name', 'label', 'title') || `Product ${i + 1}`
  )
  const featureList = list(props.features)
  const items = records(raw.items)

  let ncols = productNames.length
  for (const f of featureList) {
    if (isRec(f) && Array.isArray(f.values)) {
      ncols = Math.max(ncols, Math.min(f.values.length, 20))
    }
  }
  ncols = Math.min(ncols, 20)

  const hasTable = productNames.length > 0 || featureList.length > 0
  const hasCards = items.length > 0

  if (!hasTable && !hasCards) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No comparison data provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-4'>
      {hasTable ? (
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left text-[13px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)]'>
                <th className='px-3.5 py-2.5 font-semibold text-[var(--aurora-text)]'>Feature</th>
                {Array.from({ length: ncols }, (_, j) => (
                  <th
                    key={j}
                    className='px-3.5 py-2.5 text-center font-semibold text-[var(--aurora-text)]'
                  >
                    {productNames[j] ?? `Product ${j + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {featureList.map((f, rowIdx) => {
                const fRec = isRec(f) ? f : null
                const name = fRec
                  ? pick(fRec, 'name', 'label', 'title') || `Feature ${rowIdx + 1}`
                  : text(f)
                const vals = fRec && Array.isArray(fRec.values) ? fRec.values : null
                return (
                  <tr
                    key={rowIdx}
                    className='border-[var(--aurora-line)]/60 border-b last:border-b-0'
                  >
                    <td className='px-3.5 py-2.5 font-medium text-[var(--aurora-text)]'>{name}</td>
                    {Array.from({ length: ncols }, (_, j) => {
                      const prod = productRecords[j]
                      const prodFeats = prod && isRec(prod.features) ? prod.features : null
                      const prodVals = prod && Array.isArray(prod.values) ? prod.values : null
                      const val = vals
                        ? vals[j]
                        : prodFeats
                          ? prodFeats[name]
                          : prodVals
                            ? prodVals[rowIdx]
                            : undefined
                      return (
                        <td key={j} className='px-3.5 py-2.5 text-center'>
                          {renderCell(val)}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {hasCards ? (
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'>
          {items.map((item, idx) => {
            const hl = bool(item.highlight, false)
            return (
              <div
                key={idx}
                className={cn(
                  'rounded-xl border p-4 text-center transition-colors',
                  hl
                    ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                    : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
                )}
              >
                <div className='font-bold text-[22px] text-[var(--aurora-accent)] tracking-[-0.02em]'>
                  {pick(item, 'value', 'metric') || '—'}
                </div>
                <div className='mt-1 font-medium text-[13px] text-[var(--aurora-text2)]'>
                  {pick(item, 'name', 'label', 'title')}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}
    </AtomCard>
  )
}
