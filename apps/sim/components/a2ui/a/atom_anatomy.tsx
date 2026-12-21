'use client'

import { useState } from 'react'
import { Check, Copy, Hexagon } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, isRec, type Rec, text } from '../shared'
import { AtomBlocks, blockType, hasBlocks } from '../shared/blocks'

function parseSchema(raw: unknown): { obj: Rec | null; display: string } {
  if (isRec(raw)) {
    return { obj: raw, display: JSON.stringify(raw, null, 2) }
  }
  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim()
    if (trimmed.length < 200000) {
      try {
        const parsed: unknown = JSON.parse(trimmed)
        if (isRec(parsed)) {
          return { obj: parsed, display: JSON.stringify(parsed, null, 2) }
        }
      } catch {
        // Keep raw string for display
      }
    }
    return { obj: null, display: trimmed }
  }
  return { obj: null, display: '' }
}

export default function AtomAnatomy({ props, emit }: AtomProps<'atom_anatomy'>) {
  const label = text(props.label, 'atom')
  const accent = color(props.accent)
  const { obj, display } = parseSchema(props.schema)
  const [copied, setCopied] = useState(false)

  if (!display) {
    return (
      <AtomCard title={label}>
        <EmptyNote>No atom schema provided.</EmptyNote>
      </AtomCard>
    )
  }

  const nestedType = obj ? blockType(obj) : ''
  const canRender = Boolean(obj && nestedType && nestedType !== 'atom_anatomy' && hasBlocks([obj]))

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(display).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
    emit('press')
  }

  return (
    <AtomCard
      className='overflow-hidden p-0 sm:p-0'
      style={{ borderColor: `color-mix(in srgb, ${accent} 30%, var(--aurora-line))` }}
    >
      <div
        className='flex items-center justify-between gap-2 border-b px-4 py-2.5'
        style={{
          borderColor: `color-mix(in srgb, ${accent} 25%, var(--aurora-line))`,
          backgroundColor: `color-mix(in srgb, ${accent} 8%, transparent)`,
        }}
      >
        <div
          className='flex items-center gap-2 font-bold text-[11px] uppercase tracking-[0.1em]'
          style={{ color: accent }}
        >
          <Hexagon className='size-3.5' />
          <span>{label}</span>
        </div>
        <button
          type='button'
          onClick={handleCopy}
          aria-label='Copy JSON schema'
          className='inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-0.5 font-medium text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {copied ? (
            <Check className='size-3 text-[var(--aurora-done)]' />
          ) : (
            <Copy className='size-3' />
          )}
          {copied ? 'Copied' : 'Copy JSON'}
        </button>
      </div>

      <div className='grid grid-cols-1 divide-y divide-[var(--aurora-line)] md:grid-cols-2 md:divide-x md:divide-y-0'>
        <div className='min-w-0 p-4 sm:p-5'>
          <div className='mb-2.5 font-bold text-[10.5px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            Rendered
          </div>
          {canRender && obj ? (
            <AtomBlocks blocks={obj} />
          ) : (
            <EmptyNote>Could not render preview for this schema.</EmptyNote>
          )}
        </div>

        <div className='min-w-0 bg-[var(--aurora-inset)] p-4 sm:p-5'>
          <div className='mb-2.5 font-bold text-[10.5px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            Schema
          </div>
          <pre className='m-0 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[12px] text-[var(--aurora-text)] leading-6'>
            <code>{display}</code>
          </pre>
        </div>
      </div>
    </AtomCard>
  )
}
