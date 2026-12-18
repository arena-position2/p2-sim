'use client'

import type { CSSProperties } from 'react'
import { type AtomProps, animation, color, MotionStyles, pick, rec, safeUrl, text } from '../shared'

const SIZE_CLASSES: Record<string, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-6 text-[14px]',
  lg: 'h-12 px-8 text-[16px]',
}

const SPEED_MS: Record<string, number> = {
  slow: 3200,
  normal: 1900,
  fast: 1000,
}

/** Light text on a dark fill, dark text on a light fill. CSS variables stay with the theme. */
function readableInk(background: string): string {
  const match = /^#([\da-f]{6})$/i.exec(background.trim())
  if (!match?.[1]) return 'var(--aurora-text)'
  const value = Number.parseInt(match[1], 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255
  const luma = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
  return luma > 0.62 ? '#0f172a' : '#f8fafc'
}

export default function ShimmerButton({ props, emit }: AtomProps<'shimmer_button'>) {
  const raw = rec(props)
  const label = pick(raw, 'label', 'text', 'title') || 'Get Started'
  const href = safeUrl(props.href ?? raw.url)
  const sizeKey = text(props.size, 'md').toLowerCase()
  const speedKey = text(props.speed, 'normal').toLowerCase()
  const description = text(props.description)

  const accent = color(props.accent, '#38bdf8')
  const bg = color(props.background, 'var(--aurora-panel)')
  const sizeClass = SIZE_CLASSES[sizeKey] ?? SIZE_CLASSES.md
  const durationMs = SPEED_MS[speedKey] ?? SPEED_MS.normal

  const shimmerBg = `linear-gradient(105deg, transparent 36%, color-mix(in srgb, ${accent} 70%, white) 50%, transparent 64%)`
  const ink = readableInk(bg)

  const commonClass = `relative inline-flex w-fit max-w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[var(--aurora-line)] font-semibold tracking-[0.01em] shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 ${sizeClass}`

  const style: CSSProperties = { background: bg, color: ink }
  const face = (
    <>
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0'
        style={{
          backgroundImage: shimmerBg,
          backgroundSize: '200% auto',
          animation: animation('a2ui-shimmer', durationMs, 0, 'linear infinite'),
        }}
      />
      <span className='relative'>{label}</span>
    </>
  )

  return (
    <div
      data-a2ui-motion
      className='inline-flex w-fit max-w-full shrink-0 flex-col items-start gap-1.5'
    >
      <MotionStyles />
      {href && href !== '#' ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? '_blank' : undefined}
          rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
          onClick={() => emit('press')}
          className={commonClass}
          style={style}
        >
          {face}
        </a>
      ) : (
        <button type='button' onClick={() => emit('press')} className={commonClass} style={style}>
          {face}
        </button>
      )}
      {description ? <p className='text-[12px] text-[var(--aurora-text3)]'>{description}</p> : null}
    </div>
  )
}
