'use client'

import { AlertTriangle } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  cnTab,
  EmptyNote,
  itemsOf,
  num,
  optNum,
  Pill,
  pick,
  text,
  useAtomValue,
} from '../shared'

export default function InventoryTable({ props, bindings, emit }: AtomProps<'inventory_table'>) {
  const title = text(props.title)
  const items = itemsOf(props, 'items')
  const [filter, setFilter] = useAtomValue<string>(
    text(props.filter) || undefined,
    bindings?.filter,
    'all'
  )
  const lowOnly = filter === 'low'
  const setLowOnly = (low: boolean) => {
    setFilter(low ? 'low' : 'all')
    emit('change')
  }

  if (!items.length) {
    return (
      <AtomCard title={title || 'Inventory'}>
        <EmptyNote>No inventory items available.</EmptyNote>
      </AtomCard>
    )
  }

  const normalized = items.map((item) => {
    const available = num(item.available, 0)
    const threshold = optNum(item.threshold)
    const committed = optNum(item.committed)
    const outOfStock = available <= 0
    const lowStock = !outOfStock && threshold !== undefined && available < threshold
    return {
      sku: text(item.sku),
      product: pick(item, 'product', 'name', 'label', 'title') || 'Unnamed item',
      available,
      committed,
      location: text(item.location),
      threshold,
      outOfStock,
      lowStock,
    }
  })

  const lowCount = normalized.filter((row) => row.lowStock || row.outOfStock).length
  const visibleRows = lowOnly
    ? normalized.filter((row) => row.lowStock || row.outOfStock)
    : normalized

  const hasSku = normalized.some((r) => r.sku)
  const hasCommitted = normalized.some((r) => r.committed !== undefined)
  const hasLocation = normalized.some((r) => r.location)

  return (
    <AtomCard
      title={title || undefined}
      actions={
        lowCount > 0 ? (
          <div className='flex items-center gap-1.5'>
            <button
              type='button'
              aria-pressed={!lowOnly}
              className={cnTab(!lowOnly)}
              onClick={() => setLowOnly(false)}
            >
              All ({normalized.length})
            </button>
            <button
              type='button'
              aria-pressed={lowOnly}
              className={cnTab(lowOnly)}
              onClick={() => setLowOnly(true)}
            >
              Low stock ({lowCount})
            </button>
          </div>
        ) : undefined
      }
      bodyClassName='overflow-x-auto'
    >
      <table className='w-full min-w-[300px] border-collapse text-left text-[13px]'>
        <thead>
          <tr className='border-[var(--aurora-line)] border-b font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            {hasSku ? <th className='py-2 pr-3'>SKU</th> : null}
            <th className='py-2 pr-3'>Product</th>
            <th className='py-2 pr-3 text-right'>Available</th>
            {hasCommitted ? <th className='py-2 pr-3 text-right'>Committed</th> : null}
            {hasLocation ? <th className='py-2'>Location</th> : null}
          </tr>
        </thead>
        <tbody className='divide-y divide-[var(--aurora-line)]'>
          {visibleRows.map((row, index) => (
            <tr
              key={index}
              className={
                row.outOfStock
                  ? 'bg-[var(--aurora-bad-bg)]/45'
                  : row.lowStock
                    ? 'bg-[var(--aurora-warn-bg)]/55'
                    : 'transition-colors hover:bg-[var(--aurora-glass2)]'
              }
            >
              {hasSku ? (
                <td className='py-2.5 pr-3 font-mono text-[12px] text-[var(--aurora-text3)]'>
                  {row.sku || '—'}
                </td>
              ) : null}
              <td className='py-2.5 pr-3 font-medium text-[var(--aurora-text)]'>{row.product}</td>
              <td className='py-2.5 pr-3 text-right'>
                <Pill tone={row.outOfStock ? 'error' : row.lowStock ? 'warning' : 'success'}>
                  {row.lowStock ? <AlertTriangle aria-hidden className='size-3' /> : null}
                  <span className='tabular-nums'>{row.available}</span>
                </Pill>
              </td>
              {hasCommitted ? (
                <td className='py-2.5 pr-3 text-right text-[var(--aurora-text2)] tabular-nums'>
                  {row.committed !== undefined ? row.committed : '—'}
                </td>
              ) : null}
              {hasLocation ? (
                <td className='py-2.5 text-[12px] text-[var(--aurora-text2)]'>
                  {row.location || '—'}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  )
}
