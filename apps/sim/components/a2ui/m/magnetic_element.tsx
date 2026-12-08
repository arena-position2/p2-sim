'use client'

import { useEffect, useRef, useState } from 'react'
import { type AtomProps, clamp, color, num, Rich, text } from '../shared'

export default function MagneticElement({ props, children, emit }: AtomProps<'magnetic_element'>) {
  const label = text(props.label)
  const content = text(props.content)
  const hasCustomAccent = Boolean(text(props.accent).trim())
  const accent = color(props.accent)
  const radius = clamp(num(props.radius, 120), 40, 400)
  const strength = clamp(num(props.strength, 0.4), 0.05, 1)

  const ref = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0, active: false })

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const onMove = (e: MouseEvent) => {
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy)
      if (dist < radius) {
        const pull = (1 - dist / radius) * strength
        setPos({ x: dx * pull, y: dy * pull, active: true })
      } else {
        setPos((prev) => (prev.active ? { x: 0, y: 0, active: false } : prev))
      }
    }

    const onLeave = () => {
      setPos((prev) => (prev.active ? { x: 0, y: 0, active: false } : prev))
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
    }
  }, [radius, strength])

  return (
    <div data-a2ui-motion className='flex justify-center py-6'>
      <div
        ref={ref}
        onClick={() => emit('press')}
        className='inline-block'
        style={{
          transform: pos.active
            ? `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`
            : 'translate3d(0, 0, 0)',
          transition: pos.active
            ? 'transform 60ms ease-out'
            : 'transform 480ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          willChange: 'transform',
        }}
      >
        {children ? (
          children
        ) : content ? (
          <div className='aurora-g rounded-2xl px-5 py-3 text-[14px] text-[var(--aurora-text)]'>
            <Rich value={content} />
          </div>
        ) : (
          <span
            className='inline-flex cursor-pointer select-none items-center justify-center rounded-full px-7 py-3 font-semibold text-[14px] text-white tracking-[0.01em]'
            style={{
              background: hasCustomAccent ? accent : 'var(--aurora-grad-primary)',
              boxShadow: hasCustomAccent
                ? `0 6px 20px color-mix(in srgb, ${accent} 34%, transparent)`
                : '0 6px 20px rgba(var(--aurora-glow), 0.3)',
            }}
          >
            {label || 'Hover me'}
          </span>
        )}
      </div>
    </div>
  )
}
