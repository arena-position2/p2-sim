'use client'

import { Check, Minus, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  pick,
  type Rec,
  records,
  text,
} from '../shared'

function resolveCellValue(feat: Rec, tierName: string, tierIndex: number): unknown {
  const tiersObj = isRec(feat.tiers) ? feat.tiers : isRec(feat.products) ? feat.products : undefined
  if (tiersObj && tierName in tiersObj) return tiersObj[tierName]
  if (Array.isArray(feat.values) && tierIndex < feat.values.length) return feat.values[tierIndex]
  if (Array.isArray(feat.tiers) && tierIndex < feat.tiers.length) return feat.tiers[tierIndex]
  if (tierName in feat) return feat[tierName]
  return undefined
}

function renderCell(val: unknown) {
  if (val === true || val === 'true' || val === 'yes' || val === '✓') {
    return (
      <span
        className='inline-flex size-6 items-center justify-center rounded-full bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
        aria-label='Included'
      >
        <Check className='size-3.5' strokeWidth={2.5} />
      </span>
    )
  }
  if (val === false || val === 'false' || val === 'no' || val === '✗') {
    return (
      <span
        className='inline-flex size-6 items-center justify-center rounded-full bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'
        aria-label='Not included'
      >
        <X className='size-3.5' strokeWidth={2.5} />
      </span>
    )
  }
  const str = text(val)
  if (!str) {
    return (
      <span
        className='inline-flex items-center justify-center text-[var(--aurora-text3)]'
        aria-label='Not available'
      >
        <Minus className='size-3.5' />
      </span>
    )
  }
  return <span className='font-medium text-[13px] text-[var(--aurora-text2)]'>{str}</span>
}

export default function FeatureMatrix({ props }: AtomProps<'feature_matrix'>) {
  const title = pick(props, 'title', 'heading')
  const subtitle = pick(props, 'subtitle', 'description')
  const tiers = list(props.product_names ?? props.tiers ?? props.products ?? props.columns)
    .map((t) => text(t))
    .filter(Boolean)
  const features = records(props.features ?? props.rows ?? props.items)

  if (!features.length && !tiers.length) {
    return (
      <AtomCard title={title || undefined} subtitle={subtitle || undefined}>
        <EmptyNote>No feature comparison data provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      subtitle={subtitle || undefined}
      bodyClassName='overflow-x-auto -mx-4 px-4 sm:-mx-5 sm:px-5'
    >
      <table className='w-full min-w-[360px] border-collapse text-left text-[13px]'>
        <thead>
          <tr className='border-[var(--aurora-line2)] border-b'>
            <th
              scope='col'
              className='py-2.5 pr-4 font-semibold text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'
            >
              Feature
            </th>
            {tiers.map((tier, idx) => (
              <th
                key={idx}
                scope='col'
                className='px-3 py-2.5 text-center font-semibold text-[12px] text-[var(--aurora-text)] uppercase tracking-[0.06em]'
              >
                {tier}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='divide-y divide-[var(--aurora-line)]'>
          {features.map((feat, rowIdx) => {
            const name = pick(feat, 'name', 'feature', 'label', 'title') || `Feature ${rowIdx + 1}`
            const desc = pick(feat, 'description', 'note')
            return (
              <tr key={rowIdx} className='transition-colors hover:bg-[var(--aurora-glass2)]'>
                <th scope='row' className='py-3 pr-4 font-semibold text-[var(--aurora-text)]'>
                  <div>{name}</div>
                  {desc ? (
                    <div className='mt-0.5 font-normal text-[12px] text-[var(--aurora-text3)]'>
                      {desc}
                    </div>
                  ) : null}
                </th>
                {tiers.map((tier, colIdx) => (
                  <td key={colIdx} className='px-3 py-3 text-center'>
                    {renderCell(resolveCellValue(feat, tier, colIdx))}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </AtomCard>
  )
}
