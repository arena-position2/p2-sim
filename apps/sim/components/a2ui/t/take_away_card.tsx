'use client'

import { Quote } from 'lucide-react'
import { type AtomProps, color, length, pick, rec, text } from '../shared'

export default function TakeAwayCard({ props }: AtomProps<'take_away_card'>) {
  const raw = rec(props)
  const headline = pick(raw, 'headline', 'text', 'quote', 'insight', 'title')
  if (!headline) return null

  const sub = pick(raw, 'sub', 'author', 'source', 'attribution')
  const accent = color(props.accent)
  const fontSize = length(props.size, '1.6rem')

  const gradList = Array.isArray(props.gradient) ? props.gradient : []
  const hasGradient =
    gradList.length >= 2 && Boolean(text(gradList[0]).trim()) && Boolean(text(gradList[1]).trim())
  const g0 = hasGradient ? color(gradList[0], accent) : accent
  const g1 = hasGradient ? color(gradList[1], accent) : accent

  const customTextColor = text(raw.text_color).trim() ? color(raw.text_color, '') : ''
  const textColor = customTextColor || (hasGradient ? '#ffffff' : 'var(--aurora-text)')
  const subColor = hasGradient ? 'rgba(255,255,255,0.78)' : accent

  return (
    <figure
      className='min-w-0 rounded-2xl border px-6 py-8 text-center sm:px-8 sm:py-10'
      style={{
        background: hasGradient
          ? `linear-gradient(135deg, ${g0}, ${g1})`
          : `linear-gradient(135deg, color-mix(in srgb, ${accent} 7%, var(--aurora-card)), color-mix(in srgb, ${accent} 14%, var(--aurora-card)))`,
        borderColor: hasGradient
          ? 'transparent'
          : `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
      }}
    >
      <div className='mb-3 flex justify-center'>
        <Quote aria-hidden className='size-7 opacity-55' style={{ color: subColor }} />
      </div>
      <blockquote
        className='mx-auto max-w-2xl font-extrabold leading-tight tracking-[-0.02em]'
        style={{ fontSize, color: textColor }}
      >
        {headline}
      </blockquote>
      {sub ? (
        <figcaption
          className='mt-4 font-semibold text-[12px] uppercase tracking-[0.1em]'
          style={{ color: subColor }}
        >
          {sub}
        </figcaption>
      ) : null}
    </figure>
  )
}
