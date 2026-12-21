'use client'

import { Globe, Monitor } from 'lucide-react'
import { type AtomProps, clamp, num, safeUrl, text } from '../shared'
import { SafeIframe } from '../shared/embed'

export default function PreviewFrame({ props, children }: AtomProps<'preview_frame'>) {
  const label = text(props.label)
  const rawSrc = text(props.src).trim()
  const safeSrc = safeUrl(rawSrc)
  const height = clamp(num(props.height, 320), 120, 900)
  const emptyMessage = text(props.emptyMessage, 'Nothing selected yet.')

  const displayUrl = safeSrc ? safeSrc.replace(/^https?:\/\//i, '') : ''

  return (
    <section className='aurora-g !rounded-2xl min-w-0 overflow-hidden'>
      <div className='flex items-center gap-3 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3.5 py-2.5'>
        <div className='flex shrink-0 items-center gap-1.5' aria-hidden>
          <span className='size-2.5 rounded-full bg-[var(--aurora-bad-text)]/75' />
          <span className='size-2.5 rounded-full bg-[var(--aurora-warn-text)]/75' />
          <span className='size-2.5 rounded-full bg-[var(--aurora-done)]/75' />
        </div>
        <div className='flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-2.5 py-1 text-[12px] text-[var(--aurora-text3)]'>
          <Globe className='size-3.5 shrink-0' aria-hidden />
          <span className='truncate font-mono'>{displayUrl || label || 'about:blank'}</span>
        </div>
        {label && displayUrl ? (
          <span className='hidden shrink-0 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em] sm:inline'>
            {label}
          </span>
        ) : null}
      </div>

      <div className='min-w-0 p-3'>
        {safeSrc ? (
          <SafeIframe src={safeSrc} title={label || 'Preview'} height={height} />
        ) : children ? (
          <div
            className='min-w-0 overflow-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4'
            style={{ minHeight: height }}
          >
            {children}
          </div>
        ) : (
          <div
            className='flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--aurora-line2)] border-dashed bg-[var(--aurora-inset)] px-4 text-center text-[13px] text-[var(--aurora-text3)]'
            style={{ height }}
          >
            <Monitor className='size-6 opacity-50' aria-hidden />
            <span>{emptyMessage}</span>
          </div>
        )}
      </div>
    </section>
  )
}
