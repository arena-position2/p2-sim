'use client'

import {
  type AtomProps,
  animation,
  clamp,
  color,
  EmptyNote,
  length,
  list,
  MotionStyles,
  num,
  Rich,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

const DEFAULT_COLOURS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b']

export default function GradientBorderCard({ props, children }: AtomProps<'gradient_border_card'>) {
  const title = text(props.title)
  const content = text(props.content)
  const rawColours = list(props.colours ?? props.colors)
    .map((c) => color(c, ''))
    .filter(Boolean)
  const colours = rawColours.length >= 2 ? rawColours : DEFAULT_COLOURS
  const angle = clamp(Math.round(num(props.angle, 135)), 0, 360)
  const hasCustomBg = Boolean(text(props.bg).trim())
  const bg = hasCustomBg ? color(props.bg, 'var(--aurora-card)') : 'var(--aurora-card)'
  const padding = length(props.padding, '24px')
  const radius = length(props.radius, '16px')
  const hasNested = hasBlocks(props.blocks)
  const isEmpty = !title && !content && !hasNested && !children

  const grad = `linear-gradient(${angle}deg, ${colours.join(', ')}, ${colours[0]})`

  return (
    <div
      data-a2ui-motion
      className='min-w-0 p-[1.5px] shadow-[var(--aurora-shadow)]'
      style={{
        borderRadius: radius,
        background: grad,
        backgroundSize: '240% 240%',
        animation: animation('a2ui-gradient-pan', 6000, 0, 'ease infinite'),
      }}
    >
      <MotionStyles />
      <div
        className='min-w-0'
        style={{
          background: bg,
          borderRadius: `calc(${radius} - 1.5px)`,
          padding,
        }}
      >
        {title ? (
          <h3 className='mb-3 font-semibold text-[15px] text-[var(--aurora-text)] leading-snug tracking-[-0.01em]'>
            {title}
          </h3>
        ) : null}
        {content ? (
          <Rich value={content} className='text-[14px] text-[var(--aurora-text2)]' />
        ) : null}
        {hasNested ? (
          <div className={content ? 'mt-3 flex flex-col gap-3' : 'flex flex-col gap-3'}>
            <AtomBlocks blocks={props.blocks} />
          </div>
        ) : null}
        {children}
        {isEmpty ? <EmptyNote>Empty gradient border card</EmptyNote> : null}
      </div>
    </div>
  )
}
