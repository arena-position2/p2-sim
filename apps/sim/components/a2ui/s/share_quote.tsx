'use client'

import { useState } from 'react'
import { Check, Copy, ExternalLink, Quote } from 'lucide-react'
import { type AtomProps, pick, rec } from '../shared'

export default function ShareQuote({ props, emit }: AtomProps<'share_quote'>) {
  const raw = rec(props)
  const quoteText = pick(raw, 'text', 'quote', 'body', 'content')
  const author = pick(raw, 'author', 'attribution', 'source')
  const [copied, setCopied] = useState(false)

  if (!quoteText) return null

  const formatted = author ? `"${quoteText}" — ${author}` : `"${quoteText}"`
  const tweetBody = (quoteText.slice(0, 200) + (author ? ` — ${author}` : '')).trim()
  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetBody)}`

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formatted)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // Clipboard unavailable in restricted contexts
    }
    emit('press')
  }

  return (
    <figure className='min-w-0 rounded-2xl border border-[var(--aurora-line)] border-l-4 border-l-[var(--aurora-accent)] bg-[var(--aurora-glass2)] px-5 py-4'>
      <div className='flex items-start gap-3'>
        <Quote
          aria-hidden
          className='mt-1 size-4 shrink-0 text-[var(--aurora-accent)] opacity-75'
        />
        <blockquote className='min-w-0 flex-1 text-[15px] text-[var(--aurora-text)] italic leading-relaxed'>
          &ldquo;{quoteText}&rdquo;
        </blockquote>
      </div>

      <figcaption className='mt-3 flex flex-wrap items-center justify-between gap-2 pl-7'>
        {author ? (
          <span className='font-semibold text-[13px] text-[var(--aurora-accent)]'>— {author}</span>
        ) : (
          <span />
        )}

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={handleCopy}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {copied ? (
              <Check aria-hidden className='size-3.5 text-[var(--aurora-done)]' />
            ) : (
              <Copy aria-hidden className='size-3.5' />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <a
            href={tweetUrl}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() => emit('press')}
            className='inline-flex items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            Share
            <ExternalLink aria-hidden className='size-3' />
          </a>
        </div>
      </figcaption>
    </figure>
  )
}
