'use client'

import { Quote } from 'lucide-react'
import { AtomCard, type AtomProps, pick, Rich, rec, text } from '../shared'

export default function Blockquote({ props }: AtomProps<'blockquote'>) {
  const raw = rec(props)
  const content = pick(raw, 'text', 'quote', 'body')
  const attribution = pick(raw, 'attribution', 'author', 'cite')

  if (!content) return null

  return (
    <AtomCard
      as='figure'
      className='relative overflow-hidden border-l-4 border-l-[var(--aurora-accent)]'
      style={{
        background: 'color-mix(in srgb, var(--aurora-accent) 7%, var(--aurora-glass2))',
      }}
    >
      <Quote
        aria-hidden
        className='pointer-events-none absolute top-3 right-4 size-8 text-[var(--aurora-accent)] opacity-15'
      />
      <blockquote className='relative z-10 m-0'>
        <Rich value={content} className='text-[var(--aurora-text)] italic' />
        {attribution ? (
          <figcaption className='mt-2.5 text-right font-medium text-[12px] text-[var(--aurora-text3)]'>
            — <cite className='not-italic'>{text(attribution)}</cite>
          </figcaption>
        ) : null}
      </blockquote>
    </AtomCard>
  )
}
