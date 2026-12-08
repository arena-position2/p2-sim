'use client'

import { type AtomProps, bool, color, percent, text } from '../shared'

export default function ProgressBar({ props }: AtomProps<'progress_bar'>) {
  const pct = percent(props.value)
  const rounded = Math.round(pct)
  const label = text(props.label)
  const caption = text(props.caption)
  const showPercent = bool(props.show_percent, true)
  const hasCustomAccent = Boolean(text(props.accent).trim())
  const accent = color(props.accent)

  return (
    <div className='aurora-g !rounded-2xl min-w-0 p-4' data-a2ui-motion>
      {label || showPercent ? (
        <div className='mb-2 flex items-baseline justify-between gap-3'>
          <span className='min-w-0 truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
            {label || 'Progress'}
          </span>
          {showPercent ? (
            <span className='shrink-0 font-bold font-mono text-[13px]' style={{ color: accent }}>
              {rounded}%
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role='progressbar'
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        className='h-2.5 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
      >
        <div
          className='h-full rounded-full transition-[width] duration-700 ease-out'
          style={{
            width: `${pct}%`,
            background: hasCustomAccent ? accent : 'var(--aurora-grad-primary)',
            boxShadow: hasCustomAccent
              ? `0 0 12px color-mix(in srgb, ${accent} 45%, transparent)`
              : '0 0 12px rgba(var(--aurora-glow), 0.4)',
          }}
        />
      </div>

      {caption ? <p className='mt-2 text-[12px] text-[var(--aurora-text3)]'>{caption}</p> : null}
    </div>
  )
}
