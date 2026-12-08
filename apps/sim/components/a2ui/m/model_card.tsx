'use client'

import { Check, ExternalLink, X } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  bool,
  color,
  isRec,
  list,
  Pill,
  pick,
  Rich,
  rec,
  records,
  safeUrl,
  text,
} from '../shared'

export default function ModelCard({ props, emit }: AtomProps<'model_card'>) {
  const raw = rec(props)
  const name = text(props.name)
  const provider = text(props.provider)
  const version = text(raw.version)
  const license = text(raw.license)
  const description = text(raw.description)
  const contextWindow = text(props.context_window)
  const pricing = text(props.pricing)
  const accent = color(props.accent, '#7c3aed')
  const link = safeUrl(raw.link)

  const capabilities = list(props.capabilities)
    .map((entry) => {
      if (typeof entry === 'string') return { label: entry, supported: true }
      if (isRec(entry)) {
        const label = pick(entry, 'label', 'name', 'text', 'title')
        const supported = entry.supported === undefined ? true : bool(entry.supported, true)
        return label ? { label, supported } : null
      }
      return null
    })
    .filter((entry): entry is { label: string; supported: boolean } => entry !== null)

  const metrics = records(raw.metrics).filter((m) => text(m.value) || text(m.label))
  const tags = list(raw.tags)
    .map((t) => text(t))
    .filter(Boolean)

  if (!name && !provider && !capabilities.length && !contextWindow && !pricing) return null

  const metaItems: Array<[string, string]> = []
  if (contextWindow) metaItems.push(['Context', contextWindow])
  if (pricing) metaItems.push(['Pricing', pricing])

  return (
    <AtomCard
      className='relative overflow-hidden'
      style={{ boxShadow: `inset 0 2px 0 0 ${accent}` }}
      actions={license ? <Pill tone='neutral'>{license}</Pill> : undefined}
      eyebrow={provider ? <span style={{ color: accent }}>{provider}</span> : undefined}
      title={
        name ? (
          <span className='inline-flex flex-wrap items-baseline gap-2 font-bold text-[17px]'>
            <span>{name}</span>
            {version ? (
              <span className='font-mono font-normal text-[12px] text-[var(--aurora-text3)]'>
                v{version}
              </span>
            ) : null}
          </span>
        ) : undefined
      }
    >
      {description ? (
        <Rich value={description} className='mb-3 text-[13px] text-[var(--aurora-text2)]' />
      ) : null}

      {capabilities.length > 0 ? (
        <div className='flex flex-wrap gap-1.5'>
          {capabilities.map((cap, index) => (
            <span
              key={index}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium text-[11px] ${
                cap.supported
                  ? ''
                  : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)] line-through opacity-75'
              }`}
              style={
                cap.supported
                  ? {
                      color: accent,
                      background: `color-mix(in srgb, ${accent} 10%, transparent)`,
                      borderColor: `color-mix(in srgb, ${accent} 32%, transparent)`,
                    }
                  : undefined
              }
            >
              {cap.supported ? (
                <Check className='size-3 shrink-0' />
              ) : (
                <X className='size-3 shrink-0' />
              )}
              {cap.label}
            </span>
          ))}
        </div>
      ) : null}

      {metrics.length > 0 ? (
        <div className='mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3'>
          {metrics.map((m, idx) => (
            <div
              key={idx}
              className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-center'
            >
              <div className='font-bold text-[15px] tabular-nums' style={{ color: accent }}>
                {text(m.value, '—')}
              </div>
              <div className='text-[11px] text-[var(--aurora-text3)]'>
                {pick(m, 'label', 'name')}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tags.length > 0 ? (
        <div className='mt-3 flex flex-wrap gap-1.5'>
          {tags.map((tag, idx) => (
            <Pill key={idx} tone='neutral'>
              {tag}
            </Pill>
          ))}
        </div>
      ) : null}

      {metaItems.length > 0 || link ? (
        <div className='mt-3.5 flex flex-wrap items-center justify-between gap-4 border-[var(--aurora-line)] border-t pt-3'>
          <div className='flex flex-wrap gap-6'>
            {metaItems.map(([k, v]) => (
              <div key={k} className='flex flex-col gap-0.5'>
                <span className='font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                  {k}
                </span>
                <span className='font-semibold text-[13px] text-[var(--aurora-text)]'>{v}</span>
              </div>
            ))}
          </div>
          {link ? (
            <ActionLink
              href={link}
              variant='tertiary'
              onClick={() => emit('press')}
              label={
                <span className='inline-flex items-center gap-1'>
                  View model <ExternalLink className='size-3' />
                </span>
              }
            />
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
