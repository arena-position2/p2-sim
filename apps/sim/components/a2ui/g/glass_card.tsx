'use client'

import { type AtomProps, clamp, EmptyNote, length, num, Rich, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function GlassCard({ props, children }: AtomProps<'glass_card'>) {
  const title = text(props.title)
  const content = text(props.content)
  const blur = clamp(num(props.blur, 18), 0, 64)
  const padding = length(props.padding, '20px')
  const radius = length(props.radius, '16px')
  const hasNested = hasBlocks(props.blocks)
  const isEmpty = !title && !content && !hasNested && !children

  return (
    <section
      data-a2ui-card=''
      className='[[data-a2ui-card]_&]:!bg-[var(--aurora-panel-2)] [[data-a2ui-card]_&]:!shadow-none relative flex w-full min-w-0 flex-col gap-3.5 overflow-hidden shadow-[var(--aurora-shadow)]'
      style={{
        background: 'var(--aurora-glass2)',
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        border: '1px solid var(--aurora-line)',
        borderRadius: radius,
        padding,
      }}
    >
      {title ? (
        <h3 className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug tracking-[-0.01em]'>
          {title}
        </h3>
      ) : null}
      {content ? <Rich value={content} className='text-[14px] text-[var(--aurora-text2)]' /> : null}
      {hasNested ? (
        <div className='flex flex-col gap-3'>
          <AtomBlocks blocks={props.blocks} />
        </div>
      ) : null}
      {children}
      {isEmpty ? <EmptyNote>Empty glass card</EmptyNote> : null}
    </section>
  )
}
