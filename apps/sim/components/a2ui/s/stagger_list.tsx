'use client'

import {
  type AtomProps,
  animation,
  clamp,
  isRec,
  list,
  MotionStyles,
  num,
  pick,
  Rich,
  text,
  useInView,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { AtomIcon } from '../shared/icon'

const DIRECTION_KEYFRAME: Record<string, string> = {
  up: 'a2ui-fade-up',
  down: 'a2ui-fade-down',
  left: 'a2ui-fade-right',
  right: 'a2ui-fade-left',
}

export default function StaggerList({ props, children }: AtomProps<'stagger_list'>) {
  const items = list(props.items).slice(0, 100)
  const direction = text(props.direction, 'up').trim().toLowerCase()
  const keyframe = DIRECTION_KEYFRAME[direction] ?? 'a2ui-fade-up'
  const staggerSec = clamp(num(props.stagger, 0.1), 0, 1.5)

  const [ref, visible] = useInView<HTMLDivElement>(true)

  if (!items.length && !children) return null

  return (
    <div ref={ref} data-a2ui-motion className='flex min-w-0 flex-col gap-2'>
      <MotionStyles />
      {items.map((item, index) => {
        const delayMs = Math.round(index * staggerSec * 1000)
        const animStyle = {
          opacity: visible ? undefined : 0,
          animation: visible
            ? animation(keyframe, 450, delayMs, 'both cubic-bezier(.2,.7,.2,1)')
            : undefined,
        }

        if (isRec(item) && hasBlocks([item])) {
          return (
            <div key={index} style={animStyle} className='min-w-0'>
              <AtomBlocks blocks={[item]} />
            </div>
          )
        }

        if (typeof item === 'string') {
          return (
            <div
              key={index}
              style={animStyle}
              className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-2.5 text-[14px] text-[var(--aurora-text)]'
            >
              <Rich value={item} />
            </div>
          )
        }

        const obj = isRec(item) ? item : { label: item }
        const icon = text(obj.icon)
        const primary = pick(obj, 'text', 'label', 'title', 'name')
        const sub = pick(obj, 'sub', 'description', 'subtitle', 'body')

        return (
          <div
            key={index}
            style={animStyle}
            className='flex min-w-0 items-start gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3'
          >
            {icon ? (
              <span className='mt-0.5 flex shrink-0 items-center text-[var(--aurora-accent)]'>
                <AtomIcon name={icon} size={18} />
              </span>
            ) : (
              <span
                aria-hidden='true'
                className='mt-2 size-1.5 shrink-0 rounded-full bg-[var(--aurora-accent)]'
              />
            )}
            <div className='min-w-0 flex-1'>
              {primary ? (
                <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>{primary}</div>
              ) : null}
              {sub ? (
                <Rich value={sub} className='mt-0.5 text-[13px] text-[var(--aurora-text2)]' />
              ) : null}
            </div>
          </div>
        )
      })}
      {children}
    </div>
  )
}
