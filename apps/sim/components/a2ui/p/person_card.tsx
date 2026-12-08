'use client'

import { ExternalLink, Mail } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  color,
  list,
  Pill,
  pick,
  Rich,
  safeUrl,
  text,
} from '../shared'

export default function PersonCard({ props, emit }: AtomProps<'person_card'>) {
  const name = pick(props, 'name', 'title', 'label')
  const role = pick(props, 'role', 'subtitle', 'job_title')
  const photo = props.photo_url ?? (props as Record<string, unknown>).photo
  const bio = pick(props, 'bio', 'description', 'summary')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const tags = list(props.tags)
    .map((t) => text(t).trim())
    .filter(Boolean)

  const rawEmail = text(props.email).trim()
  const emailHref = rawEmail
    ? safeUrl(rawEmail.startsWith('mailto:') ? rawEmail : `mailto:${rawEmail}`)
    : undefined
  const emailLabel = rawEmail.replace(/^mailto:/i, '')
  const linkedinHref = safeUrl(props.linkedin)

  if (!name && !role && !bio && !emailHref && !linkedinHref) return null

  return (
    <AtomCard bodyClassName='flex items-start gap-4'>
      <div className='shrink-0'>
        <Avatar
          name={name || '?'}
          src={photo}
          size={56}
          className='ring-2 ring-[var(--aurora-line)]'
        />
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <div className='min-w-0'>
          {name ? (
            <h3 className='truncate font-bold text-[16px] text-[var(--aurora-text)] leading-snug'>
              {name}
            </h3>
          ) : null}
          {role ? <div className='text-[13px] text-[var(--aurora-text2)]'>{role}</div> : null}
        </div>

        {bio ? (
          <Rich
            value={bio}
            className='text-[13px] text-[var(--aurora-text2)] leading-relaxed [&>p]:m-0'
          />
        ) : null}

        {tags.length > 0 ? (
          <div className='flex flex-wrap gap-1.5'>
            {tags.map((tag, idx) => (
              <Pill key={idx} tone='neutral'>
                {tag}
              </Pill>
            ))}
          </div>
        ) : null}

        {emailHref || linkedinHref ? (
          <div className='mt-0.5 flex flex-wrap items-center gap-3 font-medium text-[12px]'>
            {emailHref ? (
              <a
                href={emailHref}
                onClick={() => emit('press')}
                className='inline-flex min-w-0 items-center gap-1 truncate hover:underline'
                style={{ color: accent }}
              >
                <Mail className='size-3.5 shrink-0' aria-hidden />
                <span className='truncate'>{emailLabel}</span>
              </a>
            ) : null}
            {linkedinHref ? (
              <a
                href={linkedinHref}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => emit('press')}
                className='inline-flex items-center gap-1 hover:underline'
                style={{ color: accent }}
              >
                <span>LinkedIn</span>
                <ExternalLink className='size-3 shrink-0' aria-hidden />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
