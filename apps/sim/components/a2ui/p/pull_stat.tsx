'use client'

import { type AtomProps, color, pick, type Rec, text } from '../shared'

export default function PullStat({ props }: AtomProps<'pull_stat'>) {
  const rawProps = props as Rec
  const value = pick(rawProps, 'value', 'stat', 'text') || '—'
  const label = pick(rawProps, 'label', 'title', 'name')
  const unit = text(props.unit)
  const context = text(rawProps.context)
  const accent = color(props.color ?? rawProps.accent, 'var(--aurora-accent)')

  return (
    <figure
      className='min-w-0 rounded-2xl border border-[var(--aurora-line)] border-l-4 px-5 py-4'
      style={{
        borderLeftColor: accent,
        background: `color-mix(in srgb, ${accent} 8%, var(--aurora-glass2))`,
      }}
    >
      <div className='flex flex-wrap items-baseline gap-1.5'>
        <span
          className='font-extrabold text-[36px] leading-none tracking-[-0.03em]'
          style={{ color: accent }}
        >
          {value}
        </span>
        {unit ? (
          <span className='font-semibold text-[16px] text-[var(--aurora-text2)]'>{unit}</span>
        ) : null}
      </div>
      {label ? (
        <figcaption className='mt-2 font-semibold text-[14px] text-[var(--aurora-text)]'>
          {label}
        </figcaption>
      ) : null}
      {context ? <p className='mt-1 text-[12px] text-[var(--aurora-text3)]'>{context}</p> : null}
    </figure>
  )
}
