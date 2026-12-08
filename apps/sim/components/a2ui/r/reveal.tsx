'use client'

import { type AtomProps, clamp, entranceOf, list, num, Reveal, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function RevealAtom({ props, children }: AtomProps<'reveal'>) {
  const anim = text(props.animation, 'fade_up').toLowerCase()
  const durationMs = clamp(Math.round(num(props.duration, 500)), 80, 10000)
  const baseDelay = clamp(Math.round(num(props.delay, 0)), 0, 10000)
  const staggerMs = clamp(Math.round(num(props.stagger_delay, 120)), 0, 2000)
  const blockList = list(props.blocks)
  const nested =
    hasBlocks(props.blocks) ||
    blockList.some((item) => typeof item === 'string' && item.trim().length > 0)

  if (!nested && !children) return null

  if (anim === 'stagger') {
    return (
      <div className='flex min-w-0 flex-col gap-3'>
        {blockList.map((block, index) => (
          <Reveal
            key={index}
            entrance='up'
            durationMs={durationMs}
            delayMs={baseDelay + index * staggerMs}
            className='min-w-0'
          >
            <AtomBlocks blocks={[block]} />
          </Reveal>
        ))}
        {children ? (
          <Reveal
            entrance='up'
            durationMs={durationMs}
            delayMs={baseDelay + blockList.length * staggerMs}
            className='min-w-0'
          >
            {children}
          </Reveal>
        ) : null}
      </div>
    )
  }

  const entrance = entranceOf(anim, 'up')
  return (
    <Reveal
      entrance={entrance}
      durationMs={durationMs}
      delayMs={baseDelay}
      className='flex min-w-0 flex-col gap-3'
    >
      {nested ? <AtomBlocks blocks={props.blocks} /> : null}
      {children}
    </Reveal>
  )
}
