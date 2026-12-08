'use client'

import { AtomCard, type AtomProps, color, itemsOf, Pill, pick, Rich, text } from '../shared'

export default function Timeline({ props }: AtomProps<'timeline'>) {
  const events = itemsOf(props, 'events')
  const accent = color(props.accent)
  return (
    <AtomCard title={text(props.title) || undefined}>
      <ol className='relative'>
        {events.map((event, index) => (
          <li key={index} className='relative flex gap-3 pb-6 last:pb-0'>
            <div className='flex w-4 shrink-0 flex-col items-center'>
              <span
                className='mt-1 size-3 shrink-0 rounded-full ring-4 ring-[var(--aurora-glass2)]'
                style={{ background: accent }}
              />
              {index < events.length - 1 ? (
                <span className='mt-1 w-px flex-1 bg-[var(--aurora-line2)]' />
              ) : null}
            </div>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-baseline gap-2'>
                <span className='font-mono font-semibold text-[12px]' style={{ color: accent }}>
                  {text(event.date)}
                </span>
                {text(event.tag) ? <Pill tone='accent'>{text(event.tag)}</Pill> : null}
              </div>
              <div className='mt-0.5 font-semibold text-[14px] text-[var(--aurora-text)]'>
                {pick(event, 'title', 'label', 'name')}
              </div>
              <Rich
                value={pick(event, 'body', 'text', 'description')}
                className='text-[13px] text-[var(--aurora-text2)]'
              />
            </div>
          </li>
        ))}
      </ol>
    </AtomCard>
  )
}
