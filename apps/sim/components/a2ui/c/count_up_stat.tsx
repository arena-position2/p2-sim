'use client'

import { AtomCard, type AtomProps, clamp, color, length, num, text, useCountUp } from '../shared'

export default function CountUpStat({ props }: AtomProps<'count_up_stat'>) {
  const target = num(props.value, 0)
  const label = text(props.label)
  const prefix = text(props.prefix)
  const suffix = text(props.suffix)
  const accent = color(props.colour ?? props.color ?? props.accent)
  const duration = clamp(num(props.duration, 1800), 200, 10000)
  const fontSize = length(props.size, '3rem')

  const decimals = Number.isInteger(target)
    ? 0
    : Math.min(2, (String(target).split('.')[1] ?? '').length)
  const [ref, current] = useCountUp(target, duration)

  const formatted =
    decimals > 0
      ? current.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(current).toLocaleString()

  return (
    <AtomCard className='text-center' bodyClassName='flex flex-col items-center py-3'>
      <div
        ref={(node) => {
          ref.current = node
        }}
        data-a2ui-motion
        className='font-extrabold text-[var(--aurora-text)] leading-none tracking-[-0.03em]'
        style={{
          fontSize,
          textShadow: `0 0 24px color-mix(in srgb, ${accent} 45%, transparent)`,
        }}
      >
        {prefix ? (
          <span className='mr-0.5 align-[0.45em] font-semibold text-[0.45em] opacity-75'>
            {prefix}
          </span>
        ) : null}
        <span className='tabular-nums'>{formatted}</span>
        {suffix ? (
          <span className='ml-0.5 font-semibold text-[0.45em] opacity-75'>{suffix}</span>
        ) : null}
      </div>
      <div
        aria-hidden
        className='mt-3 h-1 w-12 rounded-full'
        style={{
          background: accent,
          boxShadow: `0 0 12px color-mix(in srgb, ${accent} 65%, transparent)`,
        }}
      />
      {label ? (
        <div className='mt-2.5 font-medium text-[13px] text-[var(--aurora-text2)]'>{label}</div>
      ) : null}
    </AtomCard>
  )
}
