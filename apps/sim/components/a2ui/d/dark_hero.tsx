'use client'

import { type AtomProps, safeUrl, text } from '../shared'

const DEFAULT_GRADIENT = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)'
const SAFE_GRADIENT = /^(linear|radial)-gradient\(\s*[\w\s.,#%+-]+\)$/i

function safeGradient(value: unknown): string {
  const candidate = text(value).trim()
  if (!candidate || /url\s*\(/i.test(candidate)) return DEFAULT_GRADIENT
  return SAFE_GRADIENT.test(candidate) ? candidate : DEFAULT_GRADIENT
}

export default function DarkHero({ props, emit }: AtomProps<'dark_hero'>) {
  const heading = text(props.heading)
  const subtext = text(props.subtext)
  const badge = text(props.badge)
  const gradient = safeGradient(props.gradient)
  const ctaLabel = text(props.cta_label)
  const ctaUrl = safeUrl(props.cta_url)
  const align = text(props.align, 'center').toLowerCase() === 'left' ? 'left' : 'center'
  const isCenter = align === 'center'

  if (!heading && !subtext && !badge && !ctaLabel) return null

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f172a] px-6 py-12 sm:px-10 sm:py-14 ${isCenter ? 'text-center' : 'text-left'}`}
    >
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 opacity-20'
        style={{
          background: `radial-gradient(circle at ${isCenter ? '50% 0%' : '15% 0%'}, #6366f1, transparent 65%)`,
        }}
      />
      <div className={`relative flex flex-col gap-4 ${isCenter ? 'items-center' : 'items-start'}`}>
        {badge ? (
          <span className='inline-flex items-center rounded-full border border-white/20 bg-white/5 px-3.5 py-1 font-semibold text-[11px] text-white/70 uppercase tracking-[0.1em]'>
            {badge}
          </span>
        ) : null}
        {heading ? (
          <h1
            className='max-w-3xl bg-clip-text font-black text-[clamp(1.75rem,4.5vw,3.25rem)] text-transparent leading-[1.1] tracking-[-0.03em]'
            style={{ backgroundImage: gradient }}
          >
            {heading}
          </h1>
        ) : null}
        {subtext ? (
          <p className='max-w-[36rem] text-[15px] text-white/60 leading-relaxed'>{subtext}</p>
        ) : null}
        {ctaLabel ? (
          ctaUrl && ctaUrl !== '#' ? (
            <a
              href={ctaUrl}
              target={/^https:/i.test(ctaUrl) ? '_blank' : undefined}
              rel={/^https:/i.test(ctaUrl) ? 'noopener noreferrer' : undefined}
              onClick={() => emit('press')}
              className='mt-2 inline-flex items-center justify-center rounded-full px-7 py-3 font-bold text-[14px] text-white shadow-lg transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={{ backgroundImage: gradient }}
            >
              {ctaLabel}
            </a>
          ) : (
            <button
              type='button'
              onClick={() => emit('press')}
              className='mt-2 inline-flex cursor-pointer items-center justify-center rounded-full px-7 py-3 font-bold text-[14px] text-white shadow-lg transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={{ backgroundImage: gradient }}
            >
              {ctaLabel}
            </button>
          )
        ) : null}
      </div>
    </section>
  )
}
