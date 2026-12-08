'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { type AtomProps, EmptyNote, text } from '../shared'

export default function Code({ props, emit }: AtomProps<'code'>) {
  const language = text(props.language)
  const content = text(props.content)
  const [copied, setCopied] = useState(false)

  if (!content) {
    return <EmptyNote>No code provided</EmptyNote>
  }

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      // Clipboard may be unavailable
    }
    emit('press')
  }

  return (
    <div className='min-w-0 overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
      <div className='flex items-center justify-between gap-2 border-[var(--aurora-line)] border-b px-3.5 py-2'>
        <span className='font-mono font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
          {language || 'text'}
        </span>
        <button
          type='button'
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code'}
          className='inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {copied ? (
            <Check className='size-3 text-[var(--aurora-done)]' />
          ) : (
            <Copy className='size-3' />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className='overflow-x-auto p-3.5 font-mono text-[12.5px] text-[var(--aurora-text)] leading-relaxed'>
        <code>{content}</code>
      </pre>
    </div>
  )
}
