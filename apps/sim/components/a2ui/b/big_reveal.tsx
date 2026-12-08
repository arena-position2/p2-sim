'use client'

import {
  AtomCard,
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

const KEYFRAMES = `
@keyframes a2ui-big_reveal-pop {
  from { opacity: 0; transform: scale(0.55) translateY(14px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
`

export default function BigReveal({ props }: AtomProps<'big_reveal'>) {
  const raw = rec(props)
  const headline = pick(raw, 'text', 'value', 'label')
  const sub = pick(raw, 'sub', 'subtitle', 'caption')
  const accent = color(props.color, 'var(--aurora-accent)')
  const customSize = length(props.size)
  const delayMs = Math.round(clamp(num(props.delay, 0.1), 0, 5) * 1000)
  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!headline && !sub) return null

  return (
    <AtomCard className='relative overflow-hidden py-8 text-center sm:py-10'>
      <MotionStyles />
      <style href='a2ui-big_reveal' precedence='default'>
        {KEYFRAMES}
      </style>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 opacity-20'
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accent}, transparent 68%)`,
        }}
      />
      <div
        ref={ref}
        data-a2ui-motion
        className='relative z-10 flex flex-col items-center justify-center px-2'
      >
        {headline ? (
          <div
            className='break-words font-black leading-[1.06] tracking-[-0.03em]'
            style={{
              color: accent,
              fontSize: customSize ?? 'clamp(2.25rem, 7vw, 4.5rem)',
              opacity: visible ? undefined : 0,
              animation: visible
                ? animation(
                    'a2ui-big_reveal-pop',
                    720,
                    delayMs,
                    'both cubic-bezier(0.34,1.56,0.64,1)'
                  )
                : undefined,
            }}
          >
            {headline}
          </div>
        ) : null}
        {sub ? (
          <div
            className='mt-3 max-w-[36rem] font-medium text-[15px] text-[var(--aurora-text2)] leading-relaxed'
            style={{
              opacity: visible ? undefined : 0,
              animation: visible ? animation('a2ui-fade-up', 600, delayMs + 160) : undefined,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
