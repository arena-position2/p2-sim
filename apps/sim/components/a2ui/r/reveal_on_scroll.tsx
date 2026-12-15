'use client'

import {
  type AtomProps,
  AtomTitle,
  clamp,
  color,
  entranceOf,
  num,
  pick,
  Reveal,
  Rich,
  rec,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function RevealOnScroll({ props, children }: AtomProps<'reveal_on_scroll'>) {
  const raw = rec(props)
  const title = text(props.title)
  const body = pick(raw, 'body', 'text', 'content')
  const nestedBlocks = raw.blocks ?? raw.children
  const hasNested = hasBlocks(nestedBlocks)

  if (!title && !body && !hasNested && !children) return null

  const entrance = entranceOf(props.direction, 'up')
  const rawDur = num(props.duration, 0.7)
  const durationMs = clamp(Math.round(rawDur > 20 ? rawDur : rawDur * 1000), 120, 10000)
  const rawDelay = num(raw.delay, 0)
  const delayMs = clamp(Math.round(rawDelay > 20 ? rawDelay : rawDelay * 1000), 0, 10000)
  const accent = color(props.accent)
  const customBg = props.background ? color(props.background, '') : ''

  return (
    <Reveal entrance={entrance} durationMs={durationMs} delayMs={delayMs} className='min-w-0'>
      <div
        className='flex min-w-0 flex-col gap-2.5 rounded-r-2xl rounded-l-md border border-[var(--aurora-line)] border-l-[3px] px-5 py-4 sm:px-6 sm:py-5'
        style={{
          borderLeftColor: accent,
          background: customBg
            ? `color-mix(in srgb, ${customBg} 12%, var(--aurora-glass2))`
            : 'var(--aurora-glass2)',
        }}
      >
        {title ? <AtomTitle>{title}</AtomTitle> : null}
        {body ? (
          <Rich value={body} className='text-[14px] text-[var(--aurora-text2)] leading-relaxed' />
        ) : null}
        {hasNested ? (
          <div className='flex min-w-0 flex-col gap-3'>
            <AtomBlocks blocks={nestedBlocks} />
          </div>
        ) : null}
        {children}
      </div>
    </Reveal>
  )
}
