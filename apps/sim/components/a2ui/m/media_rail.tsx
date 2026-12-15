'use client'

import { type AtomProps, clamp, MediaImage, num, records, safeMediaUrl, text } from '../shared'

export default function MediaRail({ props, emit }: AtomProps<'media_rail'>) {
  const items = records(props.items)
  if (!items.length) return null
  const title = text(props.title)

  return (
    <section className='min-w-0'>
      {title ? (
        <h3 className='mb-2 font-semibold text-[15px] text-[var(--aurora-text)] tracking-[-0.01em]'>
          {title}
        </h3>
      ) : null}
      <ul className='flex snap-x gap-3 overflow-x-auto pb-2'>
        {items.map((item, index) => {
          const itemTitle = text(item.title, `Item ${index + 1}`)
          const subtitle = text(item.subtitle)
          const image = safeMediaUrl(item.image_url)
          const progress = clamp(num(item.progress, 0), 0, 100)
          return (
            <li key={`${itemTitle}-${index}`} className='w-36 shrink-0 snap-start sm:w-40'>
              <button
                type='button'
                onClick={() => emit('select')}
                className='flex w-full cursor-pointer flex-col gap-2 text-left focus-visible:outline-none'
              >
                <span className='relative block aspect-[2/3] w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'>
                  {image ? (
                    <MediaImage
                      src={image}
                      alt=''
                      className='absolute inset-0 h-full object-cover'
                    />
                  ) : null}
                  {progress > 0 ? (
                    <span className='absolute inset-x-0 bottom-0 h-1 bg-[var(--aurora-track)]'>
                      <span
                        className='block h-full bg-[var(--aurora-accent)]'
                        style={{ width: `${progress}%` }}
                      />
                    </span>
                  ) : null}
                </span>
                <span className='min-w-0'>
                  <span className='block truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                    {itemTitle}
                  </span>
                  {subtitle ? (
                    <span className='block truncate text-[12px] text-[var(--aurora-text3)]'>
                      {subtitle}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
