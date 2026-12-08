'use client'

import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import { type AtomProps, bool, color, length, pick, Rich } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function FlipCard({ props, emit }: AtomProps<'flip_card'>) {
  const frontText = pick(props, 'front_content', 'front', 'title')
  const backText = pick(props, 'back_content', 'back', 'description')
  const triggerOnHover = bool(props.trigger_on_hover, false)
  const accent = color(props.accent)
  const frontBg = props.front_bg ? color(props.front_bg, 'var(--aurora-card)') : undefined
  const backBg = props.back_bg ? color(props.back_bg, accent) : accent
  const minHeight = length(props.height, '210px')

  const [flipped, setFlipped] = useState(false)

  const toggle = () => {
    setFlipped((f) => !f)
    emit('change')
  }

  return (
    <div
      role='button'
      tabIndex={0}
      aria-label='Flip card — press to reveal back'
      aria-pressed={flipped}
      onClick={toggle}
      onMouseEnter={triggerOnHover ? () => setFlipped(true) : undefined}
      onMouseLeave={triggerOnHover ? () => setFlipped(false) : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle()
        }
      }}
      className='w-full cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      style={{ perspective: '1000px', minHeight }}
    >
      <div
        className='relative w-full transition-transform duration-500 ease-out'
        style={{
          minHeight,
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        <div
          className='aurora-g !rounded-2xl absolute inset-0 flex flex-col justify-between overflow-auto p-5'
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: frontBg,
            borderColor: `color-mix(in srgb, ${accent} 30%, var(--aurora-line))`,
          }}
        >
          <div className='min-w-0'>
            <div
              className='mb-2 font-semibold text-[11px] uppercase tracking-[0.1em]'
              style={{ color: accent }}
            >
              Front
            </div>
            {hasBlocks(props.front_blocks) ? (
              <AtomBlocks blocks={props.front_blocks} />
            ) : (
              <Rich value={frontText} className='text-[14px] text-[var(--aurora-text)]' />
            )}
          </div>
          <div className='mt-3 flex items-center justify-end gap-1 text-[11px] text-[var(--aurora-text3)]'>
            <RotateCw className='size-3' />
            <span>{triggerOnHover ? 'Hover or tap to flip' : 'Tap to flip'}</span>
          </div>
        </div>

        <div
          className='absolute inset-0 flex flex-col justify-between overflow-auto rounded-2xl p-5 text-white shadow-sm'
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: backBg,
          }}
        >
          <div className='min-w-0'>
            <div className='mb-2 font-semibold text-[11px] text-white/75 uppercase tracking-[0.1em]'>
              Back
            </div>
            {hasBlocks(props.back_blocks) ? (
              <AtomBlocks blocks={props.back_blocks} />
            ) : (
              <Rich value={backText} className='text-[14px] text-white' />
            )}
          </div>
          <div className='mt-3 flex items-center justify-end gap-1 text-[11px] text-white/75'>
            <RotateCw className='size-3' />
            <span>Tap to flip back</span>
          </div>
        </div>
      </div>
    </div>
  )
}
