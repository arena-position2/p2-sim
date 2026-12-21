'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'

/**
 * Keyframes shared by the effect and motion atoms. Rendered once per atom that animates; browsers dedupe
 * identical rules. Everything stops under prefers-reduced-motion.
 */
export const MOTION_CSS = `
@keyframes a2ui-fade-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes a2ui-fade-up { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
@keyframes a2ui-fade-down { from { opacity: 0; transform: translateY(-16px) } to { opacity: 1; transform: none } }
@keyframes a2ui-fade-left { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
@keyframes a2ui-fade-right { from { opacity: 0; transform: translateX(-24px) } to { opacity: 1; transform: none } }
@keyframes a2ui-scale-in { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@keyframes a2ui-blur-in { from { opacity: 0; filter: blur(12px) } to { opacity: 1; filter: none } }
@keyframes a2ui-spin { to { transform: rotate(360deg) } }
@keyframes a2ui-pulse { 0%,100% { opacity: 1 } 50% { opacity: .45 } }
@keyframes a2ui-ping { 75%,100% { transform: scale(2); opacity: 0 } }
@keyframes a2ui-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes a2ui-bounce { 0%,100% { transform: translateY(0) } 40% { transform: translateY(-14px) } 60% { transform: translateY(-6px) } }
@keyframes a2ui-shake { 0%,100% { transform: none } 20%,60% { transform: translateX(-5px) } 40%,80% { transform: translateX(5px) } }
@keyframes a2ui-wiggle { 0%,100% { transform: rotate(0) } 25% { transform: rotate(-4deg) } 75% { transform: rotate(4deg) } }
@keyframes a2ui-shimmer { from { background-position: -200% 0 } to { background-position: 200% 0 } }
@keyframes a2ui-gradient-pan { 0%,100% { background-position: 0% 50% } 50% { background-position: 100% 50% } }
@keyframes a2ui-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
@keyframes a2ui-marquee-y { from { transform: translateY(0) } to { transform: translateY(-50%) } }
@keyframes a2ui-glow { 0%,100% { box-shadow: 0 0 0 0 rgba(var(--aurora-glow),.0) } 50% { box-shadow: 0 0 32px 4px rgba(var(--aurora-glow),.45) } }
@keyframes a2ui-border-spin { to { --a2ui-angle: 360deg } }
@keyframes a2ui-blink { 50% { opacity: 0 } }
@keyframes a2ui-draw { to { stroke-dashoffset: 0 } }
@keyframes a2ui-ripple { from { transform: scale(0); opacity: .5 } to { transform: scale(4); opacity: 0 } }
@keyframes a2ui-orbit { from { transform: rotate(0deg) translateX(var(--a2ui-orbit-r, 60px)) rotate(0deg) } to { transform: rotate(360deg) translateX(var(--a2ui-orbit-r, 60px)) rotate(-360deg) } }
@keyframes a2ui-wave { 0%,100% { transform: scaleY(.4) } 50% { transform: scaleY(1) } }
@keyframes a2ui-typing { from { width: 0 } to { width: 100% } }
@keyframes a2ui-flip { from { transform: rotateX(90deg); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes a2ui-slide-in { from { transform: translateX(-100%) } to { transform: none } }
@keyframes a2ui-heartbeat { 0%,100% { transform: scale(1) } 15% { transform: scale(1.15) } 30% { transform: scale(1) } 45% { transform: scale(1.1) } }
@property --a2ui-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@media (prefers-reduced-motion: reduce) {
  [data-a2ui-motion], [data-a2ui-motion] * { animation: none !important; transition: none !important; }
}
`

export function MotionStyles() {
  return (
    <style href='a2ui-motion' precedence='default'>
      {MOTION_CSS}
    </style>
  )
}

export type Entrance = 'fade' | 'up' | 'down' | 'left' | 'right' | 'scale' | 'blur'

const ENTRANCE_KEYFRAME: Record<Entrance, string> = {
  fade: 'a2ui-fade-in',
  up: 'a2ui-fade-up',
  down: 'a2ui-fade-down',
  left: 'a2ui-fade-left',
  right: 'a2ui-fade-right',
  scale: 'a2ui-scale-in',
  blur: 'a2ui-blur-in',
}

/** Maps payload words such as "slide_up", "fade-in" or "zoom" to an entrance. */
export function entranceOf(value: unknown, fallback: Entrance = 'up'): Entrance {
  const word = typeof value === 'string' ? value.toLowerCase() : ''
  if (/blur/.test(word)) return 'blur'
  if (/scale|zoom|pop|grow/.test(word)) return 'scale'
  if (/left/.test(word)) return 'left'
  if (/right/.test(word)) return 'right'
  if (/down|drop/.test(word)) return 'down'
  if (/up|rise|slide/.test(word)) return 'up'
  if (/fade|opacity/.test(word)) return 'fade'
  return fallback
}

/** An inline `animation` value, clamped so payloads cannot request zero or absurd durations. */
export function animation(
  name: string,
  durationMs = 600,
  delayMs = 0,
  options = 'both cubic-bezier(.2,.7,.2,1)'
): string {
  const duration = Math.min(20000, Math.max(80, durationMs))
  const delay = Math.min(10000, Math.max(0, delayMs))
  return `${name} ${duration}ms ${options} ${delay}ms`
}

/** True once the element scrolls into view. Starts true where IntersectionObserver is missing (SSR, tests). */
export function useInView<T extends Element>(once = true) {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [once])
  return [ref, visible] as const
}

/** Plays an entrance when the content scrolls into view. */
export function Reveal({
  children,
  entrance = 'up',
  durationMs = 600,
  delayMs = 0,
  className,
  style,
}: {
  children: ReactNode
  entrance?: Entrance
  durationMs?: number
  delayMs?: number
  className?: string
  style?: CSSProperties
}) {
  const [ref, visible] = useInView<HTMLDivElement>()
  return (
    <div
      ref={ref}
      data-a2ui-motion
      className={className}
      style={{
        ...style,
        opacity: visible ? undefined : 0,
        animation: visible
          ? animation(ENTRANCE_KEYFRAME[entrance], durationMs, delayMs)
          : undefined,
      }}
    >
      <MotionStyles />
      {children}
    </div>
  )
}

/** Counts up to a number once visible. */
export function useCountUp(target: number, durationMs = 1200) {
  const [ref, visible] = useInView<HTMLElement>()
  const [value, setValue] = useState(typeof requestAnimationFrame === 'undefined' ? target : 0)
  useEffect(() => {
    if (!visible || typeof requestAnimationFrame === 'undefined') {
      setValue(target)
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / Math.max(1, durationMs))
      setValue(target * (1 - (1 - progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [visible, target, durationMs])
  return [ref, value] as const
}
