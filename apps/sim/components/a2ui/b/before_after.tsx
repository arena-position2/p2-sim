'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, Pill, text } from '../shared'

function CodePanel({
  label,
  code,
  language,
  variant,
  onCopy,
}: {
  label: string
  code: string
  language: string
  variant: 'before' | 'after'
  onCopy: () => void
}) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {})
    }
    setCopied(true)
    onCopy()
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 1600)
  }

  const isBefore = variant === 'before'

  return (
    <div
      className='flex min-w-0 flex-col overflow-hidden rounded-xl border'
      style={{
        borderColor: isBefore
          ? 'color-mix(in srgb, var(--aurora-bad-text) 32%, var(--aurora-line))'
          : 'color-mix(in srgb, var(--aurora-done) 32%, var(--aurora-line))',
      }}
    >
      <div
        className='flex items-center justify-between gap-2 px-3 py-2 font-semibold text-[12px]'
        style={{
          background: isBefore ? 'var(--aurora-bad-bg)' : 'var(--aurora-done-bg)',
          color: isBefore ? 'var(--aurora-bad-text)' : 'var(--aurora-done)',
        }}
      >
        <span className='inline-flex min-w-0 items-center gap-1.5 truncate'>
          {isBefore ? <X className='size-3.5 shrink-0' /> : <Check className='size-3.5 shrink-0' />}
          <span className='truncate'>{label}</span>
        </span>
        <div className='flex shrink-0 items-center gap-1.5'>
          {language ? <Pill tone='neutral'>{language}</Pill> : null}
          <button
            type='button'
            onClick={handleCopy}
            aria-label={`Copy ${label} code`}
            className='inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {copied ? (
              <Check className='size-3 text-[var(--aurora-done)]' />
            ) : (
              <Copy className='size-3' />
            )}
          </button>
        </div>
      </div>
      <pre className='m-0 flex-1 overflow-x-auto bg-[var(--aurora-inset)] p-3.5 font-mono text-[12px] text-[var(--aurora-text)] leading-relaxed'>
        <code>{code}</code>
      </pre>
    </div>
  )
}

export default function BeforeAfter({ props, emit }: AtomProps<'before_after'>) {
  const beforeCode = text(props.before)
  const afterCode = text(props.after)
  const beforeLabel = text(props.before_label, 'Before')
  const afterLabel = text(props.after_label, 'After')
  const language = text(props.language)
  const caption = text(props.caption)

  if (!beforeCode && !afterCode) {
    return (
      <AtomCard>
        <EmptyNote>No code comparison provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      as='figure'
      footer={
        caption ? (
          <figcaption className='text-center text-[12px] text-[var(--aurora-text3)]'>
            {caption}
          </figcaption>
        ) : undefined
      }
    >
      <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
        <CodePanel
          label={beforeLabel}
          code={beforeCode}
          language={language}
          variant='before'
          onCopy={() => emit('press')}
        />
        <CodePanel
          label={afterLabel}
          code={afterCode}
          language={language}
          variant='after'
          onCopy={() => emit('press')}
        />
      </div>
    </AtomCard>
  )
}
