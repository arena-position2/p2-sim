'use client'

import { useState } from 'react'
import { Check, Github, Linkedin, Twitter, UserPlus } from 'lucide-react'
import { type AtomProps, pick, safeUrl, text } from '../shared'

const PLATFORM_BASE: Record<string, { url: (h: string) => string; label: string }> = {
  twitter: { url: (h) => `https://twitter.com/${encodeURIComponent(h)}`, label: 'Twitter' },
  x: { url: (h) => `https://x.com/${encodeURIComponent(h)}`, label: 'X' },
  github: { url: (h) => `https://github.com/${encodeURIComponent(h)}`, label: 'GitHub' },
  linkedin: { url: (h) => `https://linkedin.com/in/${encodeURIComponent(h)}`, label: 'LinkedIn' },
}

function PlatformGlyph({ platform }: { platform: string }) {
  if (platform === 'github') return <Github aria-hidden='true' className='size-3.5 shrink-0' />
  if (platform === 'linkedin') return <Linkedin aria-hidden='true' className='size-3.5 shrink-0' />
  if (platform === 'twitter' || platform === 'x')
    return <Twitter aria-hidden='true' className='size-3.5 shrink-0' />
  return <UserPlus aria-hidden='true' className='size-3.5 shrink-0' />
}

export default function FollowButton({ props, emit }: AtomProps<'follow_button'>) {
  const rawHandle = pick(props, 'target_handle', 'handle', 'username').trim()
  const handle = rawHandle.replace(/^@+/, '')
  const platform = text(props.platform, 'twitter').trim().toLowerCase()
  const [following, setFollowing] = useState(false)

  if (!handle) return null

  const entry = PLATFORM_BASE[platform]
  const href = entry ? safeUrl(entry.url(handle)) : undefined

  const baseClasses =
    'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
  const stateClasses = following
    ? 'border-[var(--aurora-accent)]/40 bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
    : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)]'

  if (href) {
    return (
      <div className='inline-flex'>
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => {
            setFollowing(true)
            emit('press')
          }}
          className={`${baseClasses} ${stateClasses}`}
        >
          {following ? (
            <Check aria-hidden='true' className='size-3.5 shrink-0' />
          ) : (
            <PlatformGlyph platform={platform} />
          )}
          <span>{following ? `Following @${handle}` : `Follow @${handle}`}</span>
        </a>
      </div>
    )
  }

  return (
    <div className='inline-flex'>
      <button
        type='button'
        aria-pressed={following}
        onClick={() => {
          setFollowing((prev) => !prev)
          emit('press')
        }}
        className={`${baseClasses} ${stateClasses}`}
      >
        {following ? (
          <Check aria-hidden='true' className='size-3.5 shrink-0' />
        ) : (
          <PlatformGlyph platform={platform} />
        )}
        <span>{following ? `Following @${handle}` : `Follow @${handle}`}</span>
      </button>
    </div>
  )
}
