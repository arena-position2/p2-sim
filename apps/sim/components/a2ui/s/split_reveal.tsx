'use client'

import {
  AtomCard,
  type AtomProps,
  AtomTitle,
  animation,
  clamp,
  color,
  num,
  pick,
  Rich,
  rec,
  text,
  useInView,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

const SPLIT_REVEAL_CSS = `
@keyframes a2ui-split_reveal-top {
  from { transform: translateY(0); }
  to { transform: translateY(-102%); }
}
@keyframes a2ui-split_reveal-bot {
  from { transform: translateY(0); }
  to { transform: translateY(102%); }
}
@media (prefers-reduced-motion: reduce) {
  .a2ui-split_reveal-curtain { display: none !important; }
}
`

export default function SplitReveal({ props, children }: AtomProps<'split_reveal'>) {
  const raw = rec(props)
  const title = text(props.title)
  const body = pick(raw, 'text', 'content', 'body')
  const curtainColor = color(props.color, 'var(--aurora-accent)')
  const delaySec = clamp(num(props.delay, 0.2), 0, 5)
  const delayMs = Math.round(delaySec * 1000)
  const nestedBlocks = hasBlocks(raw.blocks)

  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!title && !body && !nestedBlocks && !children) return null

  return (
    <div ref={ref} data-a2ui-motion className='relative min-w-0 overflow-hidden rounded-2xl'>
      <style href='a2ui-split_reveal' precedence='default'>
        {SPLIT_REVEAL_CSS}
      </style>
      <AtomCard bodyClassName='flex flex-col gap-3 p-1 sm:p-2'>
        {title ? <AtomTitle className='text-[18px]'>{title}</AtomTitle> : null}
        {body ? <Rich value={body} className='text-[var(--aurora-text2)]' /> : null}
        {nestedBlocks ? <AtomBlocks blocks={raw.blocks} /> : null}
        {children}
      </AtomCard>
      <div
        aria-hidden='true'
        className='a2ui-split_reveal-curtain pointer-events-none absolute inset-x-0 top-0 z-10 h-[51%]'
        style={{
          background: curtainColor,
          animation: visible
            ? animation(
                'a2ui-split_reveal-top',
                750,
                delayMs,
                'cubic-bezier(0.77, 0, 0.175, 1) both'
              )
            : undefined,
        }}
      />
      <div
        aria-hidden='true'
        className='a2ui-split_reveal-curtain pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[51%]'
        style={{
          background: curtainColor,
          animation: visible
            ? animation(
                'a2ui-split_reveal-bot',
                750,
                delayMs,
                'cubic-bezier(0.77, 0, 0.175, 1) both'
              )
            : undefined,
        }}
      />
    </div>
  )
}
