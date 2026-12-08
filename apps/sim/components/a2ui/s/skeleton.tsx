'use client'

import { Skeleton as UiSkeleton } from '@/components/app-builder/ui/skeleton'
import { type AtomProps, clamp, length, num, rec, text } from '../shared'

const TEXT_WIDTHS = ['w-full', 'w-11/12', 'w-4/5', 'w-5/6', 'w-3/4', 'w-2/3']
const LIST_WIDTHS = ['w-3/4', 'w-4/5', 'w-2/3', 'w-5/6', 'w-3/5']

export default function Skeleton({ props }: AtomProps<'skeleton'>) {
  const raw = rec(props)
  const kind = text(props.skeleton_type ?? raw.variant, 'text').toLowerCase()
  const rows = clamp(Math.round(num(props.rows, 3)), 1, 12)
  const cols = clamp(Math.round(num(props.cols, 3)), 1, 8)
  const imgHeight = length(props.height, '200px') ?? '200px'

  const barClass = 'bg-[var(--aurora-track)]'

  if (kind === 'avatar_row') {
    return (
      <div role='status' aria-label='Loading' className='flex flex-col gap-3'>
        <span className='sr-only'>Loading…</span>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className='flex items-center gap-3'>
            <UiSkeleton className={`size-10 shrink-0 rounded-full ${barClass}`} />
            <div className='flex min-w-0 flex-1 flex-col gap-2'>
              <UiSkeleton className={`h-3 w-3/5 rounded-md ${barClass}`} />
              <UiSkeleton className={`h-2.5 w-2/5 rounded-md ${barClass}`} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (kind === 'card') {
    return (
      <div
        role='status'
        aria-label='Loading'
        className='aurora-g !rounded-2xl flex flex-col gap-3 p-4'
      >
        <span className='sr-only'>Loading…</span>
        <UiSkeleton className={`h-40 w-full rounded-xl ${barClass}`} />
        <UiSkeleton className={`h-3.5 w-3/4 rounded-md ${barClass}`} />
        <UiSkeleton className={`h-3 w-1/2 rounded-md ${barClass}`} />
      </div>
    )
  }

  if (kind === 'image') {
    return (
      <div role='status' aria-label='Loading'>
        <span className='sr-only'>Loading…</span>
        <UiSkeleton className={`w-full rounded-2xl ${barClass}`} style={{ height: imgHeight }} />
      </div>
    )
  }

  if (kind === 'table') {
    return (
      <div role='status' aria-label='Loading' className='flex flex-col gap-2.5'>
        <span className='sr-only'>Loading…</span>
        <div
          className='grid gap-2'
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <UiSkeleton key={c} className={`h-3.5 rounded-md ${barClass}`} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className='grid gap-2'
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              opacity: Math.max(0.45, 1 - r * 0.08),
            }}
          >
            {Array.from({ length: cols }).map((_, c) => (
              <UiSkeleton key={c} className={`h-3 rounded-md ${barClass}`} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (kind === 'list') {
    return (
      <div role='status' aria-label='Loading' className='flex flex-col gap-2.5'>
        <span className='sr-only'>Loading…</span>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className='flex items-center gap-2.5'>
            <UiSkeleton className={`size-2 shrink-0 rounded-full ${barClass}`} />
            <UiSkeleton
              className={`h-3 rounded-md ${LIST_WIDTHS[i % LIST_WIDTHS.length]} ${barClass}`}
            />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div role='status' aria-label='Loading' className='flex flex-col gap-2.5'>
      <span className='sr-only'>Loading…</span>
      {Array.from({ length: rows }).map((_, i) => {
        const w = i === rows - 1 && rows > 1 ? 'w-3/5' : TEXT_WIDTHS[i % TEXT_WIDTHS.length]
        return <UiSkeleton key={i} className={`h-3 rounded-md ${w} ${barClass}`} />
      })}
    </div>
  )
}
