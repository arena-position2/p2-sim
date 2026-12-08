'use client'

import { type AtomProps, pick, Rich, text } from '../shared'

export default function Footnote({ props }: AtomProps<'footnote'>) {
  const numText = text(props.number ?? props.id, '1')
  const body = pick(props, 'text', 'body', 'content')

  if (!body) return null

  return (
    <aside
      aria-label={`Footnote ${numText}`}
      className='flex min-w-0 items-baseline gap-2 border-[var(--aurora-line2)] border-l-2 pl-3 text-[12px] text-[var(--aurora-text2)] leading-relaxed'
    >
      <sup className='shrink-0 font-mono font-semibold text-[11px] text-[var(--aurora-accent)]'>
        [{numText}]
      </sup>
      <Rich
        value={body}
        className='min-w-0 flex-1 text-[12px] text-[var(--aurora-text2)] leading-relaxed'
      />
    </aside>
  )
}
