'use client'

import type { CSSProperties } from 'react'
import { AtomCard, type AtomProps, clamp, color, num, optNum, text } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

const SHAPES = new Set(['rect', 'circle', 'ring', 'line'])
const BASE_DRAWS = new Set(['grow-x', 'grow-y', 'scale', 'fade', 'none'])

export default function MotionShape({ props }: AtomProps<'motion_shape'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 1800, autoplay: false })

  const p = clamp(clock ? clock.progress : local.progress, 0, 1)
  const s = clamp(clock ? clock.step : local.progress, 0, 1)

  const rawShape = text(props.shape, 'rect').toLowerCase()
  const shape = SHAPES.has(rawShape) ? rawShape : 'rect'
  const fill = color(props.fill, 'var(--aurora-accent)')
  const fill2 = props.fill2 ? color(props.fill2, '') : ''
  const angle = clamp(Math.round(num(props.angle, 90)), 0, 360)
  const thickness = clamp(Math.round(num(props.thickness, 6)), 1, 200)
  const radius = clamp(Math.round(num(props.radius, 0)), 0, 500)
  const blur = clamp(Math.round(num(props.blur, 0)), 0, 200)
  const lag = clamp(num(props.lag, 0), 0, 0.9)

  const defaultDraw = shape === 'ring' ? 'sweep' : shape === 'circle' ? 'scale' : 'grow-x'
  const rawDraw = text(props.draw).toLowerCase()
  const draw =
    BASE_DRAWS.has(rawDraw) ||
    (rawDraw === 'sweep' && shape === 'ring') ||
    (rawDraw === 'pulse' && (shape === 'ring' || shape === 'circle'))
      ? rawDraw
      : defaultDraw

  const wOpt = optNum(props.w)
  const hOpt = optNum(props.h)

  const width =
    wOpt !== undefined
      ? `${clamp(Math.round(wOpt), 1, 320)}px`
      : clock?.controlled
        ? '100%'
        : shape === 'circle' || shape === 'ring'
          ? '120px'
          : '100%'
  const height =
    shape === 'line'
      ? `${thickness}px`
      : hOpt !== undefined
        ? `${clamp(Math.round(hOpt), 1, 320)}px`
        : clock?.controlled
          ? '100%'
          : shape === 'circle' || shape === 'ring'
            ? '120px'
            : '48px'

  let background = fill2 ? `linear-gradient(${angle}deg, ${fill}, ${fill2})` : fill
  const transformOrigin =
    draw === 'grow-y' ? '50% 100%' : draw === 'scale' || draw === 'pulse' ? '50% 50%' : '0 50%'

  const style: CSSProperties = {
    width,
    height,
    maxWidth: '100%',
    boxSizing: 'border-box',
    transformOrigin,
    filter: blur > 0 ? `blur(${blur}px)` : undefined,
  }

  if (shape === 'ring') {
    const mask = `radial-gradient(farthest-side, transparent calc(100% - ${thickness}px), #000 calc(100% - ${thickness}px + 1px))`
    if (draw === 'sweep') {
      background = `conic-gradient(from -90deg, ${fill2 || fill} ${(p * 360).toFixed(2)}deg, transparent 0)`
    }
    style.borderRadius = '50%'
    style.WebkitMask = mask
    style.mask = mask
  } else if (shape === 'circle') {
    style.borderRadius = '50%'
  } else {
    style.borderRadius = `${shape === 'line' ? thickness : radius}px`
  }

  style.background = background

  if (draw === 'grow-x') {
    style.transform = `scaleX(${p.toFixed(4)})`
  } else if (draw === 'grow-y') {
    style.transform = `scaleY(${p.toFixed(4)})`
  } else if (draw === 'scale') {
    style.transform = `scale(${p.toFixed(4)})`
  } else if (draw === 'fade') {
    style.opacity = p
  } else if (draw === 'pulse') {
    const u = clamp((s - lag) / Math.max(0.05, 1 - lag), 0, 1)
    style.transform = `scale(${(0.35 + u * 0.9).toFixed(4)})`
    style.opacity = clamp(u * 8, 0, 1) * (1 - u)
  }

  const shapeEl = <div data-a2ui-motion aria-hidden='true' style={style} />

  if (clock?.controlled) {
    return shapeEl
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex min-h-[140px] items-center justify-center overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-6'>
        {shapeEl}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Shape animation progress'
      />
    </AtomCard>
  )
}
