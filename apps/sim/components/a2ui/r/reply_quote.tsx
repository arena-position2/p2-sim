'use client'

import { X } from 'lucide-react'
import { type AtomProps, bool, pick, text } from '../shared'

export default function ReplyQuote({ props, emit }: AtomProps<'reply_quote'>) {
  const author = text(props.author)
  const quoted = pick(props, 'text', 'body', 'message')
  if (!author && !quoted) return null

  return (
    <div className='flex min-w-0 items-start gap-2 rounded-xl border-[var(--aurora-accent)] border-l-2 bg-[var(--aurora-glass2)] px-3 py-2'>
      <div className='min-w-0 flex-1'>
        {author ? (
          <div className='truncate font-semibold text-[12px] text-[var(--aurora-accent)]'>
            {author}
          </div>
        ) : null}
        {quoted ? (
          <div className='line-clamp-2 text-[12.5px] text-[var(--aurora-text2)] leading-snug'>
            {quoted}
          </div>
        ) : null}
      </div>
      {bool(props.dismissable) ? (
        <button
          type='button'
          aria-label='Dismiss reply'
          onClick={() => emit('dismiss')}
          className='inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-text)]'
        >
          <X aria-hidden className='size-3.5' />
        </button>
      ) : null}
    </div>
  )
}
