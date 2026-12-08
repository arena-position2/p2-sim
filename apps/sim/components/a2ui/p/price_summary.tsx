'use client'

import { type AtomProps, EmptyNote, itemsOf, pick, rec, text } from '../shared'

export default function PriceSummary({ props }: AtomProps<'price_summary'>) {
  const title = text(props.title, 'Order summary')
  const rows = itemsOf(rec(props), 'rows')
  const totalLabel = text(props.total_label, 'Payable')
  const total = text(props.total)

  return (
    <aside className='aurora-g flex h-full min-w-0 flex-col p-4'>
      <h3 className='font-semibold text-[15px] text-[var(--aurora-text)]'>{title}</h3>
      {rows.length ? (
        <dl className='mt-3 flex flex-col gap-2 text-[13px]'>
          {rows.map((row, index) => (
            <div key={index} className='flex items-baseline justify-between gap-3'>
              <dt className='text-[var(--aurora-text3)]'>{pick(row, 'label', 'name', 'title')}</dt>
              <dd className='text-right font-medium text-[var(--aurora-text)] tabular-nums'>
                {pick(row, 'value', 'amount', 'price') || '—'}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className='mt-3'>
          <EmptyNote>No totals yet.</EmptyNote>
        </div>
      )}
      {total ? (
        <div className='mt-auto flex items-baseline justify-between gap-3 border-[var(--aurora-line)] border-t pt-3 font-bold text-[15px] text-[var(--aurora-text)]'>
          <span>{totalLabel}</span>
          <span className='tabular-nums'>{total}</span>
        </div>
      ) : null}
    </aside>
  )
}
