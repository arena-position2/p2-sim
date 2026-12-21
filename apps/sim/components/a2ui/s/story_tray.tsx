'use client'

import { Plus } from 'lucide-react'
import { type AtomProps, bool, records, safeMediaUrl, text } from '../shared'

export default function StoryTray({ props, emit }: AtomProps<'story_tray'>) {
  const stories = records(props.stories)
  if (!stories.length) return null
  const title = text(props.title)

  return (
    <section className='aurora-g !p-3 min-w-0'>
      {title ? (
        <div className='mb-2 font-semibold text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
          {title}
        </div>
      ) : null}
      <ul className='flex gap-3 overflow-x-auto pb-1'>
        {stories.map((story, index) => {
          const label = text(story.label, `Story ${index + 1}`)
          const own = bool(story.is_own, false)
          const seen = bool(story.seen, false)
          const image = safeMediaUrl(story.image_url)
          return (
            <li key={`${label}-${index}`} className='shrink-0'>
              <button
                type='button'
                aria-label={own ? 'Your story' : `Open story from ${label}`}
                onClick={() => emit('select')}
                className='flex w-[4.75rem] cursor-pointer flex-col items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <span
                  className={`relative flex size-16 items-center justify-center rounded-full p-[2px] ${
                    seen ? 'bg-[var(--aurora-line2)]' : 'bg-[image:var(--aurora-grad-primary)]'
                  }`}
                >
                  <span className='flex size-full items-center justify-center overflow-hidden rounded-full bg-[var(--aurora-glass2)]'>
                    {image ? (
                      <img src={image} alt='' loading='lazy' className='size-full object-cover' />
                    ) : (
                      <span className='font-semibold text-[13px] text-[var(--aurora-text2)]'>
                        {label.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </span>
                  {own ? (
                    <span className='-right-0.5 -bottom-0.5 absolute flex size-5 items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white'>
                      <Plus aria-hidden className='size-3' />
                    </span>
                  ) : null}
                </span>
                <span className='line-clamp-2 w-full text-center text-[11px] text-[var(--aurora-text2)] leading-tight'>
                  {own ? 'Your story' : label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
