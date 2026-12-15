'use client'

import { Building2, Mail } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  initials,
  pick,
  rec,
  safeMediaUrl,
  text,
} from '../shared'

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? ''
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim()
}

export default function UserProfileCard({ props }: AtomProps<'user_profile_card'>) {
  const raw = rec(props)
  const email = text(props.email).trim()
  const explicitName = pick(raw, 'name', 'display_name', 'title')
  const name = explicitName || (email ? deriveNameFromEmail(email) : '')
  const subtitle = pick(raw, 'subtitle', 'role', 'team', 'title_role')
  const domain =
    pick(raw, 'domain') || (email.includes('@') ? (email.split('@')[1]?.trim() ?? '') : '')
  const avatarUrl = safeMediaUrl(raw.avatar ?? raw.avatar_url ?? raw.image_url)
  const hasAccent = Boolean(text(props.accent).trim())
  const accent = color(props.accent)

  if (!name && !email && !subtitle) {
    return <EmptyNote>No user profile information provided.</EmptyNote>
  }

  const label = name || email || 'User'

  return (
    <AtomCard>
      <div className='flex items-center gap-4'>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={label}
            width={52}
            height={52}
            className='size-[52px] shrink-0 rounded-full object-cover ring-2 ring-[var(--aurora-line)]'
          />
        ) : (
          <div
            aria-label={label}
            className='inline-flex size-[52px] shrink-0 items-center justify-center rounded-full font-bold text-[18px] text-white'
            style={{ background: hasAccent ? accent : 'var(--aurora-grad-primary)' }}
          >
            {initials(label) || 'U'}
          </div>
        )}
        <div className='min-w-0 flex-1'>
          <div className='truncate font-semibold text-[15px] text-[var(--aurora-text)]'>
            {label}
          </div>
          {subtitle ? (
            <div className='mt-0.5 truncate font-medium text-[13px]' style={{ color: accent }}>
              {subtitle}
            </div>
          ) : null}
          <div className='mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--aurora-text3)]'>
            {email ? (
              <span className='inline-flex min-w-0 items-center gap-1.5'>
                <Mail aria-hidden className='size-3.5 shrink-0' />
                <span className='truncate'>{email}</span>
              </span>
            ) : null}
            {domain ? (
              <span className='inline-flex min-w-0 items-center gap-1.5'>
                <Building2 aria-hidden className='size-3.5 shrink-0' />
                <span className='truncate'>{domain}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </AtomCard>
  )
}
