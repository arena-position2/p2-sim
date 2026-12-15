'use client'

import { BookOpen } from 'lucide-react'
import { type AtomProps, Rich, safeUrl, text } from '../shared'

export default function Intro({ props, emit }: AtomProps<'intro'>) {
  const seriesLabel = text(props.series_label)
  const seriesUrl = safeUrl(props.series_url)
  const continuation = text(
    props.continuation,
    'I covered the background. This article picks up from there.'
  )
  const note = text(props.note)

  if (!seriesLabel && !note) return null

  return (
    <aside className='flex flex-col gap-2 rounded-xl border-[var(--aurora-accent)] border-l-2 bg-[var(--aurora-glass2)] px-4 py-3 text-[13px] text-[var(--aurora-text2)] italic leading-relaxed'>
      {seriesLabel ? (
        <div className='flex items-start gap-2'>
          <BookOpen aria-hidden className='mt-0.5 size-4 shrink-0 text-[var(--aurora-accent)]' />
          <div className='min-w-0 flex-1'>
            <span>In </span>
            {seriesUrl && seriesUrl !== '#' ? (
              <a
                href={seriesUrl}
                target={/^https:/i.test(seriesUrl) ? '_blank' : undefined}
                rel={/^https:/i.test(seriesUrl) ? 'noopener noreferrer' : undefined}
                onClick={() => emit('press')}
                className='font-semibold text-[var(--aurora-accent)] underline decoration-[var(--aurora-accent)]/40 underline-offset-2 transition-colors hover:decoration-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                {seriesLabel}
              </a>
            ) : (
              <span className='font-semibold text-[var(--aurora-text)]'>{seriesLabel}</span>
            )}
            <span>, </span>
            <Rich
              value={continuation}
              className='inline text-[13px] text-[var(--aurora-text2)] leading-relaxed [&_p]:inline'
            />
          </div>
        </div>
      ) : null}
      {note ? (
        <Rich value={note} className='text-[13px] text-[var(--aurora-text3)] leading-relaxed' />
      ) : null}
    </aside>
  )
}
