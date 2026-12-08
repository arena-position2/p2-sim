'use client'

import { Tag } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  Pill,
  pick,
  Rich,
  records,
  type Tone,
  text,
} from '../shared'

const TYPE_TONE: Record<string, Tone> = {
  added: 'success',
  new: 'success',
  fixed: 'info',
  fix: 'info',
  changed: 'warning',
  updated: 'warning',
  improved: 'info',
  removed: 'error',
  breaking: 'error',
  deprecated: 'accent',
  security: 'error',
}

export default function ChangelogEntry({ props }: AtomProps<'changelog_entry'>) {
  const rawVersion = text(props.version)
  const version = rawVersion ? (rawVersion.startsWith('v') ? rawVersion : `v${rawVersion}`) : ''
  const date = text(props.date)
  const changes = records(props.changes)

  return (
    <AtomCard
      title={
        version ? (
          <span className='inline-flex items-center gap-2 font-mono'>
            <Tag className='size-4 text-[var(--aurora-accent)]' aria-hidden />
            {version}
          </span>
        ) : undefined
      }
      actions={date ? <Pill tone='neutral'>{date}</Pill> : undefined}
    >
      {changes.length === 0 ? (
        <EmptyNote>No release changes listed.</EmptyNote>
      ) : (
        <ul className='flex flex-col gap-2.5'>
          {changes.map((entry, idx) => {
            const kind = pick(entry, 'type', 'category', 'kind').toLowerCase() || 'changed'
            const tone = TYPE_TONE[kind] ?? 'neutral'
            const body = pick(entry, 'text', 'description', 'body', 'label', 'title')
            return (
              <li key={idx} className='flex items-start gap-2.5'>
                <Pill tone={tone} className='mt-0.5 w-[84px] shrink-0 justify-center uppercase'>
                  {kind}
                </Pill>
                <div className='min-w-0 flex-1'>
                  <Rich
                    value={body}
                    className='text-[13.5px] text-[var(--aurora-text)] leading-6'
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
