'use client'

import {
  type AtomProps,
  AtomTitle,
  animation,
  clamp,
  color,
  length,
  MotionStyles,
  num,
  pick,
  Rich,
  rec,
  text,
  useInView,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

const SPEED_MS: Record<string, number> = {
  slow: 1200,
  normal: 700,
  fast: 350,
}

const DRIFT_MAP: Record<string, string> = {
  up: 'translateY(16px)',
  down: 'translateY(-16px)',
  left: 'translateX(16px)',
  right: 'translateX(-16px)',
  none: 'none',
}

const BLUR_KEYFRAMES = `
@keyframes a2ui-blur_fade_in-enter {
  from {
    opacity: 0;
    filter: blur(var(--a2ui-bfi-blur, 8px));
    transform: var(--a2ui-bfi-from, translateY(16px));
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: none;
  }
}
`

export default function BlurFadeIn({ props, children }: AtomProps<'blur_fade_in'>) {
  const raw = rec(props)
  const title = text(props.title)
  const body = pick(raw, 'body', 'text', 'content')
  const speedKey = text(props.speed, 'normal').toLowerCase()
  const durationMs = SPEED_MS[speedKey] ?? 700

  const rawDelay = text(props.delay, '0s').trim()
  const delaySec = rawDelay.endsWith('ms') ? num(rawDelay, 0) / 1000 : num(rawDelay, 0)
  const delayMs = Math.round(clamp(delaySec, 0, 5) * 1000)

  const direction = text(props.direction, 'up').toLowerCase()
  const fromTransform = DRIFT_MAP[direction] ?? DRIFT_MAP.up
  const blurRadius = length(props.blur, '8px') ?? '8px'
  const bg = props.background ? color(props.background, '') : ''
  const nestedBlocks = hasBlocks(props.children)

  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!title && !body && !nestedBlocks && !children) return null

  return (
    <div
      ref={ref}
      data-a2ui-motion
      className={
        bg ? 'min-w-0 rounded-2xl border border-[var(--aurora-line)] p-4 sm:p-5' : 'min-w-0'
      }
      style={
        {
          '--a2ui-bfi-blur': blurRadius,
          '--a2ui-bfi-from': fromTransform,
          background: bg ? `color-mix(in srgb, ${bg} 18%, var(--aurora-glass2))` : undefined,
          opacity: visible ? undefined : 0,
          animation: visible
            ? animation('a2ui-blur_fade_in-enter', durationMs, delayMs, 'both ease-out')
            : undefined,
        } as React.CSSProperties
      }
    >
      <MotionStyles />
      <style href='a2ui-blur_fade_in' precedence='default'>
        {BLUR_KEYFRAMES}
      </style>
      {title ? <AtomTitle className='mb-2'>{title}</AtomTitle> : null}
      {body ? <Rich value={body} className='text-[var(--aurora-text2)]' /> : null}
      {nestedBlocks ? (
        <div className='mt-3 flex flex-col gap-3'>
          <AtomBlocks blocks={props.children} />
        </div>
      ) : null}
      {children}
    </div>
  )
}
