'use client'

import { type AtomProps, optNum, pick, rec, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function ToolTile({ props, emit }: AtomProps<'tool_tile'>) {
  const raw = rec(props)
  const label = pick(raw, 'label', 'title', 'name')
  if (!label) return null

  const icon = text(props.icon)
  const count = optNum(props.count)
  const badge = text(props.badge)
  const isVioletMagenta = text(props.variant).toLowerCase() === 'violet_magenta'

  const background = isVioletMagenta
    ? 'linear-gradient(135deg, #7c3aed, #c026d3)'
    : 'linear-gradient(135deg, #6d6af7, #4f46e5)'
  const boxShadow = isVioletMagenta
    ? '0 8px 20px -8px rgba(192, 38, 212, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
    : '0 8px 20px -6px rgba(79, 70, 229, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25)'

  return (
    <button
      type='button'
      onClick={() => emit('press')}
      className='hover:-translate-y-0.5 relative flex w-full min-w-0 cursor-pointer flex-col items-start gap-3.5 rounded-[22px] p-5 text-left text-white transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'
      style={{ background, boxShadow }}
    >
      {badge ? (
        <span className='absolute top-3.5 right-3.5 rounded-full bg-white/25 px-2 py-0.5 font-extrabold text-[10px] text-white uppercase tracking-[0.06em]'>
          {badge}
        </span>
      ) : null}
      <span
        aria-hidden
        className='inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white'
      >
        {icon ? (
          <AtomIcon name={icon} size={20} className='text-white' />
        ) : (
          <span className='text-[16px]'>✦</span>
        )}
      </span>
      <span className='min-w-0 break-words font-semibold text-[16px] text-white leading-snug'>
        {label}
        {count !== undefined ? (
          <span className='ml-1.5 font-semibold opacity-75'>({count})</span>
        ) : null}
      </span>
    </button>
  )
}
