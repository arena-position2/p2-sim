'use client'

import { type PointerEvent, useRef, useState } from 'react'
import { type AtomProps, color, EmptyNote, Rich, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function SpotlightCard({ props, children }: AtomProps<'spotlight_card'>) {
  const accent = color(props.accent, 'var(--aurora-accent)')
  const content = text(props.content)
  const nestedBlocks = hasBlocks(props.blocks)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  })

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = cardRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    setSpot({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    })
  }

  const hasContent = nestedBlocks || Boolean(content) || Boolean(children)

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setSpot((prev) => ({ ...prev, active: true }))}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className='aurora-g !rounded-2xl relative min-w-0 overflow-hidden p-5 transition-colors duration-300'
      style={{
        borderColor: spot.active
          ? `color-mix(in srgb, ${accent} 45%, var(--aurora-line))`
          : undefined,
      }}
    >
      <div
        aria-hidden='true'
        className='-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute rounded-full transition-opacity duration-300'
        style={{
          width: 320,
          height: 320,
          left: spot.active ? `${spot.x}px` : '50%',
          top: spot.active ? `${spot.y}px` : '50%',
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(circle, color-mix(in srgb, ${accent} 22%, transparent) 0%, transparent 70%)`,
        }}
      />
      <div className='relative z-10 flex min-w-0 flex-col gap-3'>
        {nestedBlocks ? <AtomBlocks blocks={props.blocks} /> : null}
        {!nestedBlocks && content ? (
          <Rich value={content} className='text-[var(--aurora-text)]' />
        ) : null}
        {children}
        {!hasContent ? (
          <EmptyNote>Move cursor over this card to illuminate the spotlight.</EmptyNote>
        ) : null}
      </div>
    </div>
  )
}
