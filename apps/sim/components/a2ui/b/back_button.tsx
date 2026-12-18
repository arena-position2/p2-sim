'use client'

import type { CSSProperties } from 'react'
import { ArrowLeft } from 'lucide-react'
import { type AtomProps, color, safeUrl, text } from '../shared'

export default function BackButton({ props, emit }: AtomProps<'back_button'>) {
  const rawLabel = text(props.label, '← Back')
  const hasArrow = rawLabel.trim().startsWith('←')
  const displayLabel = hasArrow ? rawLabel.trim().slice(1).trim() || 'Back' : rawLabel

  const url = safeUrl(props.url)
  const navSlug = text(props.nav_slug).trim()
  const resolvedHref = url ?? (navSlug ? `?nav=${encodeURIComponent(navSlug)}` : undefined)

  const variant = text(props.style, 'ghost').toLowerCase()
  const accent = color(props.accent)

  const variantStyle: CSSProperties =
    variant === 'outline'
      ? {
          color: accent,
          borderColor: `color-mix(in srgb, ${accent} 65%, transparent)`,
          borderWidth: '1.5px',
          backgroundColor: 'var(--aurora-glass2)',
        }
      : variant === 'text'
        ? {
            color: accent,
            backgroundColor: 'transparent',
          }
        : {
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
          }

  const baseClass =
    variant === 'text'
      ? 'inline-flex cursor-pointer items-center gap-1.5 py-1 text-[13.5px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      : 'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13.5px] font-semibold transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  const inner = (
    <>
      <ArrowLeft aria-hidden className='size-4 shrink-0' />
      <span>{displayLabel}</span>
    </>
  )

  if (resolvedHref && resolvedHref !== '#') {
    const external = /^https:/i.test(resolvedHref)
    return (
      <div className='inline-flex w-fit max-w-full shrink-0'>
        <a
          href={resolvedHref}
          className={baseClass}
          style={variantStyle}
          onClick={() => emit('press')}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
        </a>
      </div>
    )
  }

  return (
    <div className='inline-flex w-fit max-w-full shrink-0'>
      <button
        type='button'
        className={baseClass}
        style={variantStyle}
        onClick={() => {
          emit('press')
          if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back()
          }
        }}
      >
        {inner}
      </button>
    </div>
  )
}
