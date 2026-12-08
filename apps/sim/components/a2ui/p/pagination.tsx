'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type AtomProps, clamp, cnTab, num, optNum, useAtomValue } from '../shared'

function visiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p += 1) pages.push(p)
  if (end < total - 1) pages.push('ellipsis')
  pages.push(total)
  return pages
}

export default function Pagination({ props, emit, bindings }: AtomProps<'pagination'>) {
  const total = Math.max(1, Math.round(num(props.total_pages ?? props.total, 1)))
  const propCurrent = optNum(props.current_page ?? props.current)
  const [rawPage, setRawPage] = useAtomValue<number>(
    propCurrent,
    bindings?.current_page ?? bindings?.current ?? bindings?.value,
    1
  )
  const current = clamp(Math.round(num(rawPage, 1)), 1, total)

  if (
    total <= 1 &&
    propCurrent === undefined &&
    props.total_pages === undefined &&
    props.total === undefined
  ) {
    return null
  }

  const go = (next: number) => {
    const target = clamp(next, 1, total)
    if (target === current) return
    setRawPage(target)
    emit('change')
  }

  const pages = visiblePages(current, total)

  return (
    <nav
      aria-label='Pagination'
      className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'
    >
      <div className='flex flex-wrap items-center gap-1.5'>
        <button
          type='button'
          disabled={current <= 1}
          onClick={() => go(current - 1)}
          aria-label='Previous page'
          className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-1.5 font-medium text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
        >
          <ChevronLeft className='size-3.5' aria-hidden />
          <span>Prev</span>
        </button>

        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              aria-hidden
              className='px-1.5 text-[12px] text-[var(--aurora-text3)]'
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type='button'
              aria-current={entry === current ? 'page' : undefined}
              onClick={() => go(entry)}
              className={`${cnTab(entry === current)} min-w-8 justify-center px-2.5 py-1 text-[12px]`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type='button'
          disabled={current >= total}
          onClick={() => go(current + 1)}
          aria-label='Next page'
          className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-1.5 font-medium text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
        >
          <span>Next</span>
          <ChevronRight className='size-3.5' aria-hidden />
        </button>
      </div>

      <span className='font-medium text-[12px] text-[var(--aurora-text3)]'>
        Page {current} of {total}
      </span>
    </nav>
  )
}
