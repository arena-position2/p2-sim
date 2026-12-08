'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, color, pick, text } from '../shared'

export default function CopyPrompt({ props, emit }: AtomProps<'copy_prompt'>) {
  const prompt = pick(props, 'prompt', 'text', 'content')
  const label = text(props.label, 'Copy this prompt')
  const accent = color(props.accent)
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt)
      }
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
    emit('press')
  }

  return (
    <AtomCard className='!p-0 overflow-hidden' bodyClassName='flex flex-col'>
      <div className='flex items-center justify-between gap-3 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-4 py-2.5'>
        <span className='truncate font-semibold text-[12px] text-[var(--aurora-text2)]'>
          {label}
        </span>
        <button
          type='button'
          onClick={handleCopy}
          aria-label={copied ? 'Copied prompt' : 'Copy prompt'}
          className='inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold text-[12px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          style={{ background: copied ? 'var(--aurora-done)' : accent }}
        >
          {copied ? (
            <Check aria-hidden className='size-3.5' />
          ) : (
            <Copy aria-hidden className='size-3.5' />
          )}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      <pre className='max-h-72 overflow-y-auto whitespace-pre-wrap break-words bg-[var(--aurora-inset)] p-4 font-mono text-[13px] text-[var(--aurora-text)] leading-relaxed'>
        {prompt || '—'}
      </pre>
    </AtomCard>
  )
}
