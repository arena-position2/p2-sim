'use client'

import { useState } from 'react'
import {
  type AtomProps,
  bool,
  clamp,
  color,
  Eyebrow,
  length,
  list,
  MotionStyles,
  optNum,
  pick,
  rec,
  safeMediaUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

const SPEED_SECONDS: Record<string, number> = {
  slow: 40,
  normal: 25,
  fast: 12,
}

export default function MarqueeStrip({ props }: AtomProps<'marquee_strip'>) {
  const rawItems = list(props.items ?? props.tags ?? props.words).slice(0, 200)
  const label = pick(props, 'label', 'title')
  const speedNum = optNum(props.speed)
  const speedWord = text(props.speed, 'normal').trim().toLowerCase()
  const duration =
    speedNum && speedNum > 0 ? clamp(speedNum, 4, 300) : (SPEED_SECONDS[speedWord] ?? 25)
  const direction = text(props.direction).trim().toLowerCase() === 'right' ? 'reverse' : 'normal'
  const pauseOnHover = bool(props.pause_on_hover, true)
  const gap = length(props.gap, '40px') ?? '40px'
  const separator = text(props.separator)
  const hasBg = Boolean(text(props.background ?? props.bg).trim())
  const bg = hasBg ? color(props.background ?? props.bg) : undefined
  const hasFg = Boolean(text(props.color).trim())
  const fg = hasFg ? color(props.color) : undefined

  const [paused, setPaused] = useState(false)

  if (!rawItems.length) return null

  const renderItem = (item: unknown, index: number, isDup: boolean) => {
    const obj = typeof item === 'object' && item !== null && !Array.isArray(item) ? rec(item) : null
    const itemText = obj ? pick(obj, 'text', 'label', 'title', 'name') : text(item)
    const imgUrl = obj ? safeMediaUrl(obj.image_url ?? obj.logo ?? obj.src) : undefined
    const icon = obj ? text(obj.icon) : ''

    return (
      <span
        key={`${isDup ? 'd' : 'o'}-${index}`}
        className='inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-medium text-[13px]'
      >
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={itemText}
            loading='lazy'
            className='h-6 w-auto object-contain opacity-80'
          />
        ) : null}
        {icon ? <AtomIcon name={icon} size={15} /> : null}
        {itemText ? <span>{itemText}</span> : null}
        {separator ? (
          <span aria-hidden className='ml-2 opacity-35'>
            {separator}
          </span>
        ) : null}
      </span>
    )
  }

  return (
    <div data-a2ui-motion className='min-w-0'>
      <MotionStyles />
      {label ? <Eyebrow className='mb-2 px-1'>{label}</Eyebrow> : null}
      <div
        onMouseEnter={() => pauseOnHover && setPaused(true)}
        onMouseLeave={() => pauseOnHover && setPaused(false)}
        className={`relative overflow-hidden rounded-2xl py-3 ${hasBg ? '' : 'border-[var(--aurora-line)] border-y bg-[var(--aurora-glass2)]'}`}
        style={{
          background: bg,
          color: fg ?? 'var(--aurora-text2)',
        }}
      >
        <div
          className='flex w-max whitespace-nowrap'
          style={{
            animation: `a2ui-marquee ${duration}s linear infinite ${direction}`,
            animationPlayState: paused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          <span className='inline-flex items-center' style={{ gap, paddingRight: gap }}>
            {rawItems.map((it, idx) => renderItem(it, idx, false))}
          </span>
          <span
            aria-hidden='true'
            className='inline-flex items-center'
            style={{ gap, paddingRight: gap }}
          >
            {rawItems.map((it, idx) => renderItem(it, idx, true))}
          </span>
        </div>
      </div>
    </div>
  )
}
