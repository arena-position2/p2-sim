'use client'

import { type MouseEvent, useState } from 'react'
import { type AtomProps, clamp, color, MotionStyles, num, pick, Rich, text } from '../shared'

export default function ParallaxCard({ props }: AtomProps<'parallax_card'>) {
  const title = pick(props, 'title', 'heading', 'name')
  const body = pick(props, 'body', 'subtitle', 'description', 'text')
  const badge = text(props.badge).trim()
  const accent = color(props.accent, 'var(--aurora-accent)')
  const customBg = color(props.background, '')
  const depth = clamp(num(props.depth, 15), 0, 35)

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })

  if (!title && !body && !badge) return null

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: -ny * depth,
      ry: nx * depth,
      gx: (nx + 0.5) * 100,
      gy: (ny + 0.5) * 100,
      active: true,
    })
  }

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })
  }

  const darkCustom = Boolean(customBg && /^#(0|1|2|3)/i.test(customBg))

  return (
    <div className='min-w-0' style={{ perspective: 900 }} data-a2ui-motion>
      <MotionStyles />
      <div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`relative min-w-0 max-w-[28rem] overflow-hidden rounded-2xl border border-[var(--aurora-line)] p-6 transition-transform duration-150 ease-out ${
          customBg ? '' : 'aurora-g'
        }`}
        style={{
          background: customBg || undefined,
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.02)`
            : 'rotateX(0deg) rotateY(0deg) scale(1)',
          boxShadow: tilt.active
            ? `0 20px 48px color-mix(in srgb, ${accent} 24%, rgba(0,0,0,0.22))`
            : 'var(--aurora-shadow)',
        }}
      >
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 transition-opacity duration-200'
          style={{
            opacity: tilt.active ? 0.22 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${accent}, transparent 60%)`,
          }}
        />
        <div className='relative flex flex-col gap-2' style={{ transformStyle: 'preserve-3d' }}>
          {badge ? (
            <span
              className='inline-flex w-fit items-center rounded-full px-2.5 py-0.5 font-bold text-[11px] text-white'
              style={{ background: accent, transform: 'translateZ(20px)' }}
            >
              {badge}
            </span>
          ) : null}
          {title ? (
            <h3
              className={`font-bold text-[18px] leading-snug tracking-[-0.015em] ${
                darkCustom ? 'text-slate-50' : 'text-[var(--aurora-text)]'
              }`}
              style={{ transform: 'translateZ(28px)' }}
            >
              {title}
            </h3>
          ) : null}
          {body ? (
            <div
              className={`text-[13px] leading-relaxed ${darkCustom ? 'text-slate-300' : 'text-[var(--aurora-text2)]'}`}
              style={{ transform: 'translateZ(14px)' }}
            >
              <Rich value={body} className='text-inherit [&>p]:m-0' />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
