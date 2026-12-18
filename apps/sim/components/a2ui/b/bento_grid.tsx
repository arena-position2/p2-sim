'use client'

import { cn } from '@sim/emcn'
import {
  AtomCard,
  type AtomProps,
  AtomTitle,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  pick,
  Rich,
  rec,
  seriesColor,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'
import { ChildGrid, equalColumnClass } from '../shared/layout'

/** Column span that waits for the same container width as `equalColumnClass`, so a tile never spans more tracks than the grid currently has. */
function tileSpanClass(span: number, cols: number): string {
  const capped = Math.min(Math.max(span, 1), cols)
  if (capped <= 1 || cols <= 1) return ''
  if (cols === 2) return '@[34rem]:col-span-2'
  if (cols === 3) {
    return capped >= 3 ? '@[34rem]:col-span-2 @[52rem]:col-span-3' : '@[34rem]:col-span-2'
  }
  if (capped >= 4) return '@[32rem]:col-span-2 @[48rem]:col-span-3 @[64rem]:col-span-4'
  if (capped >= 3) return '@[32rem]:col-span-2 @[48rem]:col-span-3'
  return '@[32rem]:col-span-2'
}

export default function BentoGrid({ props, emit, children }: AtomProps<'bento_grid'>) {
  const raw = rec(props)
  const heading = pick(raw, 'heading', 'title')
  const cols = clamp(Math.round(num(props.columns ?? raw.cols, 3)), 1, 4)
  const tiles = itemsOf(raw, 'tiles', 'items')

  if (!tiles.length && children) {
    return (
      <section className='min-w-0'>
        {heading ? <AtomTitle className='mb-3 text-[17px]'>{heading}</AtomTitle> : null}
        <ChildGrid
          options={{
            layout: 'bento',
            cols,
            spans: raw.spans,
            rowHeight: raw.row_height,
            gap: '0.75rem',
          }}
        >
          {children}
        </ChildGrid>
      </section>
    )
  }

  if (!tiles.length) {
    return (
      <AtomCard title={heading || undefined}>
        <EmptyNote>No bento tiles provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <section className='min-w-0'>
      {heading ? <AtomTitle className='mb-3 text-[17px]'>{heading}</AtomTitle> : null}
      <div className='@container min-w-0'>
        <div
          className={cn(
            'grid min-w-0 gap-3 [&>*]:min-w-0',
            cols <= 1 ? 'grid-cols-1' : equalColumnClass(cols)
          )}
        >
          {tiles.map((tile, index) => {
            const title = pick(tile, 'title', 'label', 'name')
            const subtitle = pick(tile, 'subtitle', 'description', 'body', 'text')
            const icon = pick(tile, 'icon', 'emoji')
            const span = clamp(Math.round(num(tile.span, 1)), 1, cols)
            const accent = color(tile.color ?? tile.color_scheme, seriesColor(index))
            const bg = tile.background ? color(tile.background, '') : ''
            const badge = text(tile.badge ?? tile.tag)

            return (
              <article
                key={`${title}-${index}`}
                onClick={() => emit('press')}
                className={cn(
                  'aurora-g !rounded-2xl hover:-translate-y-0.5 flex min-w-0 flex-col justify-between gap-2 border p-4 transition-transform duration-200 sm:p-5',
                  tileSpanClass(span, cols)
                )}
                style={{
                  background: bg
                    ? `color-mix(in srgb, ${bg} 18%, var(--aurora-glass2))`
                    : `color-mix(in srgb, ${accent} 8%, var(--aurora-glass2))`,
                  borderColor: `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
                }}
              >
                <div className='min-w-0'>
                  <div className='mb-2 flex items-center justify-between gap-2'>
                    {icon ? (
                      <span
                        className='inline-flex size-9 items-center justify-center rounded-xl border'
                        style={{
                          background: `color-mix(in srgb, ${accent} 14%, var(--aurora-panel))`,
                          borderColor: `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
                          color: accent,
                        }}
                      >
                        <AtomIcon name={icon} size={20} />
                      </span>
                    ) : null}
                    {badge ? (
                      <span
                        className='rounded-full px-2 py-0.5 font-semibold text-[11px]'
                        style={{
                          background: `color-mix(in srgb, ${accent} 16%, transparent)`,
                          color: accent,
                        }}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </div>
                  {title ? (
                    <h4
                      className={`font-semibold text-[var(--aurora-text)] leading-snug ${span > 1 ? 'text-[16px]' : 'text-[14px]'}`}
                    >
                      {title}
                    </h4>
                  ) : null}
                  {subtitle ? (
                    <Rich
                      value={subtitle}
                      className='mt-1 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                    />
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </div>
      {children ? <div className='mt-3'>{children}</div> : null}
    </section>
  )
}
