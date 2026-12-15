'use client'

import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  itemsOf,
  MediaImage,
  num,
  pick,
  safeMediaUrl,
  safeUrl,
} from '../shared'

const GRID_COLS: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6',
}

export default function CustomerLogoGrid({ props, emit }: AtomProps<'customer_logo_grid'>) {
  const title = pick(props, 'title', 'label', 'heading')
  const logos = itemsOf(props, 'logos', 'items')
  const cols = clamp(Math.round(num((props as Record<string, unknown>).cols, 4)), 2, 6)
  const gridClass = GRID_COLS[cols] ?? GRID_COLS[4]

  return (
    <AtomCard bodyClassName='flex flex-col gap-4'>
      {title ? (
        <div className='text-center font-semibold text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
          {title}
        </div>
      ) : null}
      {logos.length ? (
        <div
          className={`grid overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] ${gridClass}`}
        >
          {logos.map((logo, index) => {
            const name = pick(logo, 'alt', 'name', 'label', 'title') || `Partner ${index + 1}`
            const imgSrc = safeMediaUrl(logo.src ?? logo.image_url ?? logo.logo)
            const href = safeUrl(logo.url ?? logo.href)
            const cellClass =
              'flex min-h-[72px] items-center justify-center border-b border-r border-[var(--aurora-line)] p-4 transition-colors hover:bg-[var(--aurora-selected)]'

            const inner = imgSrc ? (
              <MediaImage
                src={imgSrc}
                alt={name}
                fit='contain'
                className='max-h-9 max-w-[120px] opacity-75 grayscale transition-all hover:opacity-100 hover:grayscale-0'
              />
            ) : (
              <span className='truncate font-bold text-[14px] text-[var(--aurora-text2)] tracking-[-0.02em]'>
                {name}
              </span>
            )

            if (href && href !== '#') {
              const external = /^https:/i.test(href)
              return (
                <a
                  key={index}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onClick={() => emit('press')}
                  className={`${cellClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset`}
                >
                  {inner}
                </a>
              )
            }
            return (
              <div key={index} className={cellClass}>
                {inner}
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyNote>No customer logos provided.</EmptyNote>
      )}
    </AtomCard>
  )
}
