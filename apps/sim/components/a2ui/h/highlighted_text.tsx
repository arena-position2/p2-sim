'use client'

import { useState } from 'react'
import { type AtomProps, color, text } from '../shared'

export default function HighlightedText({ props }: AtomProps<'highlighted_text'>) {
  const [pinned, setPinned] = useState(false)
  const passage = text(props.text)
  const annotation = text(props.annotation)
  if (!passage) return null

  const bg = color(props.color, '#fef08a')
  const noteBg = color(props.annotation_color, '#fbbf24')

  return (
    <span className='group relative inline-flex max-w-full flex-wrap items-baseline gap-1.5 align-baseline'>
      <mark
        onClick={annotation ? () => setPinned((v) => !v) : undefined}
        className={`rounded-[4px] px-1.5 py-0.5 text-[var(--aurora-text)] ${annotation ? 'cursor-pointer' : ''}`}
        style={{
          backgroundColor: `color-mix(in srgb, ${bg} 45%, transparent)`,
          boxShadow: `inset 0 -2px 0 color-mix(in srgb, ${bg} 85%, transparent)`,
        }}
      >
        {passage}
      </mark>
      {annotation ? (
        <span
          role='note'
          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-semibold text-[11px] text-[var(--aurora-text)] transition-opacity ${
            pinned ? 'opacity-100' : 'opacity-85 sm:opacity-70 sm:group-hover:opacity-100'
          }`}
          style={{
            backgroundColor: `color-mix(in srgb, ${noteBg} 24%, var(--aurora-panel))`,
            borderColor: `color-mix(in srgb, ${noteBg} 55%, transparent)`,
          }}
        >
          {annotation}
        </span>
      ) : null}
    </span>
  )
}
