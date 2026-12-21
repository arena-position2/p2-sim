'use client'

import { type AtomProps, color, pick, Rich, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function HighlightBox({ props }: AtomProps<'highlight_box'>) {
  const title = text(props.title)
  const body = pick(props, 'text', 'body', 'content', 'description')
  const icon = text(props.icon)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const variant = text(props.style, 'gradient').toLowerCase()

  if (!title && !body && !icon) return null

  const background =
    variant === 'outline'
      ? 'var(--aurora-glass2)'
      : variant === 'solid'
        ? `color-mix(in srgb, ${accent} 14%, var(--aurora-panel))`
        : `linear-gradient(135deg, color-mix(in srgb, ${accent} 16%, transparent) 0%, color-mix(in srgb, ${accent} 5%, transparent) 100%)`

  const border =
    variant === 'outline'
      ? `2px solid ${accent}`
      : `1px solid color-mix(in srgb, ${accent} 32%, transparent)`

  return (
    <section className='min-w-0 rounded-2xl px-6 py-5' style={{ background, border }}>
      {icon ? (
        <div className='mb-2.5 inline-flex' style={{ color: accent }}>
          <AtomIcon name={icon} size={26} />
        </div>
      ) : null}
      {title ? (
        <h3 className='font-bold text-[17px] text-[var(--aurora-text)] leading-snug tracking-[-0.015em]'>
          {title}
        </h3>
      ) : null}
      {body ? (
        <div className={title ? 'mt-2' : undefined}>
          <Rich value={body} className='text-[14px] text-[var(--aurora-text2)] leading-relaxed' />
        </div>
      ) : null}
    </section>
  )
}
