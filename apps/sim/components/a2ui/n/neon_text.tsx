'use client'

import type { CSSProperties } from 'react'
import {
  type AtomProps,
  bool,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  text,
} from '../shared'

const NEON_TEXT_CSS = `
@keyframes a2ui-neon_text-flicker {
  0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
    text-shadow: 0 0 4px #ffffff, 0 0 10px var(--a2ui-nt-color), 0 0 22px var(--a2ui-nt-color), 0 0 50px var(--a2ui-nt-color);
    opacity: 1;
  }
  20%, 24%, 55% {
    text-shadow: none;
    opacity: 0.55;
  }
}
`

const ALIGN_CLASS: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export default function NeonText({ props }: AtomProps<'neon_text'>) {
  const label = pick(props, 'text', 'title', 'label')
  if (!label) return null

  const glowColor = color(props.colour, '#22d3ee')
  const fontSize = length(props.size, '2rem') ?? '2rem'
  const weight = clamp(Math.round(num(props.weight, 800) / 100) * 100, 100, 900)
  const align = ALIGN_CLASS[text(props.align, 'center').toLowerCase()] ?? 'text-center'
  const flicker = bool(props.flicker, false)

  return (
    <div
      data-a2ui-motion
      className={`rounded-2xl border border-white/10 bg-[#0b1120] px-6 py-7 ${align}`}
      style={{
        boxShadow: `inset 0 0 40px color-mix(in srgb, ${glowColor} 12%, transparent)`,
      }}
    >
      <MotionStyles />
      {flicker ? (
        <style href='a2ui-neon_text' precedence='default'>
          {NEON_TEXT_CSS}
        </style>
      ) : null}
      <span
        className='inline-block break-words text-white tracking-[0.04em]'
        style={
          {
            '--a2ui-nt-color': glowColor,
            fontSize,
            fontWeight: weight,
            lineHeight: 1.2,
            textShadow: `0 0 4px #ffffff, 0 0 10px ${glowColor}, 0 0 24px ${glowColor}, 0 0 50px color-mix(in srgb, ${glowColor} 45%, transparent)`,
            animation: flicker ? 'a2ui-neon_text-flicker 3s infinite alternate' : undefined,
          } as CSSProperties
        }
      >
        {label}
      </span>
    </div>
  )
}
