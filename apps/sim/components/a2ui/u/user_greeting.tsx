'use client'

import { useEffect, useState } from 'react'
import { AtomCard, type AtomProps, Avatar, pick, rec, text } from '../shared'

function timeOfDayGreeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function UserGreeting({ props }: AtomProps<'user_greeting'>) {
  const raw = rec(props)
  const explicitPrefix = text(props.prefix).trim()
  const name = pick(raw, 'name', 'user', 'display_name')
  const email = pick(raw, 'email')
  const subtitle = pick(raw, 'subtitle', 'message')

  const [greeting, setGreeting] = useState<string>(explicitPrefix || 'Hello')

  useEffect(() => {
    if (explicitPrefix) {
      setGreeting(explicitPrefix)
      return
    }
    setGreeting(timeOfDayGreeting(new Date().getHours()))
  }, [explicitPrefix])

  const displayName = name || email || 'there'

  return (
    <AtomCard
      className='border-[var(--aurora-accent)]/25'
      style={{
        background:
          'linear-gradient(135deg, color-mix(in srgb, var(--aurora-accent) 10%, var(--aurora-card)), var(--aurora-card))',
      }}
    >
      <div className='flex items-center gap-3.5'>
        <Avatar name={name || email || 'U'} src={raw.avatar ?? raw.image_url} size={40} />
        <div className='min-w-0 flex-1'>
          <div className='truncate font-semibold text-[16px] text-[var(--aurora-text)] tracking-[-0.01em]'>
            {greeting}, <span className='text-[var(--aurora-accent)]'>{displayName}</span>!
          </div>
          {subtitle ? (
            <p className='mt-0.5 truncate text-[13px] text-[var(--aurora-text2)]'>{subtitle}</p>
          ) : null}
          {email && name ? (
            <p className='mt-0.5 truncate text-[12px] text-[var(--aurora-text3)]'>{email}</p>
          ) : null}
        </div>
      </div>
    </AtomCard>
  )
}
