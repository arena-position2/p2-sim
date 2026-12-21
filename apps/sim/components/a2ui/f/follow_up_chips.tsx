'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { type AtomProps, color, Eyebrow, isRec, list, pick, text } from '../shared'

export default function FollowUpChips({ props, emit }: AtomProps<'follow_up_chips'>) {
  const raw = props.items ?? props.chips ?? props.suggestions
  const items = list(raw)
    .map((entry) => (isRec(entry) ? pick(entry, 'text', 'label', 'title', 'name') : text(entry)))
    .filter(Boolean)
  const label = text(props.label)
  const hasAccent = Boolean(text(props.accent).trim())
  const accent = color(props.accent)
  const [selected, setSelected] = useState<number | null>(null)

  if (!items.length) return null

  return (
    <div className='min-w-0'>
      {label ? <Eyebrow className='mb-2'>{label}</Eyebrow> : null}
      <div className='flex flex-wrap gap-2'>
        {items.map((chip, index) => {
          const active = selected === index
          return (
            <button
              key={`${chip}-${index}`}
              type='button'
              aria-pressed={active}
              onClick={() => {
                setSelected(index)
                emit('press')
              }}
              className={`group inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium text-[13px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                active
                  ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                  : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)] hover:text-[var(--aurora-accent)]'
              }`}
              style={
                hasAccent
                  ? {
                      borderColor: active
                        ? accent
                        : `color-mix(in srgb, ${accent} 40%, transparent)`,
                      backgroundColor: active
                        ? `color-mix(in srgb, ${accent} 18%, transparent)`
                        : `color-mix(in srgb, ${accent} 10%, transparent)`,
                      color: accent,
                    }
                  : undefined
              }
            >
              <span className='truncate'>{chip}</span>
              <ArrowRight
                aria-hidden='true'
                className='size-3 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5'
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
