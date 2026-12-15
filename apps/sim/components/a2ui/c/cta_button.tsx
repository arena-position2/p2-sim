'use client'

import { ArrowRight } from 'lucide-react'
import { type AtomProps, bool, color, pick, safeUrl, text } from '../shared'

export default function CtaButton({ props, emit }: AtomProps<'cta_button'>) {
  const label = pick(props, 'label', 'text', 'title') || 'Get started'
  const href = safeUrl(props.url ?? props.href)
  const sameTab = bool(props.same_tab, false)
  const hasCustomColor = Boolean(text(props.color ?? props.accent).trim())
  const accent = color(props.color ?? props.accent)

  const classes =
    'inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-[15px] font-semibold text-white transition-all hover:opacity-95 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'

  const style = hasCustomColor
    ? { background: accent, boxShadow: `0 6px 20px color-mix(in srgb, ${accent} 38%, transparent)` }
    : {
        background: 'var(--aurora-grad-primary)',
        boxShadow: '0 6px 20px rgba(var(--aurora-glow), 0.32)',
      }

  const inner = (
    <>
      <span>{label}</span>
      <ArrowRight aria-hidden className='size-4' />
    </>
  )

  return (
    <div className='flex justify-center'>
      {href && href !== '#' ? (
        <a
          href={href}
          {...(sameTab ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          onClick={() => emit('press')}
          className={classes}
          style={style}
        >
          {inner}
        </a>
      ) : (
        <button type='button' onClick={() => emit('press')} className={classes} style={style}>
          {inner}
        </button>
      )}
    </div>
  )
}
