'use client'

import { TrendingDown, TrendingUp } from 'lucide-react'
import { AtomCard, type AtomProps, bool, color, Figure, text } from '../shared'

export default function StatCard({ props }: AtomProps<'stat_card'>) {
  const delta = text(props.delta)
  const up = bool(props.is_up, !delta.trim().startsWith('-'))
  const accent = color(props.accent)
  return (
    <AtomCard
      className='relative overflow-hidden'
      style={{ boxShadow: `inset 0 1px 0 0 color-mix(in srgb, ${accent} 35%, transparent)` }}
    >
      <Figure label={text(props.label)} value={text(props.value, '—')} />
      {delta ? (
        <div
          className={`mt-2 inline-flex items-center gap-1 font-semibold text-[12px] ${up ? 'text-[var(--aurora-done)]' : 'text-[var(--aurora-bad-text)]'}`}
        >
          {up ? <TrendingUp className='size-3.5' /> : <TrendingDown className='size-3.5' />}
          {delta}
        </div>
      ) : null}
    </AtomCard>
  )
}
