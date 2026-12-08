'use client'

import { type AtomProps, pick, Rich } from '../shared'

export default function Paragraph({ props }: AtomProps<'paragraph'>) {
  const content = pick(props, 'text', 'body', 'content')
  if (!content) return null
  return (
    <div className='min-w-0 text-[14px] text-[var(--aurora-text)] leading-7'>
      <Rich value={content} className='text-[14px] leading-7' />
    </div>
  )
}
