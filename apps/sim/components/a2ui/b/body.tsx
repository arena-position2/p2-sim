'use client'

import { type AtomProps, pick, Rich, rec } from '../shared'

export default function Body({ props }: AtomProps<'body'>) {
  const raw = rec(props)
  const content = pick(raw, 'text', 'body', 'content')
  if (!content) return null
  return <Rich value={content} className='text-[14px] text-[var(--aurora-text)] leading-relaxed' />
}
