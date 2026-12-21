'use client'

import { type AtomProps, color, length, type Rec } from '../shared'

export default function DarkDivider({ props }: AtomProps<'dark_divider'>) {
  const raw = props as Rec
  const colour = color(props.colour ?? raw.color, '#6366f1')
  const margin = length(props.margin, '32px')
  const height = length(props.height, '1px')

  return (
    <hr
      aria-hidden
      className='w-full rounded-full border-0 opacity-40'
      style={{
        height,
        marginBlock: margin,
        background: `linear-gradient(90deg, transparent 0%, ${colour} 30%, ${colour} 70%, transparent 100%)`,
      }}
    />
  )
}
