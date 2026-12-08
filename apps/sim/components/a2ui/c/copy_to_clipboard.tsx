'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { type AtomProps, text } from '../shared'

export default function CopyToClipboard({ props, emit }: AtomProps<'copy_to_clipboard'>) {
  const display = text(props.text) || text(props.value)
  const copyValue = text(props.value) || display
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  if (!display && !copyValue) return null

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyValue)
      }
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
    emit('press')
  }

  return (
    <span className='inline-flex max-w-full items-center gap-2 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-2.5 py-1 font-mono text-[13px] text-[var(--aurora-text)]'>
      <span className='truncate'>{display}</span>
      <button
        type='button'
        onClick={handleCopy}
        title={copied ? 'Copied' : 'Copy to clipboard'}
        aria-label={copied ? 'Copied to clipboard' : `Copy ${display}`}
        className='inline-flex shrink-0 cursor-pointer items-center justify-center rounded p-0.5 text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        {copied ? (
          <Check aria-hidden className='size-3.5 text-[var(--aurora-done)]' />
        ) : (
          <Copy aria-hidden className='size-3.5' />
        )}
      </button>
    </span>
  )
}
