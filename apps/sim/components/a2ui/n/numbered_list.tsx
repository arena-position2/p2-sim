'use client'

import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  itemsOf,
  list,
  Pill,
  pick,
  Rich,
  text,
} from '../shared'

export default function NumberedList({ props }: AtomProps<'numbered_list'>) {
  const items = itemsOf(props, 'items')
  const title = text(props.title)
  const style = text(props.style, 'large').toLowerCase()
  const accent = color(props.accent)

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No items in list</EmptyNote>
      </AtomCard>
    )
  }

  if (style === 'cards') {
    return (
      <AtomCard bodyClassName='divide-y divide-[var(--aurora-line)]'>
        <ol className='divide-y divide-[var(--aurora-line)]'>
          {items.map((item, idx) => {
            const number = text(item.number) || String(idx + 1).padStart(2, '0')
            const heading = pick(item, 'title', 'label', 'name')
            const body = pick(item, 'text', 'body', 'description')
            const tags = list(item.tags)
              .map((t) => text(t))
              .filter(Boolean)

            return (
              <li
                key={idx}
                className='grid grid-cols-[44px_minmax(0,1fr)] gap-x-3.5 gap-y-1 py-4 first:pt-1 last:pb-1'
              >
                <div
                  className='row-span-2 font-extrabold font-mono text-[28px] leading-none'
                  style={{ color: `color-mix(in srgb, ${accent} 35%, transparent)` }}
                >
                  {number}
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  {heading ? (
                    <span className='font-bold text-[15px] text-[var(--aurora-text)]'>
                      {heading}
                    </span>
                  ) : null}
                  {tags.map((tag, tIdx) => (
                    <Pill key={tIdx} tone='accent' className='font-mono text-[10px] uppercase'>
                      {tag}
                    </Pill>
                  ))}
                </div>
                {body ? (
                  <Rich
                    value={body}
                    className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                  />
                ) : null}
              </li>
            )
          })}
        </ol>
      </AtomCard>
    )
  }

  if (style === 'badge') {
    return (
      <AtomCard title={title || undefined}>
        <ol className='flex flex-col gap-4'>
          {items.map((item, idx) => {
            const heading = pick(item, 'label', 'title', 'name')
            const body = pick(item, 'text', 'body', 'description')
            return (
              <li key={idx} className='flex items-start gap-3.5'>
                <span
                  className='mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full font-bold text-[12px] text-white'
                  style={{ background: accent }}
                >
                  {idx + 1}
                </span>
                <div className='min-w-0 flex-1'>
                  {heading ? (
                    <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
                      {heading}
                    </div>
                  ) : null}
                  {body ? (
                    <Rich value={body} className='mt-0.5 text-[13px] text-[var(--aurora-text2)]' />
                  ) : null}
                </div>
              </li>
            )
          })}
        </ol>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined}>
      <ol className='flex flex-col gap-5'>
        {items.map((item, idx) => {
          const heading = pick(item, 'label', 'title', 'name')
          const body = pick(item, 'text', 'body', 'description')
          return (
            <li key={idx} className='relative flex min-w-0 items-start gap-3 pl-11'>
              <span
                aria-hidden
                className='-top-1.5 pointer-events-none absolute left-0 select-none font-black font-mono text-[44px] leading-none'
                style={{ color: `color-mix(in srgb, ${accent} 22%, transparent)` }}
              >
                {idx + 1}
              </span>
              <div className='min-w-0 flex-1 pt-0.5'>
                {heading ? (
                  <div className='font-bold text-[15px] text-[var(--aurora-text)]'>{heading}</div>
                ) : null}
                {body ? (
                  <Rich value={body} className='mt-0.5 text-[14px] text-[var(--aurora-text2)]' />
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
