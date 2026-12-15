'use client'

import { useRef, useState } from 'react'
import { cn } from '@sim/emcn'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import {
  type AtomProps,
  animation,
  bool,
  color,
  MotionStyles,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

type Ripple = {
  id: number
  x: number
  y: number
  size: number
}

const ALIGN_CLASSES: Record<string, string> = {
  left: 'justify-start',
  'flex-start': 'justify-start',
  start: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
  'flex-end': 'justify-end',
  end: 'justify-end',
}

/** Relative luminance of a #rgb / #rrggbb hex color so light custom accents get dark text instead of white-on-white. */
function isLightHex(value: string): boolean {
  const m = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return false
  const hex = m[1].length === 3 ? m[1].replace(/(.)/g, '$1$1') : m[1]
  const r = Number.parseInt(hex.slice(0, 2), 16) / 255
  const g = Number.parseInt(hex.slice(2, 4), 16) / 255
  const b = Number.parseInt(hex.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6
}

export default function RippleButton({ props, emit }: AtomProps<'ripple_button'>) {
  const raw = rec(props)
  const hasLabelKey = ['label', 'text', 'title'].some((key) => raw[key] !== undefined)
  const label = pick(raw, 'label', 'text', 'title') || (hasLabelKey ? '' : 'Click me')
  const href = safeUrl(props.url ?? raw.href)
  const external = href ? /^https:/i.test(href) : false
  const variant = text(raw.variant, 'primary').toLowerCase()
  const isSecondary = variant === 'secondary' || variant === 'outline'
  const isTertiary = variant === 'tertiary' || variant === 'ghost' || variant === 'subtle'
  const isDanger = variant === 'danger' || variant === 'destructive'
  const hasCustomAccent = Boolean(text(props.accent ?? raw.color).trim())
  const accent = color(props.accent ?? raw.color)
  const sizeKey = text(props.size, 'md').toLowerCase()
  const fullWidth = bool(props.full_width, false)
  const alignKey = text(props.align, 'flex-start').toLowerCase()
  const alignClass = ALIGN_CLASSES[alignKey] ?? 'justify-start'

  const [ripples, setRipples] = useState<Ripple[]>([])
  const nextId = useRef(0)

  function spawnRipple(event: React.MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const diameter = Math.max(rect.width, rect.height, 48)
    const isKeyboard = event.clientX === 0 && event.clientY === 0
    const x = isKeyboard ? rect.width / 2 - diameter / 2 : event.clientX - rect.left - diameter / 2
    const y = isKeyboard ? rect.height / 2 - diameter / 2 : event.clientY - rect.top - diameter / 2
    const id = ++nextId.current
    setRipples((prev) => [...prev.slice(-4), { id, x, y, size: diameter }])
    emit('press')
  }

  function removeRipple(id: number) {
    setRipples((prev) => prev.filter((item) => item.id !== id))
  }

  const tierClass = isDanger
    ? 'inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#dc2626] px-4 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50'
    : isSecondary
      ? AURORA_UI.buttonSecondary
      : isTertiary
        ? AURORA_UI.buttonTertiary
        : AURORA_UI.buttonPrimary
  const classes = cn(
    tierClass,
    'relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
    sizeKey === 'lg' && 'h-11 px-5 text-[15px]',
    sizeKey === 'sm' && 'h-8 px-3 text-[12px]',
    fullWidth && 'w-full',
    !isDanger &&
      !isSecondary &&
      !isTertiary &&
      hasCustomAccent &&
      isLightHex(accent) &&
      'text-slate-900'
  )

  const buttonStyle =
    isSecondary || isTertiary
      ? undefined
      : isDanger
        ? undefined
        : hasCustomAccent
          ? {
              background: accent,
              boxShadow: `0 6px 18px color-mix(in srgb, ${accent} 32%, transparent)`,
            }
          : undefined

  const inner = (
    <>
      {props.icon ? <AtomIcon name={props.icon} size={sizeKey === 'lg' ? 18 : 16} /> : null}
      <span className='relative z-10'>{label}</span>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden
          onAnimationEnd={() => removeRipple(ripple.id)}
          className='pointer-events-none absolute rounded-full bg-white/35'
          style={{
            width: ripple.size,
            height: ripple.size,
            left: ripple.x,
            top: ripple.y,
            animation: animation('a2ui-ripple', 550, 0, 'ease-out forwards'),
          }}
        />
      ))}
    </>
  )

  return (
    <div data-a2ui-motion className={`flex min-w-0 ${alignClass}`}>
      <MotionStyles />
      {href && href !== '#' ? (
        <a
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onClick={spawnRipple}
          className={classes}
          style={buttonStyle}
        >
          {inner}
        </a>
      ) : (
        <button type='button' onClick={spawnRipple} className={classes} style={buttonStyle}>
          {inner}
        </button>
      )}
    </div>
  )
}
