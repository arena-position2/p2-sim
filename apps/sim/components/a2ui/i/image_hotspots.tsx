'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  MotionStyles,
  num,
  pick,
  Rich,
  records,
  safeMediaUrl,
  text,
} from '../shared'

export default function ImageHotspots({ props, emit }: AtomProps<'image_hotspots'>) {
  const [active, setActive] = useState<number | null>(0)
  const src = safeMediaUrl(props.image_url ?? props.url)
  const alt = pick(props, 'alt_text', 'alt') || 'Interactive image'
  const hotspots = records(props.hotspots)

  if (!src) {
    return (
      <AtomCard>
        <EmptyNote>No valid image URL provided for hotspots.</EmptyNote>
      </AtomCard>
    )
  }

  const current = active !== null && active < hotspots.length ? hotspots[active] : null

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <MotionStyles />
      <div
        data-a2ui-motion
        className='relative w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'
      >
        <img src={src} alt={alt} loading='lazy' className='block h-auto w-full object-cover' />
        <div className='pointer-events-none absolute inset-0'>
          {hotspots.map((spot, idx) => {
            const x = clamp(num(spot.x_position ?? spot.x, 50), 2, 98)
            const y = clamp(num(spot.y_position ?? spot.y, 50), 2, 98)
            const label = pick(spot, 'label', 'title', 'name') || `Point ${idx + 1}`
            const isSelected = active === idx

            return (
              <div
                key={idx}
                className='-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute'
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span
                  aria-hidden
                  className='pointer-events-none absolute inset-0 rounded-full bg-[var(--aurora-accent)]/40'
                  style={{ animation: 'a2ui-ping 2.2s cubic-bezier(0,0,0.2,1) infinite' }}
                />
                <button
                  type='button'
                  aria-label={label}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setActive(isSelected ? null : idx)
                    emit('select')
                  }}
                  className={`relative flex size-7 cursor-pointer items-center justify-center rounded-full border-2 border-white font-bold text-[11px] text-white shadow-md transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                    isSelected
                      ? 'scale-115 bg-[var(--aurora-c1)]'
                      : 'bg-[var(--aurora-accent)] hover:scale-110'
                  }`}
                >
                  {idx + 1}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {hotspots.length > 0 ? (
        <div className='flex flex-col gap-2'>
          <div className='flex flex-wrap gap-1.5'>
            {hotspots.map((spot, idx) => {
              const label = pick(spot, 'label', 'title', 'name') || `Point ${idx + 1}`
              const isSelected = active === idx
              return (
                <button
                  key={idx}
                  type='button'
                  onClick={() => {
                    setActive(idx)
                    emit('select')
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium text-[12px] transition-colors ${
                    isSelected
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
                  }`}
                >
                  <span className='font-bold font-mono text-[11px]'>{idx + 1}</span>
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
          {current ? (
            <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5'>
              <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>
                {pick(current, 'label', 'title', 'name') || `Point ${(active ?? 0) + 1}`}
              </div>
              {text(current.content ?? current.description ?? current.text) ? (
                <Rich
                  value={pick(current, 'content', 'description', 'text')}
                  className='mt-1 text-[13px] text-[var(--aurora-text2)]'
                />
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
