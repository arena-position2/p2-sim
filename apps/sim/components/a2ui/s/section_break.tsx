'use client'

import { type AtomProps, color, text } from '../shared'

export default function SectionBreak({ props }: AtomProps<'section_break'>) {
  const label = text(props.label)
  const styleKind = text(props.style, 'line').toLowerCase()
  const borderStyle =
    styleKind === 'dashed'
      ? 'dashed'
      : styleKind === 'dots' || styleKind === 'dotted'
        ? 'dotted'
        : 'solid'
  const lineColor = color(props.accent, 'var(--aurora-line2)')

  if (!label) {
    return (
      <hr
        className='my-6 border-0 border-t'
        style={{ borderTopStyle: borderStyle, borderTopColor: lineColor }}
      />
    )
  }

  return (
    <div role='separator' aria-label={label} className='my-6 flex items-center gap-3'>
      <div
        className='flex-1 border-t'
        style={{ borderTopStyle: borderStyle, borderTopColor: lineColor }}
      />
      <span className='whitespace-nowrap font-bold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
        {label}
      </span>
      <div
        className='flex-1 border-t'
        style={{ borderTopStyle: borderStyle, borderTopColor: lineColor }}
      />
    </div>
  )
}
