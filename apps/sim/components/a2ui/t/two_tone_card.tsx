'use client'

import { type AtomProps, color, pick, Rich, rec, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { AtomIcon } from '../shared/icon'

export default function TwoToneCard({ props, children }: AtomProps<'two_tone_card'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'label', 'name')
  const subtitle = text(props.subtitle)
  const icon = text(props.icon)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const isDarkHeader = text(props.header_theme, 'light').toLowerCase() === 'dark'
  const headerBg = isDarkHeader ? '#0f172a' : accent
  const blocksSource = props.blocks ?? raw.content
  const hasNestedBlocks = hasBlocks(blocksSource)
  const fallbackBody = !hasNestedBlocks && typeof raw.content === 'string' ? raw.content : ''

  return (
    <section className='aurora-g !rounded-2xl min-w-0 overflow-hidden border border-[var(--aurora-line)]'>
      <header className='px-5 py-4 sm:px-6 sm:py-5' style={{ background: headerBg }}>
        {icon ? (
          <div className='mb-2 inline-flex size-9 items-center justify-center rounded-xl bg-white/15 text-white'>
            <AtomIcon name={icon} size={20} className='text-white' />
          </div>
        ) : null}
        {title ? (
          <h3 className='font-bold text-[17px] text-white leading-snug tracking-[-0.01em]'>
            {title}
          </h3>
        ) : null}
        {subtitle ? (
          <p
            className={`mt-1 text-[13px] leading-relaxed ${isDarkHeader ? 'text-slate-300' : 'text-white/85'}`}
          >
            {subtitle}
          </p>
        ) : null}
      </header>
      <div className='flex min-w-0 flex-col gap-3 bg-[var(--aurora-card)] px-5 py-4 sm:px-6 sm:py-5'>
        {hasNestedBlocks ? <AtomBlocks blocks={blocksSource} /> : null}
        {fallbackBody ? <Rich value={fallbackBody} /> : null}
        {children}
      </div>
    </section>
  )
}
