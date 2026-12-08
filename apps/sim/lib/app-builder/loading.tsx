'use client'

import { cn } from '@sim/emcn'
import { Sparkles } from 'lucide-react'

export type SpinnerSize = 'sm' | 'md' | 'lg'
export type SkeletonVariant = 'article' | 'table' | 'stats' | 'card'

const SPINNER_SIZES: Record<SpinnerSize, { box: string; inset: string; icon: string }> = {
  sm: { box: 'size-5', inset: 'inset-[2px]', icon: 'size-2.5' },
  md: { box: 'size-7', inset: 'inset-[2.5px]', icon: 'size-3.5' },
  lg: { box: 'size-12', inset: 'inset-[3px]', icon: 'size-6' },
}

const BAR_CLASS = 'animate-pulse rounded-lg bg-[var(--aurora-inset)]'

/** Aurora conic-gradient ring with pulsing sparkle. Uses aurora-ai-spin and aurora-ai-spark from aurora.css. */
export function AuroraSpinner({
  size = 'md',
  label,
  centered = false,
}: {
  size?: SpinnerSize
  label?: string | null
  centered?: boolean
}) {
  const s = SPINNER_SIZES[size]
  const ring = (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center', s.box)}
      aria-hidden
    >
      <span className='aurora-ai-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#5c75f6,#60a5fa,#2dd4bf,#fb7185,#5c75f6)]' />
      <span className={cn('absolute rounded-full bg-[var(--aurora-panel)]', s.inset)} />
      <Sparkles className={cn('aurora-ai-spark relative text-[var(--aurora-accent)]', s.icon)} />
    </span>
  )

  if (!label) {
    return centered ? <div className='flex items-center justify-center py-4'>{ring}</div> : ring
  }

  return (
    <div
      role='status'
      aria-live='polite'
      className={cn(
        'flex items-center gap-3',
        size === 'lg' || centered ? 'flex-col justify-center py-4 text-center' : 'flex-row'
      )}
    >
      {ring}
      <span className='text-[13px] text-[var(--aurora-text2)]'>{label}</span>
    </div>
  )
}

const LINE_WIDTHS = ['w-full', 'w-11/12', 'w-5/6', 'w-3/4', 'w-4/5', 'w-2/3'] as const

export function AuroraSkeletonBody({
  variant = 'article',
  rows = 4,
  label,
}: {
  variant?: SkeletonVariant
  rows?: number
  label?: string | null
}) {
  const count = Math.max(1, Math.min(10, Math.round(rows)))

  if (variant === 'card') {
    return (
      <div className='flex min-h-[160px] flex-col items-center justify-center gap-4 py-4'>
        <AuroraSpinner size='lg' label={label ?? 'Running…'} />
        <div className='flex w-full max-w-[360px] flex-col gap-2'>
          <div className={cn(BAR_CLASS, 'mx-auto h-3 w-3/4')} />
          <div className={cn(BAR_CLASS, 'mx-auto h-3 w-1/2')} />
        </div>
      </div>
    )
  }

  if (variant === 'stats') {
    return (
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4' aria-busy='true'>
        {Array.from({ length: Math.min(count, 8) }).map((_, i) => (
          <div
            key={i}
            className='rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]/60 p-3'
          >
            <div className={cn(BAR_CLASS, 'h-3 w-20')} />
            <div className={cn(BAR_CLASS, 'mt-2 h-5 w-24')} />
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'table') {
    return (
      <div
        className='overflow-hidden rounded-xl border border-[var(--aurora-line)]'
        aria-busy='true'
      >
        <div className='grid grid-cols-4 gap-3 border-[var(--aurora-line)] border-b bg-[var(--aurora-panel-2)] px-3 py-2.5'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={cn(BAR_CLASS, 'h-3 w-20')} />
          ))}
        </div>
        <div className='divide-y divide-[var(--aurora-line)]/60'>
          {Array.from({ length: count }).map((_, row) => (
            <div key={row} className='grid grid-cols-4 gap-3 px-3 py-3'>
              <div className={cn(BAR_CLASS, 'h-3.5 w-5/6')} />
              <div className={cn(BAR_CLASS, 'h-3.5 w-2/3')} />
              <div className={cn(BAR_CLASS, 'h-3.5 w-1/2')} />
              <div className={cn(BAR_CLASS, 'h-3.5 w-3/4')} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-3' aria-busy='true'>
      {label ? (
        <div className='flex items-center gap-2.5 pb-1'>
          <AuroraSpinner size='sm' />
          <span className='text-[13px] text-[var(--aurora-text2)]'>{label}</span>
        </div>
      ) : null}
      <div className={cn(BAR_CLASS, 'h-5 w-2/5')} />
      <div className='flex flex-col gap-2'>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={cn(BAR_CLASS, 'h-3.5', LINE_WIDTHS[i % LINE_WIDTHS.length])} />
        ))}
      </div>
    </div>
  )
}
