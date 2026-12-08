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
  rec,
  useInView,
} from '../shared'

const REVEAL_KEYFRAMES = `
@keyframes a2ui-text_reveal_mask-sweep {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0% 0 0);
  }
}
`

export default function TextRevealMask({ props }: AtomProps<'text_reveal_mask'>) {
  const raw = rec(props)
  const content = pick(raw, 'text', 'title', 'label')
  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!content) return null

  const fontSize = length(props.size, '1.875rem') ?? '1.875rem'
  const textColor = props.color ? color(props.color, 'var(--aurora-text)') : 'var(--aurora-text)'
  const delayMs = Math.round(clamp(num(props.delay, 0.15), 0, 5) * 1000)

  return (
    <div ref={ref} data-a2ui-motion className='min-w-0 overflow-hidden py-1'>
      <MotionStyles />
      <style href='a2ui-text_reveal_mask' precedence='default'>
        {REVEAL_KEYFRAMES}
      </style>
      <div
        className='font-extrabold leading-tight tracking-[-0.02em]'
        style={{
          fontSize,
          color: textColor,
          clipPath: visible ? undefined : 'inset(0 100% 0 0)',
          animation: visible
            ? animation(
                'a2ui-text_reveal_mask-sweep',
                900,
                delayMs,
                'both cubic-bezier(0.77, 0, 0.175, 1)'
              )
            : undefined,
        }}
      >
        {content}
      </div>
    </div>
  )
}
