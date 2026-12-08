'use client'

import { ArrowUpRight, Sparkles } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  pick,
  rec,
  records,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'

export default function SocialProofBanner({ props, emit }: AtomProps<'social_proof_banner'>) {
  const raw = rec(props)
  const metricValue = text(props.metric_value ?? raw.value)
  const metricLabel = text(props.metric_label ?? raw.label ?? raw.title)
  const iconUrl = safeMediaUrl(props.icon_url)
  const linkUrl = safeUrl(props.link_url ?? raw.url ?? raw.href)
  const testimonial = pick(raw, 'testimonial', 'quote', 'text')
  const logos = Array.isArray(raw.logos) ? records(raw.logos) : []

  if (!metricValue && !metricLabel && !testimonial && !logos.length) {
    return (
      <AtomCard>
        <EmptyNote>No social proof metrics provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      className='relative overflow-hidden text-center'
      style={{
        boxShadow: 'inset 0 1px 0 0 rgba(var(--aurora-glow), 0.35)',
      }}
      bodyClassName='flex flex-col items-center gap-3 py-2'
    >
      {iconUrl ? (
        <img
          src={iconUrl}
          alt={metricLabel || 'Achievement badge'}
          className='size-10 rounded-xl object-contain'
        />
      ) : (
        <div className='flex size-10 items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
          <Sparkles aria-hidden className='size-5' />
        </div>
      )}

      {metricValue ? (
        <div className='bg-[image:var(--aurora-grad-primary)] bg-clip-text font-extrabold text-[28px] text-transparent leading-tight tracking-[-0.03em] sm:text-[32px]'>
          {metricValue}
        </div>
      ) : null}

      {metricLabel ? (
        <p className='max-w-[28rem] font-medium text-[14px] text-[var(--aurora-text2)]'>
          {metricLabel}
        </p>
      ) : null}

      {logos.length ? (
        <div className='mt-1 flex flex-wrap items-center justify-center gap-4'>
          {logos.map((logo, idx) => {
            const src = safeMediaUrl(logo.url ?? logo.src)
            const name = pick(logo, 'name', 'label', 'title')
            return src ? (
              <img
                key={idx}
                src={src}
                alt={name || `Partner ${idx + 1}`}
                className='h-7 max-w-[110px] object-contain opacity-70 grayscale transition-opacity hover:opacity-100'
              />
            ) : name ? (
              <span
                key={idx}
                className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[12px] text-[var(--aurora-text3)]'
              >
                {name}
              </span>
            ) : null
          })}
        </div>
      ) : null}

      {testimonial ? (
        <blockquote className='max-w-[32rem] text-[13px] text-[var(--aurora-text2)] italic leading-relaxed'>
          &ldquo;{testimonial}&rdquo;
        </blockquote>
      ) : null}

      {linkUrl && linkUrl !== '#' ? (
        <a
          href={linkUrl}
          target={/^https:/i.test(linkUrl) ? '_blank' : undefined}
          rel={/^https:/i.test(linkUrl) ? 'noopener noreferrer' : undefined}
          onClick={() => emit('press')}
          className='mt-1 inline-flex items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-semibold text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          Learn more
          <ArrowUpRight aria-hidden className='size-3.5' />
        </a>
      ) : null}
    </AtomCard>
  )
}
