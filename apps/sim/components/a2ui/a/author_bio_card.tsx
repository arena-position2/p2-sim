'use client'

import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  EmptyNote,
  isRec,
  pick,
  Rich,
  safeUrl,
  text,
} from '../shared'

interface AuthorLink {
  label: string
  href: string
}

function parseLinks(raw: unknown): AuthorLink[] {
  const result: AuthorLink[] = []
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!isRec(item)) continue
      const href = safeUrl(item.url ?? item.href)
      const label = pick(item, 'label', 'name', 'platform', 'title')
      if (href && label) result.push({ label, href })
    }
    return result
  }
  if (isRec(raw)) {
    for (const [key, val] of Object.entries(raw)) {
      const href = safeUrl(val)
      if (href && key.trim()) result.push({ label: key.trim(), href })
    }
  }
  return result
}

export default function AuthorBioCard({ props, emit }: AtomProps<'author_bio_card'>) {
  const raw = props as Record<string, unknown>
  const name = pick(raw, 'name', 'author', 'title')
  const bio = pick(raw, 'bio', 'description', 'summary', 'text')
  const avatarUrl = pick(raw, 'avatar_url', 'image', 'avatar', 'src')
  const role = text(raw.role)
  const links = parseLinks(props.links)

  if (!name && !bio && !avatarUrl) {
    return (
      <AtomCard>
        <EmptyNote>No author biography provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard as='aside' bodyClassName='flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4'>
      <Avatar
        name={name || 'Author'}
        src={avatarUrl}
        size={56}
        className='ring-2 ring-[var(--aurora-line)]'
      />
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-baseline gap-2'>
          {name ? (
            <h3 className='m-0 font-bold text-[15px] text-[var(--aurora-text)]'>{name}</h3>
          ) : null}
          {role ? (
            <span className='font-medium text-[12px] text-[var(--aurora-text3)]'>{role}</span>
          ) : null}
        </div>
        {bio ? (
          <Rich
            value={bio}
            className='mt-1 text-[13.5px] text-[var(--aurora-text2)] leading-relaxed'
          />
        ) : null}
        {links.length > 0 ? (
          <div className='mt-2.5 flex flex-wrap items-center gap-2'>
            {links.map((link, idx) => {
              const external = /^https:/i.test(link.href)
              return (
                <a
                  key={idx}
                  href={link.href}
                  onClick={() => emit('press')}
                  className='inline-flex items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-0.5 font-medium text-[11.5px] text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-accent)]/40 hover:text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span>{link.label}</span>
                  {external ? <ExternalLink aria-hidden className='size-3 opacity-70' /> : null}
                </a>
              )
            })}
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
