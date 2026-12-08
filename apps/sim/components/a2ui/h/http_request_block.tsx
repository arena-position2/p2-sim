'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, isRec, text } from '../shared'

const METHOD_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  GET: {
    bg: 'bg-blue-500/15',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-500/30',
  },
  POST: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/30',
  },
  PUT: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
  DELETE: {
    bg: 'bg-rose-500/15',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/30',
  },
  PATCH: {
    bg: 'bg-violet-500/15',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-500/30',
  },
}

function formatBody(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2)
  } catch {
    return raw
  }
}

export default function HttpRequestBlock({ props, emit }: AtomProps<'http_request_block'>) {
  const [copied, setCopied] = useState(false)

  const method = (text(props.method, 'GET').trim().toUpperCase() || 'GET').slice(0, 12)
  const url = text(props.url).trim()
  const bodyRaw =
    typeof props.body === 'string'
      ? props.body
      : isRec(props.body)
        ? JSON.stringify(props.body, null, 2)
        : text(props.body)
  const formattedBody = formatBody(bodyRaw)

  const headerEntries: Array<[string, string]> = []
  if (isRec(props.headers)) {
    for (const [k, v] of Object.entries(props.headers)) {
      const val = text(v)
      if (k) headerEntries.push([k, val])
    }
  } else if (Array.isArray(props.headers)) {
    for (const item of props.headers) {
      if (isRec(item)) {
        const k = text(item.name ?? item.key ?? item.header)
        const v = text(item.value)
        if (k) headerEntries.push([k, v])
      } else {
        const line = text(item).trim()
        if (!line) continue
        const idx = line.indexOf(':')
        if (idx > 0) headerEntries.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()])
        else headerEntries.push([line, ''])
      }
    }
  }

  const badge = METHOD_STYLES[method] ?? {
    bg: 'bg-[var(--aurora-glass2)]',
    text: 'text-[var(--aurora-text2)]',
    border: 'border-[var(--aurora-line2)]',
  }

  const handleCopy = () => {
    const lines = [`${method} ${url || '/'}`]
    for (const [k, v] of headerEntries) lines.push(v ? `${k}: ${v}` : k)
    if (formattedBody) lines.push('', formattedBody)
    const snippet = lines.join('\n')
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
    emit('press')
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2'>
        <div className='flex min-w-0 flex-1 items-center gap-2.5'>
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 font-bold font-mono text-[11px] tracking-wide ${badge.bg} ${badge.text} ${badge.border}`}
          >
            {method}
          </span>
          <code className='min-w-0 truncate font-mono text-[13px] text-[var(--aurora-text)]'>
            {url || '/'}
          </code>
        </div>
        <button
          type='button'
          onClick={handleCopy}
          aria-label='Copy HTTP request'
          className='inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {copied ? (
            <Check aria-hidden className='size-3 text-[var(--aurora-done)]' />
          ) : (
            <Copy aria-hidden className='size-3' />
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {headerEntries.length > 0 ? (
        <div className='flex flex-col gap-1'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            Headers
          </div>
          <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 font-mono text-[12px]'>
            {headerEntries.map(([k, v], idx) => (
              <div key={idx} className='break-all py-0.5 leading-relaxed'>
                <span className='text-[var(--aurora-text3)]'>
                  {k}
                  {v ? ':' : ''}
                </span>{' '}
                {v ? <span className='text-[var(--aurora-text)]'>{v}</span> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {formattedBody ? (
        <div className='flex flex-col gap-1'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            Body
          </div>
          <pre className='overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 font-mono text-[12px] text-[var(--aurora-text)] leading-relaxed'>
            {formattedBody}
          </pre>
        </div>
      ) : null}
    </AtomCard>
  )
}
