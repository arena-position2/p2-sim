'use client'

import { useEffect, useState } from 'react'
import { AtomCard, type AtomProps, color, pick, rec, safeUrl, text } from '../shared'

interface UrlPart {
  segment: string
  label: string
  color: string
}

const EXAMPLE_URL =
  'https://renderer.example.com/api/render?payload=eyJ0eXBlIjoiZGVtbyJ9&theme=light'

function parseUrlParts(rawUrl: string, accent: string): UrlPart[] {
  const trimmed = rawUrl.trim()
  const payloadIndex = trimmed.indexOf('?p=')
  if (payloadIndex > -1) {
    const base = trimmed.slice(0, payloadIndex)
    const payload = trimmed.slice(payloadIndex + 3)
    const displayPayload = payload.length > 60 ? `${payload.slice(0, 60)}…` : payload
    return [
      { segment: base, label: 'Endpoint', color: 'var(--aurora-c2)' },
      { segment: '?p=', label: '?p= parameter', color: 'var(--aurora-done)' },
      { segment: displayPayload, label: 'Encoded payload', color: accent },
    ]
  }

  try {
    const parsed = new URL(trimmed)
    const parts: UrlPart[] = [
      { segment: `${parsed.protocol}//`, label: 'Protocol', color: 'var(--aurora-done)' },
      { segment: parsed.host, label: 'Host', color: accent },
    ]
    if (parsed.pathname && parsed.pathname !== '/') {
      parts.push({ segment: parsed.pathname, label: 'Path', color: 'var(--aurora-c2)' })
    }
    if (parsed.search) {
      const displaySearch =
        parsed.search.length > 64 ? `${parsed.search.slice(0, 64)}…` : parsed.search
      parts.push({ segment: displaySearch, label: 'Query', color: 'var(--aurora-warn-text)' })
    }
    if (parsed.hash) {
      parts.push({ segment: parsed.hash, label: 'Fragment', color: 'var(--aurora-c4)' })
    }
    return parts
  } catch {
    return [{ segment: trimmed || EXAMPLE_URL, label: 'URL', color: accent }]
  }
}

export default function UrlAnatomy({ props }: AtomProps<'url_anatomy'>) {
  const raw = rec(props)
  const accent = color(props.accent)
  const title = pick(raw, 'title', 'label') || 'How the URL works'
  const explicitUrl = safeUrl(raw.url)

  const [displayUrl, setDisplayUrl] = useState<string>(explicitUrl ?? EXAMPLE_URL)

  useEffect(() => {
    if (explicitUrl) {
      setDisplayUrl(explicitUrl)
      return
    }
    if (typeof window !== 'undefined' && window.location?.href) {
      const href = window.location.href
      if (/^https?:\/\//i.test(href)) {
        setDisplayUrl(href)
      }
    }
  }, [explicitUrl])

  const parts = parseUrlParts(displayUrl, accent)

  return (
    <AtomCard eyebrow='URL Anatomy' title={title} bodyClassName='flex flex-col gap-3'>
      <div className='overflow-x-auto break-all rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-4 py-3 font-mono text-[13px] leading-relaxed'>
        {parts.map((part, idx) => (
          <span
            key={idx}
            className='inline rounded px-1 py-0.5 font-semibold'
            style={{
              color: part.color,
              background: `color-mix(in srgb, ${part.color} 14%, transparent)`,
            }}
          >
            {text(part.segment)}
          </span>
        ))}
      </div>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--aurora-text2)]'>
        {parts.map((part, idx) => (
          <span key={idx} className='inline-flex items-center gap-1.5'>
            <span
              aria-hidden
              className='size-2.5 shrink-0 rounded-sm'
              style={{ background: part.color }}
            />
            <span>{part.label}</span>
          </span>
        ))}
      </div>
    </AtomCard>
  )
}
