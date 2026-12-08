'use client'

import { useState } from 'react'
import { Check, Code2, Copy } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  EmptyNote,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'

const GIST_ID_RE = /^[a-zA-Z0-9_-]+(\/[a-fA-F0-9]{6,64})?$/

function resolveGistUrl(urlProp: unknown, gistId: string): string | undefined {
  const rawUrl = safeUrl(urlProp)
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      if (parsed.protocol === 'https:' && parsed.hostname === 'gist.github.com') {
        return rawUrl
      }
    } catch {
      // Fall through to gist_id.
    }
  }
  if (GIST_ID_RE.test(gistId)) {
    return `https://gist.github.com/${gistId}`
  }
  return undefined
}

export default function EmbedGist({ props, emit }: AtomProps<'embed_gist'>) {
  const raw = rec(props)
  const gistId = text(props.gist_id).trim()
  const gistUrl = resolveGistUrl(props.url, gistId)
  const title =
    pick(raw, 'title', 'filename', 'label') || (gistId ? `Gist ${gistId}` : 'GitHub Gist')
  const description = pick(raw, 'description', 'summary')
  const code = pick(raw, 'code', 'content', 'snippet')
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const target = code || gistUrl
    if (!target || typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(target)
      setCopied(true)
      emit('press')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  if (!gistUrl && !code) {
    return (
      <AtomCard eyebrow='GitHub Gist' title='GitHub Gist'>
        <EmptyNote>Provide a valid gist_id or GitHub Gist URL.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      eyebrow='GitHub Gist'
      title={
        <span className='inline-flex items-center gap-2'>
          <Code2 className='size-4 shrink-0 text-[var(--aurora-accent)]' />
          <span className='truncate font-mono text-[14px]'>{title}</span>
        </span>
      }
      subtitle={description || undefined}
      actions={
        <div className='flex items-center gap-1.5'>
          {code || gistUrl ? (
            <button
              type='button'
              onClick={handleCopy}
              className='inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {copied ? (
                <Check className='size-3.5 text-[var(--aurora-done)]' />
              ) : (
                <Copy className='size-3.5' />
              )}
              {copied ? 'Copied' : code ? 'Copy code' : 'Copy link'}
            </button>
          ) : null}
          {gistUrl ? (
            <ActionLink
              label='Open Gist'
              href={gistUrl}
              variant='secondary'
              onClick={() => emit('press')}
            />
          ) : null}
        </div>
      }
    >
      {code ? (
        <pre className='overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3.5 font-mono text-[12px] text-[var(--aurora-text)] leading-relaxed'>
          <code>{code}</code>
        </pre>
      ) : (
        <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-3 font-mono text-[12px] text-[var(--aurora-text2)]'>
          <span className='min-w-0 truncate'>{gistUrl}</span>
          <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>gist.github.com</span>
        </div>
      )}
    </AtomCard>
  )
}
