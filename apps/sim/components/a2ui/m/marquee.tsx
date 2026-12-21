'use client'

import { useState } from 'react'
import {
  type AtomProps,
  bool,
  clamp,
  color,
  Eyebrow,
  list,
  MotionStyles,
  num,
  pick,
  rec,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function Marquee({ props, emit }: AtomProps<'marquee'>) {
  const rawItems = list(props.items).slice(0, 200)
  const title = pick(props, 'title', 'label')
  const speed = clamp(num(props.speed, 30), 4, 300)
  const gap = clamp(Math.round(num(props.gap, 48)), 8, 200)
  const direction = text(props.direction).toLowerCase() === 'right' ? 'reverse' : 'normal'
  const separator = text(props.separator)
  const pauseOnHover = bool(props.pause_on_hover, true)
  const rounded = bool(props.rounded, true)
  const colorIcons = bool(props.color_icons, false)
  const hasBg = Boolean(text(props.bg).trim())
  const bg = hasBg ? color(props.bg, 'var(--aurora-glass2)') : undefined
  const accent = color(props.accent, 'var(--aurora-text3)')

  const [paused, setPaused] = useState(false)

  if (!rawItems.length) return null

  const renderEntry = (item: unknown, index: number, isDup: boolean) => {
    const obj = typeof item === 'object' && item !== null && !Array.isArray(item) ? rec(item) : null
    const itemText = obj ? pick(obj, 'text', 'label', 'title', 'name') : text(item)
    const imgUrl = obj ? safeMediaUrl(obj.image_url ?? obj.logo ?? obj.src) : undefined
    const icon = obj ? text(obj.icon) : ''
    const href = obj ? safeUrl(obj.url ?? obj.href) : undefined

    const inner = (
      <span className='inline-flex items-center gap-2 whitespace-nowrap font-medium text-[13px] text-[var(--aurora-text)]'>
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={itemText}
            loading='lazy'
            className={`h-7 w-auto object-contain transition-opacity ${colorIcons ? '' : 'opacity-75 grayscale hover:opacity-100 hover:grayscale-0'}`}
          />
        ) : null}
        {icon ? <AtomIcon name={icon} size={16} className='text-[var(--aurora-text2)]' /> : null}
        {itemText ? <span>{itemText}</span> : null}
      </span>
    )

    const content =
      href && href !== '#' && !isDup ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? '_blank' : undefined}
          rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
          onClick={() => emit('press')}
          className='inline-flex items-center rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {inner}
        </a>
      ) : (
        inner
      )

    return (
      <span
        key={`${isDup ? 'd' : 'o'}-${index}`}
        className='inline-flex shrink-0 items-center'
        style={{ paddingInline: `${Math.round(gap / 2)}px` }}
      >
        {content}
        {separator ? (
          <span aria-hidden className='ml-4 select-none text-[12px]' style={{ color: accent }}>
            {separator}
          </span>
        ) : null}
      </span>
    )
  }

  return (
    <div data-a2ui-motion className='min-w-0'>
      <MotionStyles />
      {title ? <Eyebrow className='mb-2 px-1'>{title}</Eyebrow> : null}
      <div
        onMouseEnter={() => pauseOnHover && setPaused(true)}
        onMouseLeave={() => pauseOnHover && setPaused(false)}
        onFocus={() => pauseOnHover && setPaused(true)}
        onBlur={() => pauseOnHover && setPaused(false)}
        className={`relative overflow-hidden border border-[var(--aurora-line)] py-3 ${rounded ? 'rounded-2xl' : ''} ${hasBg ? '' : 'aurora-g'}`}
        style={bg ? { background: bg } : undefined}
      >
        <div
          className='flex w-max whitespace-nowrap'
          style={{
            animation: `a2ui-marquee ${speed}s linear infinite ${direction}`,
            animationPlayState: paused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          <div className='inline-flex items-center'>
            {rawItems.map((it, idx) => renderEntry(it, idx, false))}
          </div>
          <div aria-hidden='true' className='inline-flex items-center'>
            {rawItems.map((it, idx) => renderEntry(it, idx, true))}
          </div>
        </div>
      </div>
    </div>
  )
}
