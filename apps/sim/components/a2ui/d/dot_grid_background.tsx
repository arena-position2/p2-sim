'use client'

import { type AtomProps, clamp, color, num, type Rec, Rich, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

function isDarkHex(hex: string): boolean {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return false
  const full =
    m[1].length === 3
      ? m[1]
          .split('')
          .map((c) => c + c)
          .join('')
      : m[1]
  const r = Number.parseInt(full.slice(0, 2), 16)
  const g = Number.parseInt(full.slice(2, 4), 16)
  const b = Number.parseInt(full.slice(4, 6), 16)
  return 0.299 * r + 0.587 * g + 0.114 * b < 128
}

export default function DotGridBackground({ props, children }: AtomProps<'dot_grid_background'>) {
  const raw = props as Rec
  const variant = text(props.variant, 'dots').toLowerCase()
  const title = text(props.title)
  const body = text(props.body ?? raw.text ?? raw.content)
  const dotColor = color(props.dot_color ?? raw.color, 'rgba(148,163,184,0.35)')
  const hasExplicitBg = Boolean(text(props.background ?? raw.bg).trim())
  const background = hasExplicitBg
    ? color(props.background ?? raw.bg, 'var(--aurora-panel)')
    : 'var(--aurora-panel)'
  const spacing = clamp(Math.round(num(props.spacing, 24)), 8, 64)
  const dotSize = clamp(num(props.dot_size, 1.25), 0.5, 6)
  const onDark = hasExplicitBg && isDarkHex(background)

  const backgroundImage =
    variant === 'grid'
      ? `linear-gradient(${dotColor} 1px, transparent 1px), linear-gradient(90deg, ${dotColor} 1px, transparent 1px)`
      : variant === 'cross'
        ? `linear-gradient(${dotColor} 1px, transparent 1px), linear-gradient(90deg, ${dotColor} 1px, transparent 1px), radial-gradient(circle, ${dotColor} ${Math.max(1.5, dotSize)}px, transparent ${Math.max(1.5, dotSize)}px)`
        : `radial-gradient(circle, ${dotColor} ${dotSize}px, transparent ${dotSize}px)`

  return (
    <section
      className={`relative min-h-[120px] min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] p-6 sm:p-8 ${
        onDark ? 'text-slate-100' : 'text-[var(--aurora-text)]'
      }`}
      style={{
        backgroundColor: background,
        backgroundImage,
        backgroundSize: `${spacing}px ${spacing}px`,
      }}
    >
      <div className='relative z-10 flex min-w-0 flex-col gap-2'>
        {title ? (
          <h3
            className={`font-bold text-[18px] tracking-[-0.02em] ${onDark ? 'text-white' : 'text-[var(--aurora-text)]'}`}
          >
            {title}
          </h3>
        ) : null}
        {body ? (
          <Rich value={body} className={onDark ? 'text-slate-300' : 'text-[var(--aurora-text2)]'} />
        ) : null}
        {hasBlocks(raw.blocks) ? <AtomBlocks blocks={raw.blocks} /> : null}
        {children}
      </div>
    </section>
  )
}
