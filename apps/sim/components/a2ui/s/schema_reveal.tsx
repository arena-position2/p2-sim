'use client'

import { useEffect, useState } from 'react'
import { Check, Code2, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, text } from '../shared'

function readPageSchema(): string | null {
  if (typeof window === 'undefined') return null
  const win = window as Window & { __A2UI_SCHEMA__?: unknown }
  if (win.__A2UI_SCHEMA__) {
    return JSON.stringify(win.__A2UI_SCHEMA__, null, 2)
  }
  const match = window.location.search.match(/[?&]p=([^&]*)/)
  if (match?.[1]) {
    try {
      const b64 = decodeURIComponent(match[1])
      const bin = atob(b64)
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i)
      const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes))
      return JSON.stringify(parsed, null, 2)
    } catch {
      return null
    }
  }
  return null
}

export default function SchemaReveal({ props, element }: AtomProps<'schema_reveal'>) {
  const title = text(props.title, 'This page was built from this schema')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const [schemaText, setSchemaText] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const found = readPageSchema()
    if (found) {
      setSchemaText(found)
    } else if (element) {
      setSchemaText(JSON.stringify(element, null, 2))
    }
  }, [element])

  const handleCopy = () => {
    if (!schemaText || typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard
      .writeText(schemaText)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {})
  }

  return (
    <AtomCard
      eyebrow={title}
      title={
        <span className='inline-flex items-center gap-1.5 font-mono text-[13px]'>
          <Code2 className='size-4' style={{ color: accent }} aria-hidden />
          schema.json
        </span>
      }
      actions={
        schemaText ? (
          <button
            type='button'
            onClick={handleCopy}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold text-[12px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            style={{ background: accent }}
          >
            {copied ? (
              <Check className='size-3.5' aria-hidden />
            ) : (
              <Copy className='size-3.5' aria-hidden />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        ) : null
      }
    >
      {schemaText ? (
        <pre className='max-h-[420px] overflow-auto rounded-xl bg-[var(--aurora-inset)] p-3.5 font-mono text-[12px] text-[var(--aurora-text)] leading-relaxed'>
          {schemaText}
        </pre>
      ) : (
        <EmptyNote>Schema viewer — no page schema payload found.</EmptyNote>
      )}
    </AtomCard>
  )
}
