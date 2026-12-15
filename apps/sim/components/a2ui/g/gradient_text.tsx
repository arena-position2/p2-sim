'use client'

import {
  type AtomProps,
  animation,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  text,
} from '../shared'

export default function GradientText({ props }: AtomProps<'gradient_text'>) {
  const label = pick(props, 'text', 'label', 'title')
  if (!label) return null

  const from = color(props.from, '#4f46e5')
  const to = color(props.to, '#06b6d4')
  const viaRaw = text(props.via).trim()
  const via = viaRaw ? color(viaRaw, '') : ''
  const fontSize = length(props.size, '2rem')
  const fontWeight = clamp(Math.round(num(props.weight, 800)), 100, 900)
  const durationMs = clamp(num(props.duration, 4) * 1000, 800, 30000)

  const stops = via ? `${from}, ${via}, ${to}, ${from}` : `${from}, ${to}, ${from}`

  return (
    <div data-a2ui-motion className='my-2 min-w-0 py-1'>
      <MotionStyles />
      <span
        className='inline-block max-w-full break-words bg-clip-text text-transparent leading-[1.2]'
        style={{
          fontSize,
          fontWeight,
          backgroundImage: `linear-gradient(90deg, ${stops})`,
          backgroundSize: '200% auto',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          animation: animation('a2ui-gradient-pan', durationMs, 0, 'ease infinite'),
        }}
      >
        {label}
      </span>
    </div>
  )
}
