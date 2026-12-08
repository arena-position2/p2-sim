'use client'

import { Repeat, Sparkles } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  bool,
  MediaImage,
  Pill,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'

export default function LottieAnimation({ props, emit }: AtomProps<'lottie_animation'>) {
  const assetUrl = safeUrl(props.src_url ?? props.url)
  const fallbackImage = safeMediaUrl(props.fallback_image_url)
  const caption = text(props.caption ?? props.title)
  const loop = bool(props.loop, true)

  return (
    <AtomCard
      eyebrow='Lottie Animation'
      title={caption || undefined}
      actions={
        <Pill tone={loop ? 'accent' : 'neutral'}>
          <Repeat aria-hidden className='size-3' />
          <span>{loop ? 'Loop' : 'Play once'}</span>
        </Pill>
      }
      footer={
        assetUrl && assetUrl !== '#' ? (
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <span className='min-w-0 truncate font-mono text-[11px] text-[var(--aurora-text3)]'>
              {assetUrl}
            </span>
            <ActionLink
              label='Open animation asset'
              href={assetUrl}
              onClick={() => emit('press')}
              variant='tertiary'
            />
          </div>
        ) : undefined
      }
    >
      {fallbackImage ? (
        <div className='overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
          <MediaImage
            src={fallbackImage}
            alt={caption || 'Animation preview'}
            className='max-h-[360px]'
            fit='contain'
          />
        </div>
      ) : (
        <div className='flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-xl border border-[var(--aurora-line2)] border-dashed bg-[var(--aurora-inset)] px-4 py-8 text-center'>
          <span className='inline-flex size-11 items-center justify-center rounded-2xl bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
            <Sparkles aria-hidden className='size-5' />
          </span>
          <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>
            {caption || 'Vector animation preview'}
          </div>
          <div className='text-[12px] text-[var(--aurora-text3)]'>
            Static preview shown — Lottie player is not bundled in this view.
          </div>
        </div>
      )}
    </AtomCard>
  )
}
