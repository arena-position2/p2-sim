'use client'

import { Children } from 'react'
import {
  type AtomProps,
  animation,
  clamp,
  list,
  MotionStyles,
  num,
  rec,
  text,
  useInView,
} from '../shared'
import { AtomBlocks } from '../shared/blocks'

const DURATION_TOKENS: Record<string, number> = {
  instant: 120,
  quick: 260,
  base: 560,
  slow: 900,
  cinematic: 1400,
}

const EFFECT_KEYFRAME: Record<string, string> = {
  fade: 'a2ui-fade-in',
  rise: 'a2ui-fade-up',
  drop: 'a2ui-fade-down',
  'slide-left': 'a2ui-fade-left',
  'slide-right': 'a2ui-fade-right',
  scale: 'a2ui-scale-in',
  blur: 'a2ui-blur-in',
  wipe: 'a2ui-motion_group-wipe',
  pop: 'a2ui-motion_group-pop',
}

const EXTRA_KEYFRAMES = `
@keyframes a2ui-motion_group-wipe {
  from { clip-path: inset(0 100% 0 0); opacity: 0.2; }
  to { clip-path: inset(0 0 0 0); opacity: 1; }
}
@keyframes a2ui-motion_group-pop {
  0% { opacity: 0; transform: scale(0.84); }
  70% { opacity: 1; transform: scale(1.03); }
  100% { opacity: 1; transform: scale(1); }
}
`

export default function MotionGroup({ props, children }: AtomProps<'motion_group'>) {
  const blocks = list(props.blocks).slice(0, 40)
  const effectKey = text(props.effect, 'rise').toLowerCase()
  const keyframe = EFFECT_KEYFRAME[effectKey] ?? EFFECT_KEYFRAME.rise

  const rawDur = rec(props).duration
  const durationMs =
    typeof rawDur === 'string' && Object.hasOwn(DURATION_TOKENS, rawDur.toLowerCase())
      ? DURATION_TOKENS[rawDur.toLowerCase()]
      : clamp(Math.round(num(rawDur, 560)), 80, 8000)

  const delayMs = clamp(Math.round(num(props.delay, 0)), 0, 20000)
  const staggerMs = clamp(Math.round(num(props.stagger, 80)), 0, 1000)
  const triggerOn = text(props.on, 'load').toLowerCase()

  const [ref, inView] = useInView<HTMLDivElement>(true)
  const visible = triggerOn === 'view' ? inView : true

  const childNodes = Children.toArray(children)
  if (!blocks.length && !childNodes.length) return null

  return (
    <div ref={ref} data-a2ui-motion className='flex min-w-0 flex-col gap-3'>
      <MotionStyles />
      <style href='a2ui-motion_group' precedence='default'>
        {EXTRA_KEYFRAMES}
      </style>
      {blocks.map((block, index) => (
        <div
          key={`b-${index}`}
          className='min-w-0'
          style={{
            opacity: visible ? undefined : 0,
            animation: visible
              ? animation(keyframe, durationMs, delayMs + index * staggerMs)
              : undefined,
          }}
        >
          <AtomBlocks blocks={[block]} />
        </div>
      ))}
      {childNodes.map((child, index) => (
        <div
          key={`c-${index}`}
          className='min-w-0'
          style={{
            opacity: visible ? undefined : 0,
            animation: visible
              ? animation(keyframe, durationMs, delayMs + (blocks.length + index) * staggerMs)
              : undefined,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  )
}
