'use client'

import { ArrowUpRight, Share2 } from 'lucide-react'
import { AtomCard, type AtomProps, isRec, list, pick, safeUrl, text } from '../shared'

interface SocialLink {
  label: string
  href?: string
}

function parseLinks(raw: unknown): SocialLink[] {
  if (isRec(raw)) {
    return Object.entries(raw)
      .map(([k, v]) => ({ label: k.trim(), href: safeUrl(v) }))
      .filter((entry) => Boolean(entry.label))
  }
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (isRec(item)) {
          return {
            label: pick(item, 'platform', 'label', 'name', 'title'),
            href: safeUrl(item.url ?? item.href ?? item.link),
          }
        }
        const url = safeUrl(item)
        return url ? { label: 'Follow', href: url } : { label: '', href: undefined }
      })
      .filter((entry) => Boolean(entry.label))
  }
  const single = list(raw)
  const out: SocialLink[] = []
  for (const item of single) {
    const url = safeUrl(item)
    if (url) out.push({ label: 'Follow', href: url })
  }
  return out
}

export default function FollowCta({ props, emit }: AtomProps<'follow_cta'>) {
  const message = text(props.message, 'Follow for more')
  const links = parseLinks(props.platform_links)

  return (
    <AtomCard bodyClassName='flex flex-wrap items-center justify-between gap-3'>
      <div className='flex min-w-0 items-center gap-2.5'>
        <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--aurora-accent)]/30 bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
          <Share2 aria-hidden='true' className='size-4' />
        </span>
        <span className='min-w-0 font-semibold text-[14px] text-[var(--aurora-text)]'>
          {message}
        </span>
      </div>
      {links.length ? (
        <div className='flex flex-wrap items-center gap-2'>
          {links.map((item, index) =>
            item.href ? (
              <a
                key={`${item.label}-${index}`}
                href={item.href}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => emit('press')}
                className='inline-flex items-center gap-1.5 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-semibold text-[13px] text-[var(--aurora-text)] transition-colors hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <span>{item.label}</span>
                <ArrowUpRight aria-hidden='true' className='size-3.5 opacity-70' />
              </a>
            ) : (
              <button
                key={`${item.label}-${index}`}
                type='button'
                onClick={() => emit('press')}
                className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-semibold text-[13px] text-[var(--aurora-text)] transition-colors hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <span>{item.label}</span>
              </button>
            )
          )}
        </div>
      ) : null}
    </AtomCard>
  )
}
