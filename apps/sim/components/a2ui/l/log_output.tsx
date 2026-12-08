'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Terminal } from 'lucide-react'
import { type AtomProps, EmptyNote, pick, text } from '../shared'

function lineColor(line: string): string {
  if (/\b(ERROR|FATAL|CRITICAL|FAIL(ED)?)\b/i.test(line)) return 'text-rose-400'
  if (/\b(WARN(ING)?)\b/i.test(line)) return 'text-amber-300'
  if (/\b(INFO|OK|DONE|SUCCESS)\b/i.test(line)) return 'text-sky-300'
  if (/\b(DEBUG|TRACE)\b/i.test(line)) return 'text-slate-500'
  return 'text-slate-300'
}

export default function LogOutput({ props }: AtomProps<'log_output'>) {
  const rawLogs = Array.isArray(props.logs)
    ? props.logs.map((item) => text(item)).join('\n')
    : pick(props, 'logs', 'text', 'content', 'output')
  const title = text(props.title, 'Console Output')
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  if (!rawLogs.trim()) {
    return <EmptyNote>No log output available.</EmptyNote>
  }

  const lines = rawLogs.split(/\r?\n/)

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(rawLogs)
        setCopied(true)
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  }

  return (
    <section className='min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117] shadow-[var(--aurora-shadow)]'>
      <header className='flex items-center justify-between gap-2 border-slate-800 border-b bg-slate-900/70 px-4 py-2'>
        <div className='flex min-w-0 items-center gap-2 font-medium text-[12px] text-slate-300'>
          <Terminal aria-hidden className='size-3.5 shrink-0 text-slate-400' />
          <span className='truncate'>{title}</span>
          <span className='font-mono text-[11px] text-slate-500'>{lines.length} lines</span>
        </div>
        <button
          type='button'
          onClick={handleCopy}
          aria-label='Copy log output'
          className='inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 font-medium text-[11px] text-slate-300 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {copied ? (
            <Check aria-hidden className='size-3 text-emerald-400' />
          ) : (
            <Copy aria-hidden className='size-3' />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </header>
      <div className='max-h-[320px] overflow-auto px-4 py-3'>
        <pre className='m-0 whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed'>
          {lines.map((line, idx) => (
            <div key={idx} className={lineColor(line)}>
              {line || '\u00a0'}
            </div>
          ))}
        </pre>
      </div>
    </section>
  )
}
