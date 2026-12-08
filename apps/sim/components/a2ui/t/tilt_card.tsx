'use client'

import { type PointerEvent, useState } from 'react'
import {
  type AtomProps,
  AtomTitle,
  bool,
  clamp,
  color,
  length,
  num,
  pick,
  Rich,
  rec,
  text,
} from '../shared'

type TiltState = {
  rx: number
  ry: number
  gx: number
  gy: number
  active: boolean
}

const REST_STATE: TiltState = { rx: 0, ry: 0, gx: 50, gy: 50, active: false }

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export default function TiltCard({ props, children }: AtomProps<'tilt_card'>) {
  const raw = rec(props)
  const title = text(props.title)
  const content = pick(raw, 'content', 'body', 'text', 'description')
  const maxTilt = clamp(num(props.max_tilt, 14), 0, 30)
  const showGlare = bool(props.glare, true)
  const glareColor = color(props.accent, 'rgba(255,255,255,0.18)')
  const padding = length(props.padding, '24px') ?? '24px'

  const [tilt, setTilt] = useState<TiltState>(REST_STATE)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (maxTilt <= 0 || prefersReducedMotion()) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5)
    const ny = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5)
    setTilt({
      rx: Number((-ny * maxTilt * 2).toFixed(2)),
      ry: Number((nx * maxTilt * 2).toFixed(2)),
      gx: Math.round((nx + 0.5) * 100),
      gy: Math.round((ny + 0.5) * 100),
      active: true,
    })
  }

  const handlePointerLeave = () => {
    setTilt(REST_STATE)
  }

  return (
    <div className='min-w-0' style={{ perspective: '800px' }}>
      <div
        data-a2ui-motion
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className='aurora-g !rounded-2xl relative min-w-0 overflow-hidden transition-transform duration-150 ease-out'
        style={{
          padding,
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            : 'rotateX(0deg) rotateY(0deg)',
          boxShadow: tilt.active
            ? `${-tilt.ry * 0.8}px ${tilt.rx * 0.8}px 32px rgba(var(--aurora-glow), 0.18)`
            : undefined,
        }}
      >
        {showGlare ? (
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200'
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${glareColor} 0%, transparent 65%)`,
            }}
          />
        ) : null}
        <div className='relative z-10 min-w-0'>
          {title ? <AtomTitle className='mb-2'>{title}</AtomTitle> : null}
          {content ? (
            <Rich value={content} className='text-[var(--aurora-text2)]' />
          ) : !title && !children ? (
            <p className='text-[13px] text-[var(--aurora-text3)]'>
              Move your pointer over this card.
            </p>
          ) : null}
          {children}
        </div>
      </div>
    </div>
  )
}
