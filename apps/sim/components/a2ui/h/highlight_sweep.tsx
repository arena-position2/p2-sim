'use client'

import { type AtomProps, clamp, color, length, MotionStyles, num, pick, useInView } from '../shared'

export default function HighlightSweep({ props }: AtomProps<'highlight_sweep'>) {
  const [ref, visible] = useInView<HTMLDivElement>()
  const content = pick(props, 'text', 'content', 'title')
  if (!content) return null

  const highlight = color(props.color, '#fef08a')
  const delaySec = clamp(num(props.delay, 0.3), 0, 10)
  const fontSize = length(props.size, '1.125rem')

  return (
    <div
      ref={ref}
      data-a2ui-motion
      className='min-w-0 text-[var(--aurora-text)] leading-relaxed'
      style={{ fontSize }}
    >
      <MotionStyles />
      <style href='a2ui-highlight-sweep' precedence='default'>{`
        @keyframes a2ui-highlight-sweep {
          from { background-size: 0% 42%; }
          to { background-size: 100% 42%; }
        }
      `}</style>
      <span
        className='inline rounded-[3px] px-1 font-semibold'
        style={{
          backgroundImage: `linear-gradient(color-mix(in srgb, ${highlight} 52%, transparent), color-mix(in srgb, ${highlight} 52%, transparent))`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '0 85%',
          backgroundSize: visible ? '0% 42%' : '0% 42%',
          animation: visible
            ? `a2ui-highlight-sweep 700ms cubic-bezier(.2,.7,.2,1) ${delaySec}s forwards`
            : undefined,
        }}
      >
        {content}
      </span>
    </div>
  )
}
