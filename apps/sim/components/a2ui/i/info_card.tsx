'use client'

import { Info } from 'lucide-react'
import { AtomCard, type AtomProps, color, pick, Rich, rec, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function InfoCard({ props }: AtomProps<'info_card'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'label', 'name')
  const body = pick(raw, 'text', 'content', 'body', 'description')
  const iconName = text(raw.icon)
  const hasAccent = Boolean(text(raw.accent).trim())
  const accent = color(raw.accent, 'var(--aurora-c2)')

  if (!title && !body) return null

  return (
    <AtomCard
      style={
        hasAccent
          ? {
              borderColor: `color-mix(in srgb, ${accent} 32%, transparent)`,
              background: `color-mix(in srgb, ${accent} 6%, var(--aurora-card))`,
            }
          : undefined
      }
    >
      <div className='flex items-start gap-3'>
        <span
          className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg'
          style={{
            background: `color-mix(in srgb, ${accent} 14%, transparent)`,
            color: accent,
          }}
        >
          {iconName ? (
            <AtomIcon name={iconName} size={16} />
          ) : (
            <Info aria-hidden className='size-4' />
          )}
        </span>
        <div className='min-w-0 flex-1'>
          {title ? (
            <h3 className='font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
              {title}
            </h3>
          ) : null}
          {body ? (
            <Rich
              value={body}
              className='mt-1 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
            />
          ) : null}
        </div>
      </div>
    </AtomCard>
  )
}
