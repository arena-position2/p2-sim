'use client'

import { type AtomProps, list, Pill, Rich, text } from '../shared'

export default function Closing({ props }: AtomProps<'closing'>) {
  const body = text(props.text)
  const tags = list(props.tags)
    .map((tag) => text(tag).trim().replace(/^#+/, ''))
    .filter(Boolean)

  if (!body && !tags.length) return null

  return (
    <footer className='min-w-0 border-[var(--aurora-line)] border-t pt-4'>
      {body ? (
        <Rich value={body} className='text-[14px] text-[var(--aurora-text)] leading-relaxed' />
      ) : null}
      {tags.length ? (
        <div className='mt-2.5 flex flex-wrap gap-1.5'>
          {tags.map((tag, index) => (
            <Pill key={index} tone='neutral'>
              #{tag}
            </Pill>
          ))}
        </div>
      ) : null}
    </footer>
  )
}
