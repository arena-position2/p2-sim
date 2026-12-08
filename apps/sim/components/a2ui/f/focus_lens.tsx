'use client'

import { Focus } from 'lucide-react'
import { type AtomProps, EmptyNote, pick, Rich, text } from '../shared'

const AMBIENT_COPY =
  'Context flows around the primary insight while peripheral details soften into the background, drawing attention cleanly to the focal message in the center of the lens.'

export default function FocusLens({ props }: AtomProps<'focus_lens'>) {
  const title = text(props.title)
  const body = pick(props, 'text', 'content', 'body', 'description')

  if (!title && !body) {
    return <EmptyNote>No focal content provided.</EmptyNote>
  }

  return (
    <section
      aria-label={title || 'Focus lens'}
      className='relative min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-4 py-7 sm:px-8 sm:py-9'
    >
      {/* Blurred peripheral backdrop */}
      <div
        aria-hidden='true'
        className='pointer-events-none select-none text-[13px] text-[var(--aurora-text3)] leading-7 opacity-45 blur-[4px]'
      >
        <p>{AMBIENT_COPY}</p>
        <p className='mt-2'>{AMBIENT_COPY}</p>
      </div>

      {/* Soft spotlight glow */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0'
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(var(--aurora-glow), 0.14) 0%, transparent 70%)',
        }}
      />

      {/* Crisp focused lens panel */}
      <div className='relative z-10 mx-auto max-w-[36rem] rounded-2xl border border-[var(--aurora-line2)] bg-[var(--aurora-card)]/95 px-5 py-5 text-center shadow-[var(--aurora-shadow)] backdrop-blur-md sm:px-7 sm:py-6'>
        <div className='mx-auto mb-2.5 inline-flex size-8 items-center justify-center rounded-full border border-[var(--aurora-accent)]/30 bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
          <Focus aria-hidden='true' className='size-4' />
        </div>
        {title ? (
          <h3 className='mb-1.5 font-bold text-[16px] text-[var(--aurora-text)] leading-snug tracking-[-0.01em]'>
            {title}
          </h3>
        ) : null}
        {body ? (
          <Rich value={body} className='text-[14px] text-[var(--aurora-text2)] leading-relaxed' />
        ) : null}
      </div>
    </section>
  )
}
