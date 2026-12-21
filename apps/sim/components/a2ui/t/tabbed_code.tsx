'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, Pill, pick, rec, records, text } from '../shared'

export default function TabbedCode({ props, emit }: AtomProps<'tabbed_code'>) {
  const raw = rec(props)
  const tabs = records(props.tabs)
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const id = useId()

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  if (!tabs.length) return null

  const safeIndex = Math.min(active, tabs.length - 1)
  const current = tabs[safeIndex] ?? tabs[0]
  const code = pick(current, 'code', 'content', 'text')
  const language = text(current.language)
  const filename = text(current.filename)

  const handleCopy = async () => {
    if (!code) return
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
      }
      setCopied(true)
      emit('press')
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <AtomCard
      title={text(raw.title) || undefined}
      className='!p-0 overflow-hidden'
      bodyClassName='flex flex-col'
    >
      <div className='flex flex-wrap items-center justify-between gap-2 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3 pt-1'>
        <div
          role='tablist'
          aria-label='Code tabs'
          className='flex min-w-0 items-center gap-0.5 overflow-x-auto'
        >
          {tabs.map((tab, index) => {
            const isActive = index === safeIndex
            const label = pick(tab, 'label', 'filename', 'language', 'title') || `Tab ${index + 1}`
            return (
              <button
                key={index}
                id={`${id}-tab-${index}`}
                type='button'
                role='tab'
                aria-selected={isActive}
                aria-controls={`${id}-panel`}
                onClick={() => {
                  setActive(index)
                  setCopied(false)
                  emit('change')
                }}
                className={`shrink-0 cursor-pointer border-b-2 px-3 py-2 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                  isActive
                    ? 'border-[var(--aurora-accent)] text-[var(--aurora-accent)]'
                    : 'border-transparent text-[var(--aurora-text3)] hover:text-[var(--aurora-text)]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className='flex shrink-0 items-center gap-2 pb-1'>
          {language ? <Pill tone='neutral'>{language}</Pill> : null}
          <button
            type='button'
            onClick={handleCopy}
            aria-label={copied ? 'Copied code' : 'Copy code'}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-2.5 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {copied ? (
              <Check className='size-3.5 text-[var(--aurora-done)]' />
            ) : (
              <Copy className='size-3.5' />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div
        role='tabpanel'
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${safeIndex}`}
        className='min-w-0 bg-[var(--aurora-inset)]'
      >
        {filename && filename !== pick(current, 'label', 'language') ? (
          <div className='border-[var(--aurora-line)] border-b px-4 py-1.5 font-mono text-[11px] text-[var(--aurora-text3)]'>
            {filename}
          </div>
        ) : null}
        <pre className='m-0 overflow-x-auto p-4 font-mono text-[12.5px] text-[var(--aurora-text)] leading-relaxed'>
          <code>{code}</code>
        </pre>
      </div>
    </AtomCard>
  )
}
