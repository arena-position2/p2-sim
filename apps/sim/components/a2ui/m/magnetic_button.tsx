'use client'

import { useRef, useState } from 'react'
import { type AtomProps, color, pick, text } from '../shared'

export default function MagneticButton({ props, emit }: AtomProps<'magnetic_button'>) {
  const hasLabelKey = ['text', 'label', 'title'].some((key) => props[key] !== undefined)
  const label = pick(props, 'text', 'label', 'title') || (hasLabelKey ? '' : 'Click me')
  const hasCustomColor = Boolean(text(props.color).trim())
  const accent = color(props.color)
  const ref = useRef<HTMLButtonElement | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0, active: false })

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.28
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.28
    setOffset({ x, y, active: true })
  }

  const handleLeave = () => {
    setOffset({ x: 0, y: 0, active: false })
  }

  return (
    <div data-a2ui-motion className='flex justify-center py-2'>
      <button
        ref={ref}
        type='button'
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={() => emit('press')}
        className='inline-flex cursor-pointer select-none items-center justify-center rounded-full px-8 py-3 font-semibold text-[15px] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'
        style={{
          background: hasCustomColor ? accent : 'var(--aurora-grad-primary)',
          boxShadow: hasCustomColor
            ? `0 6px 24px color-mix(in srgb, ${accent} 36%, transparent)`
            : '0 6px 24px rgba(var(--aurora-glow), 0.32)',
          transform: offset.active
            ? `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0) scale(1.04)`
            : 'translate3d(0, 0, 0)',
          transition: offset.active
            ? 'transform 90ms ease-out'
            : 'transform 360ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          willChange: 'transform',
        }}
      >
        {label}
      </button>
    </div>
  )
}
