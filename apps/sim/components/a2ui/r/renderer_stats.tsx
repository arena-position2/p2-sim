'use client'

import { AtomCard, type AtomProps, color, EmptyNote, itemsOf, pick, rec, text } from '../shared'

export default function RendererStats({ props }: AtomProps<'renderer_stats'>) {
  const raw = rec(props)
  const stats = itemsOf(raw, 'stats')
  const sub = text(props.sub)
  const accent = color(props.accent)

  return (
    <AtomCard
      style={{
        borderColor: `color-mix(in srgb, ${accent} 25%, var(--aurora-line))`,
      }}
      footer={
        sub ? (
          <p className='text-center text-[12px] text-[var(--aurora-text3)]'>{sub}</p>
        ) : undefined
      }
    >
      {stats.length ? (
        <div className='grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-line)] sm:grid-cols-[repeat(auto-fit,minmax(140px,1fr))]'>
          {stats.map((stat, index) => {
            const value = pick(stat, 'value', 'count', 'metric') || '—'
            const label = pick(stat, 'label', 'title', 'name')
            const hint = pick(stat, 'hint', 'sub', 'delta')
            return (
              <div
                key={index}
                className='flex min-w-0 flex-col items-center justify-center bg-[var(--aurora-panel)] px-4 py-5 text-center'
              >
                <div
                  className='max-w-full truncate font-extrabold text-[26px] leading-none tracking-[-0.03em]'
                  style={{ color: accent }}
                >
                  {value}
                </div>
                {label ? (
                  <div className='mt-1.5 max-w-full truncate font-medium text-[12px] text-[var(--aurora-text2)]'>
                    {label}
                  </div>
                ) : null}
                {hint ? (
                  <div className='mt-0.5 max-w-full truncate text-[11px] text-[var(--aurora-text3)]'>
                    {hint}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyNote>No stats available.</EmptyNote>
      )}
    </AtomCard>
  )
}
