'use client'

import {
  AtomCard,
  type AtomProps,
  color,
  itemsOf,
  num,
  optNum,
  pick,
  type Rec,
  text,
  useCountUp,
} from '../shared'

function CounterCell({ stat, hasDivider }: { stat: Rec; hasDivider: boolean }) {
  const rawValue = stat.value ?? stat.end
  const target = num(rawValue, 0)
  const explicitDecimals = optNum(stat.decimals)
  const inferredDecimals = Number.isInteger(target)
    ? 0
    : Math.min(2, (String(target).split('.')[1] ?? '').length)
  const decimals =
    explicitDecimals !== undefined
      ? Math.max(0, Math.min(4, Math.floor(explicitDecimals)))
      : inferredDecimals
  const prefix = text(stat.prefix)
  const suffix = text(stat.suffix)
  const label = pick(stat, 'label', 'title', 'name')
  const accent = color(stat.color ?? stat.accent)

  const [ref, current] = useCountUp(target, 1600)
  const formatted =
    decimals > 0
      ? current.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(current).toLocaleString()

  return (
    <div
      ref={(node) => {
        ref.current = node
      }}
      data-a2ui-motion
      className={`flex min-w-[110px] flex-1 flex-col items-center px-4 py-2 text-center ${
        hasDivider ? 'sm:border-[var(--aurora-line)] sm:border-r' : ''
      }`}
    >
      <div
        className='font-extrabold text-[30px] tabular-nums leading-none tracking-[-0.03em] sm:text-[34px]'
        style={{ color: accent }}
      >
        {prefix}
        {formatted}
        {suffix}
      </div>
      {label ? (
        <div className='mt-2 font-medium text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
          {label}
        </div>
      ) : null}
    </div>
  )
}

export default function CounterGroup({ props }: AtomProps<'counter_group'>) {
  const stats = itemsOf(props, 'stats', 'items')
  if (!stats.length) return null

  return (
    <AtomCard bodyClassName='flex flex-wrap items-center justify-center gap-y-4'>
      {stats.map((stat, index) => (
        <CounterCell key={index} stat={stat} hasDivider={index < stats.length - 1} />
      ))}
    </AtomCard>
  )
}
