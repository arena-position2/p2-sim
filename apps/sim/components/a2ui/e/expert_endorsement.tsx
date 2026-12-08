'use client'

import { Quote } from 'lucide-react'
import { AtomCard, type AtomProps, Avatar, pick, Rich, rec, text } from '../shared'

export default function ExpertEndorsement({ props }: AtomProps<'expert_endorsement'>) {
  const raw = rec(props)
  const quote = text(props.quote) || pick(raw, 'text', 'body', 'content')
  const expertName = text(props.expert_name) || pick(raw, 'name', 'author')
  const expertTitle = text(props.expert_title) || pick(raw, 'title', 'role')
  const expertOrg = text(props.expert_organization) || pick(raw, 'organization', 'company')
  const avatarSrc = props.expert_avatar_url ?? raw.avatar_url ?? raw.avatar

  if (!quote && !expertName) return null

  return (
    <AtomCard
      as='figure'
      className='border-l-4 border-l-[var(--aurora-accent)]'
      bodyClassName='flex flex-col gap-4'
    >
      {quote ? (
        <div className='flex items-start gap-3'>
          <Quote
            aria-hidden
            className='mt-0.5 size-5 shrink-0 text-[var(--aurora-accent)] opacity-75'
          />
          <blockquote className='m-0 min-w-0 flex-1 text-[var(--aurora-text)] italic'>
            <Rich value={quote} className='text-[15px] text-[var(--aurora-text)] leading-relaxed' />
          </blockquote>
        </div>
      ) : null}

      {expertName || expertTitle || expertOrg ? (
        <figcaption className='flex items-center gap-3 border-[var(--aurora-line)] border-t pt-3'>
          <Avatar name={expertName || 'Expert'} src={avatarSrc} size={48} />
          <div className='min-w-0'>
            {expertName ? (
              <div className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                {expertName}
              </div>
            ) : null}
            {expertTitle || expertOrg ? (
              <div className='truncate text-[12px] text-[var(--aurora-text2)]'>
                {[expertTitle, expertOrg].filter(Boolean).join(' · ')}
              </div>
            ) : null}
          </div>
        </figcaption>
      ) : null}
    </AtomCard>
  )
}
