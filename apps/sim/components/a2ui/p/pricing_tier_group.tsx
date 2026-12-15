'use client'

import { type AtomProps, EmptyNote, itemsOf } from '../shared'
import { PricingTierCardView } from './pricing_tier_card'

export default function PricingTierGroup({ props, emit }: AtomProps<'pricing_tier_group'>) {
  const tiers = itemsOf(props, 'tiers')
  if (!tiers.length) return <EmptyNote>No pricing tiers available.</EmptyNote>

  const gridCols =
    tiers.length === 1
      ? 'grid-cols-1'
      : tiers.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <div className={`grid min-w-0 items-stretch gap-4 ${gridCols}`}>
      {tiers.map((tier, index) => (
        <PricingTierCardView key={index} data={tier} emit={emit} />
      ))}
    </div>
  )
}
