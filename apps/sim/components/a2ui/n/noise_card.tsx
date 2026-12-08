'use client'

import { useId } from 'react'
import { type AtomProps, color, pick, Rich } from '../shared'

export default function NoiseCard({ props }: AtomProps<'noise_card'>) {
  const title = pick(props, 'title', 'label', 'heading')
  const body = pick(props, 'text', 'content', 'body', 'description')
  const bg = color(props.bg, '#1e1b4b')
  const fg = color(props.color, '#ffffff')
  const filterId = `a2ui-noise-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  if (!title && !body) return null

  return (
    <section
      className='relative overflow-hidden rounded-2xl border border-white/10 p-6 sm:p-7'
      style={{ background: bg, color: fg }}
    >
      <svg aria-hidden width='0' height='0' className='pointer-events-none absolute'>
        <defs>
          <filter id={filterId} x='0%' y='0%' width='100%' height='100%'>
            <feTurbulence
              type='fractalNoise'
              baseFrequency='0.7'
              numOctaves={4}
              stitchTiles='stitch'
              result='noise'
            />
            <feColorMatrix in='noise' type='saturate' values='0' result='grey' />
            <feBlend in='SourceGraphic' in2='grey' mode='overlay' result='blend' />
            <feComposite in='blend' in2='SourceGraphic' operator='in' />
          </filter>
        </defs>
      </svg>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 bg-[#aaaaaa] opacity-[0.06]'
        style={{ filter: `url(#${filterId})` }}
      />
      <div className='relative z-10 min-w-0'>
        {title ? (
          <h3
            className='mb-2 font-bold text-[17px] leading-snug tracking-[-0.01em]'
            style={{ color: fg }}
          >
            {title}
          </h3>
        ) : null}
        {body ? (
          <div className='opacity-85'>
            <Rich value={body} className='text-[14px] leading-relaxed [&_p]:text-inherit' />
          </div>
        ) : null}
      </div>
    </section>
  )
}
