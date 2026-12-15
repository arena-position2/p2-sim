'use client'

import {
  type AtomProps,
  animation,
  clamp,
  color,
  entranceOf,
  length,
  MotionStyles,
  num,
  pick,
  rec,
  text,
  useInView,
} from '../shared'

const STYLE_KEYFRAME = {
  fade: 'a2ui-fade-in',
  up: 'a2ui-fade-up',
  down: 'a2ui-fade-down',
  left: 'a2ui-fade-left',
  right: 'a2ui-fade-right',
  scale: 'a2ui-scale-in',
  blur: 'a2ui-blur-in',
} as const

export default function KineticHeadline({ props }: AtomProps<'kinetic_headline'>) {
  const raw = rec(props)
  const headline = pick(raw, 'text', 'title', 'headline')
  const [ref, visible] = useInView<HTMLHeadingElement>()

  if (!headline) return null

  const fontSize = length(props.size, '2.25rem')
  const hasCustomColor = Boolean(text(props.color ?? raw.colour).trim())
  const textColor = hasCustomColor
    ? color(props.color ?? raw.colour, 'var(--aurora-text)')
    : 'var(--aurora-text)'
  const staggerMs = Math.round(clamp(num(props.stagger, 0.08), 0, 1) * 1000)
  const entrance = entranceOf(props.style, 'up')
  const keyframe = STYLE_KEYFRAME[entrance]
  const words = headline.trim().split(/\s+/)

  return (
    <h2
      ref={ref}
      data-a2ui-motion
      className='py-2 font-extrabold leading-[1.15] tracking-[-0.03em]'
      style={{ fontSize, color: textColor }}
    >
      <MotionStyles />
      {words.map((word, index) => (
        <span
          key={index}
          className='mr-[0.26em] inline-block last:mr-0'
          style={{
            opacity: visible ? undefined : 0,
            animation: visible ? animation(keyframe, 520, index * staggerMs) : undefined,
          }}
        >
          {word}
        </span>
      ))}
    </h2>
  )
}
