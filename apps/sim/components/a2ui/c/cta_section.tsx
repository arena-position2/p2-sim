'use client'

import { ArrowRight } from 'lucide-react'
import { type AtomProps, color, isRec, pick, type Rec, Rich, safeUrl, text } from '../shared'

function parseCta(
  raw: unknown,
  fallbackLabel: string,
  fallbackUrl: unknown
): { label: string; url?: string } | null {
  if (isRec(raw)) {
    const label = pick(raw, 'label', 'text', 'title') || fallbackLabel
    const url = safeUrl(raw.url ?? raw.href ?? fallbackUrl)
    return label ? { label, url } : null
  }
  const asUrl = safeUrl(raw)
  if (asUrl) return { label: fallbackLabel || 'Learn more', url: asUrl }
  const asText = text(raw)
  if (asText) return { label: asText, url: safeUrl(fallbackUrl) }
  if (fallbackLabel) return { label: fallbackLabel, url: safeUrl(fallbackUrl) }
  return null
}

export default function CtaSection({ props, emit }: AtomProps<'cta_section'>) {
  const heading = pick(props, 'heading', 'headline', 'title')
  const body = pick(props, 'body', 'description', 'subheadline')
  const primary = parseCta(
    props.primary_cta,
    pick(props as Rec, 'primary_label'),
    (props as Rec).primary_url
  )
  const secondary = parseCta(
    props.secondary_cta,
    pick(props as Rec, 'secondary_label'),
    (props as Rec).secondary_url
  )

  const hasBg = Boolean(text(props.background).trim())
  const bg = hasBg ? color(props.background) : 'var(--aurora-grad-primary)'

  const renderBtn = (cta: { label: string; url?: string }, variant: 'primary' | 'secondary') => {
    const classes =
      variant === 'primary'
        ? 'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-900 shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'
        : 'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/40 bg-white/15 px-5 py-2.5 text-[14px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white'

    if (cta.url && cta.url !== '#') {
      const external = /^https:/i.test(cta.url)
      return (
        <a
          href={cta.url}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onClick={() => emit('press')}
          className={classes}
        >
          <span>{cta.label}</span>
          {variant === 'primary' ? <ArrowRight aria-hidden className='size-4' /> : null}
        </a>
      )
    }
    return (
      <button type='button' onClick={() => emit('press')} className={classes}>
        <span>{cta.label}</span>
        {variant === 'primary' ? <ArrowRight aria-hidden className='size-4' /> : null}
      </button>
    )
  }

  return (
    <section
      className='flex min-w-0 flex-col items-center rounded-2xl px-6 py-9 text-center text-white shadow-[var(--aurora-shadow)] sm:px-10'
      style={{ background: bg }}
    >
      {heading ? (
        <h2 className='max-w-[36rem] font-extrabold text-[22px] leading-tight tracking-[-0.02em] sm:text-[26px]'>
          {heading}
        </h2>
      ) : null}
      {body ? (
        <div className='mt-2.5 max-w-[32rem] text-white/85'>
          <Rich value={body} className='text-[14px] text-white/90 leading-relaxed' />
        </div>
      ) : null}
      {primary || secondary ? (
        <div className='mt-6 flex flex-wrap items-center justify-center gap-3'>
          {primary ? renderBtn(primary, 'primary') : null}
          {secondary ? renderBtn(secondary, 'secondary') : null}
        </div>
      ) : null}
    </section>
  )
}
