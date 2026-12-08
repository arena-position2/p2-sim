'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Copy, Maximize2, Minimize2 } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, Pill, rec, text } from '../shared'

function JsonNode({
  name,
  value,
  depth,
  collapseSignal,
  defaultExpanded,
}: {
  name?: string
  value: unknown
  depth: number
  collapseSignal: { version: number; expand: boolean }
  defaultExpanded: boolean
}) {
  const [open, setOpen] = useState(defaultExpanded)

  useEffect(() => {
    if (collapseSignal.version > 0) {
      setOpen(collapseSignal.expand)
    }
  }, [collapseSignal.version, collapseSignal.expand])

  const isArray = Array.isArray(value)
  const isObject = typeof value === 'object' && value !== null && !isArray

  if (!isArray && !isObject) {
    let rendered: string
    let colorClass = 'text-[var(--aurora-text)]'
    if (typeof value === 'string') {
      rendered = `"${value}"`
      colorClass = 'text-[var(--aurora-done)]'
    } else if (typeof value === 'number') {
      rendered = String(value)
      colorClass = 'text-[var(--aurora-c2)]'
    } else if (typeof value === 'boolean') {
      rendered = value ? 'true' : 'false'
      colorClass = 'text-[var(--aurora-warn-text)]'
    } else {
      rendered = 'null'
      colorClass = 'text-[var(--aurora-text3)] italic'
    }

    return (
      <div className='flex items-baseline gap-1.5 py-0.5 leading-5'>
        {name !== undefined ? (
          <span className='shrink-0 text-[var(--aurora-accent)]'>
            &quot;{name}&quot;<span className='text-[var(--aurora-text3)]'>:</span>
          </span>
        ) : null}
        <span className={`min-w-0 break-all ${colorClass}`}>{rendered}</span>
      </div>
    )
  }

  const entries: Array<[string, unknown]> = isArray
    ? value.map((item, idx) => [String(idx), item])
    : Object.entries(value as Record<string, unknown>)
  const openBracket = isArray ? '[' : '{'
  const closeBracket = isArray ? ']' : '}'
  const summary = isArray
    ? `${entries.length} item${entries.length === 1 ? '' : 's'}`
    : `${entries.length} key${entries.length === 1 ? '' : 's'}`

  if (!entries.length) {
    return (
      <div className='flex items-baseline gap-1.5 py-0.5 leading-5'>
        {name !== undefined ? (
          <span className='shrink-0 text-[var(--aurora-accent)]'>
            &quot;{name}&quot;<span className='text-[var(--aurora-text3)]'>:</span>
          </span>
        ) : null}
        <span className='text-[var(--aurora-text3)]'>
          {openBracket}
          {closeBracket}
        </span>
      </div>
    )
  }

  return (
    <div className='leading-5'>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className='inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        {open ? (
          <ChevronDown aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
        ) : (
          <ChevronRight aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
        )}
        {name !== undefined ? (
          <span className='text-[var(--aurora-accent)]'>
            &quot;{name}&quot;<span className='text-[var(--aurora-text3)]'>:</span>
          </span>
        ) : null}
        <span className='text-[var(--aurora-text3)]'>{openBracket}</span>
        {!open ? (
          <>
            <span className='px-1 text-[11px] text-[var(--aurora-text3)]'>{summary}</span>
            <span className='text-[var(--aurora-text3)]'>{closeBracket}</span>
          </>
        ) : null}
      </button>
      {open ? (
        <div className='ml-3.5 border-[var(--aurora-line)] border-l pl-3'>
          {entries.map(([key, child]) => (
            <JsonNode
              key={key}
              name={isArray ? undefined : key}
              value={child}
              depth={depth + 1}
              collapseSignal={collapseSignal}
              defaultExpanded={depth < 1}
            />
          ))}
          <div className='py-0.5 text-[var(--aurora-text3)]'>{closeBracket}</div>
        </div>
      ) : null}
    </div>
  )
}

export default function JsonTreeViewer({ props }: AtomProps<'json_tree_viewer'>) {
  const raw = rec(props)
  const rawData = props.data ?? raw.json
  const title = text(raw.title)
  const [copied, setCopied] = useState(false)
  const [collapseSignal, setCollapseSignal] = useState({ version: 0, expand: true })
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const parsed = useMemo(() => {
    if (rawData === undefined || rawData === null || rawData === '') {
      return { empty: true as const }
    }
    if (typeof rawData === 'string') {
      try {
        const value: unknown = JSON.parse(rawData)
        return {
          empty: false as const,
          valid: true as const,
          value,
          pretty: JSON.stringify(value, null, 2),
        }
      } catch {
        return { empty: false as const, valid: false as const, rawText: rawData }
      }
    }
    try {
      return {
        empty: false as const,
        valid: true as const,
        value: rawData,
        pretty: JSON.stringify(rawData, null, 2),
      }
    } catch {
      return { empty: false as const, valid: false as const, rawText: text(rawData) }
    }
  }, [rawData])

  if (parsed.empty) {
    return (
      <AtomCard title={title || 'JSON'}>
        <EmptyNote>No JSON data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const copyPayload = parsed.valid ? parsed.pretty : parsed.rawText

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(copyPayload).catch(() => {})
      setCopied(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <AtomCard
      title={title || 'JSON'}
      actions={
        <div className='flex items-center gap-1'>
          {!parsed.valid ? <Pill tone='warning'>Raw text</Pill> : null}
          {parsed.valid ? (
            <>
              <button
                type='button'
                aria-label='Expand all nodes'
                onClick={() => setCollapseSignal((s) => ({ version: s.version + 1, expand: true }))}
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                title='Expand all'
              >
                <Maximize2 aria-hidden className='size-3.5' />
              </button>
              <button
                type='button'
                aria-label='Collapse all nodes'
                onClick={() =>
                  setCollapseSignal((s) => ({ version: s.version + 1, expand: false }))
                }
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                title='Collapse all'
              >
                <Minimize2 aria-hidden className='size-3.5' />
              </button>
            </>
          ) : null}
          <button
            type='button'
            aria-label='Copy JSON'
            onClick={handleCopy}
            className='inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {copied ? (
              <Check aria-hidden className='size-3 text-[var(--aurora-done)]' />
            ) : (
              <Copy aria-hidden className='size-3' />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      }
    >
      <div className='max-h-[420px] overflow-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3 font-mono text-[12px]'>
        {parsed.valid ? (
          <JsonNode
            value={parsed.value}
            depth={0}
            collapseSignal={collapseSignal}
            defaultExpanded
          />
        ) : (
          <pre className='m-0 whitespace-pre-wrap break-all text-[var(--aurora-text)]'>
            {parsed.rawText}
          </pre>
        )}
      </div>
    </AtomCard>
  )
}
