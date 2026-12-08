'use client'

import { Check } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  list,
  Pill,
  pick,
  type Rec,
  safeUrl,
  text,
} from '../shared'

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  INR: '₹',
}

function formatPriceDisplay(
  rawPrice: string,
  rawCurrency: string,
  rawFrequency: string
): { main: string; suffix: string } {
  const price = rawPrice.trim()
  const currency = rawCurrency.trim()
  const frequency = rawFrequency.trim()

  const hasSymbolPrefix = /^[$€£¥₹]/.test(price)
  const symbol = currency
    ? (CURRENCY_SYMBOLS[currency.toUpperCase()] ?? (currency.length <= 2 ? currency : ''))
    : ''
  const main = !price ? '—' : hasSymbolPrefix || !symbol ? price : `${symbol}${price}`

  const hasSlash = price.includes('/')
  const suffix = !hasSlash && frequency ? `/${frequency.replace(/^\//, '')}` : ''
  return { main, suffix }
}

export function PricingTierCardView({ data, emit }: { data: Rec; emit: (event: string) => void }) {
  const name = pick(data, 'plan_name', 'name', 'title') || 'Plan'
  const rawPrice = text(data.price)
  const currency = text(data.currency)
  const frequency = pick(data, 'frequency', 'period')
  const description = text(data.description)
  const features = list(data.features)
    .map((f) => text(f))
    .filter(Boolean)
  const ctaLabel = pick(data, 'call_to_action_label', 'cta_label')
  const ctaUrl = safeUrl(data.call_to_action_url ?? data.cta_url)
  const highlighted = bool(data.is_highlighted ?? data.is_recommended, false)
  const badgeText = text(data.badge, highlighted ? 'Recommended' : '')

  const { main, suffix } = formatPriceDisplay(rawPrice, currency, frequency)

  const ctaClasses = highlighted
    ? 'mt-auto inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-[image:var(--aurora-grad-primary)] px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(var(--aurora-glow),0.28)] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
    : 'mt-auto inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-4 py-2.5 text-[14px] font-semibold text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  return (
    <AtomCard
      className={
        highlighted
          ? 'relative flex h-full flex-col border-[var(--aurora-accent)] shadow-[0_8px_28px_rgba(var(--aurora-glow),0.16)] ring-1 ring-[var(--aurora-accent)]/30'
          : 'relative flex h-full flex-col'
      }
      bodyClassName='flex flex-1 flex-col gap-4'
    >
      <div className='flex items-start justify-between gap-2'>
        <div className='min-w-0'>
          <h3 className='font-bold text-[16px] text-[var(--aurora-text)] tracking-[-0.01em]'>
            {name}
          </h3>
          {description ? (
            <p className='mt-1 text-[13px] text-[var(--aurora-text2)]'>{description}</p>
          ) : null}
        </div>
        {badgeText ? <Pill tone='accent'>{badgeText}</Pill> : null}
      </div>

      <div className='flex items-baseline gap-1'>
        <span className='font-extrabold text-[30px] text-[var(--aurora-text)] leading-none tracking-[-0.03em]'>
          {main}
        </span>
        {suffix ? (
          <span className='font-medium text-[13px] text-[var(--aurora-text3)]'>{suffix}</span>
        ) : null}
      </div>

      {features.length > 0 ? (
        <ul className='flex flex-1 flex-col gap-2 border-[var(--aurora-line)] border-t pt-3.5 text-[13px] text-[var(--aurora-text2)]'>
          {features.map((feat, idx) => (
            <li key={idx} className='flex items-start gap-2'>
              <Check className='mt-0.5 size-4 shrink-0 text-[var(--aurora-accent)]' aria-hidden />
              <span className='min-w-0 break-words'>{feat}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className='flex-1' />
      )}

      {ctaLabel ? (
        ctaUrl && ctaUrl !== '#' ? (
          <a
            href={ctaUrl}
            {...(/^https:/i.test(ctaUrl) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            onClick={() => emit('press')}
            className={ctaClasses}
          >
            {ctaLabel}
          </a>
        ) : (
          <button type='button' onClick={() => emit('press')} className={ctaClasses}>
            {ctaLabel}
          </button>
        )
      ) : null}
    </AtomCard>
  )
}

export default function PricingTierCard({ props, emit }: AtomProps<'pricing_tier_card'>) {
  return <PricingTierCardView data={props} emit={emit} />
}
