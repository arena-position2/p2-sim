'use client'

import { Quote as QuoteIcon } from 'lucide-react'
import { type AtomProps, pick, Rich } from '../shared'

export default function Quote({ props }: AtomProps<'quote'>) {
  const quoteText = pick(props, 'text', 'quote', 'body', 'content')
  const attribution = pick(props, 'attribution', 'author', 'cite', 'source')
  if (!quoteText) return null

  return (
    <blockquote className='aurora-g relative min-w-0 rounded-2xl border-l-[3px] border-l-[var(--aurora-accent)] px-5 py-4'>
      <QuoteIcon aria-hidden className='mb-2 size-4 text-[var(--aurora-accent)] opacity-70' />
      <div className='text-[15px] text-[var(--aurora-text)] italic leading-relaxed'>
        <Rich value={quoteText} className='text-[15px] leading-relaxed' />
      </div>
      {attribution ? (
        <footer className='mt-2.5 font-medium text-[12px] text-[var(--aurora-text3)] not-italic'>
          — {attribution}
        </footer>
      ) : null}
    </blockquote>
  )
}
