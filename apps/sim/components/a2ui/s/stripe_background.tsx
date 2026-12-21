'use client'

import {
  type AtomProps,
  animation,
  clamp,
  color,
  MotionStyles,
  num,
  pick,
  Rich,
  rec,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

const STRIPE_KEYFRAMES = `
@keyframes a2ui-stripe_background-move {
  from { background-position: 0 0; }
  to { background-position: 56px 56px; }
}
`

export default function StripeBackground({ props, children }: AtomProps<'stripe_background'>) {
  const raw = rec(props)
  const title = text(props.title)
  const body = pick(raw, 'text', 'content', 'body')
  const c1 = color(props.color1, '#6366f1')
  const c2 = color(props.color2, '#4f46e5')
  const speedSec = clamp(num(props.speed, 5), 0.5, 30)
  const nestedBlocks = hasBlocks(raw.blocks ?? raw.children)

  if (!title && !body && !nestedBlocks && !children) return null

  return (
    <section
      data-a2ui-motion
      className='min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] p-5 sm:p-7'
      style={{
        backgroundImage: `repeating-linear-gradient(45deg, ${c1} 0px, ${c1} 10px, ${c2} 10px, ${c2} 20px)`,
        backgroundSize: '28px 28px',
        animation: animation(
          'a2ui-stripe_background-move',
          Math.round(speedSec * 1000),
          0,
          'linear infinite'
        ),
      }}
    >
      <MotionStyles />
      <style href='a2ui-stripe_background' precedence='default'>
        {STRIPE_KEYFRAMES}
      </style>
      <div className='flex min-w-0 flex-col gap-3 rounded-xl bg-black/45 p-5 text-white backdrop-blur-sm'>
        {title ? (
          <h3 className='font-bold text-[19px] text-white leading-snug tracking-[-0.02em]'>
            {title}
          </h3>
        ) : null}
        {body ? <Rich value={body} className='text-white/90 [&_*]:text-white/90' /> : null}
        {nestedBlocks ? (
          <div className='flex flex-col gap-3'>
            <AtomBlocks blocks={raw.blocks ?? raw.children} />
          </div>
        ) : null}
        {children}
      </div>
    </section>
  )
}
