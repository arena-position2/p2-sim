'use client'

import { type AtomProps, color, length, text } from '../shared'
import { AtomBlocks } from '../shared/blocks'

export default function ColorSection({ props, children }: AtomProps<'color_section'>) {
  const accent = color(props.accent, 'var(--aurora-accent)')
  const style = text(props.style, 'tint').toLowerCase()
  const background =
    style === 'tint'
      ? `color-mix(in srgb, ${accent} 8%, var(--aurora-glass2))`
      : 'var(--aurora-glass2)'
  return (
    <section
      data-a2ui-card=''
      className='[[data-a2ui-card]_&]:!bg-[var(--aurora-panel-2)] flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--aurora-line)] text-[var(--aurora-text)]'
      style={{ background, padding: length(props.padding, '20px') }}
    >
      <AtomBlocks blocks={props.blocks} />
      {children}
    </section>
  )
}
