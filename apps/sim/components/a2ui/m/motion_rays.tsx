'use client'

import type { CSSProperties } from 'react'
import { AtomCard, type AtomProps, clamp, color, num, text } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

export default function MotionRays({ props }: AtomProps<'motion_rays'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 3200, loop: true, autoplay: false })

  const p = clamp(clock ? clock.progress : local.progress, 0, 1)
  const s = clamp(clock ? clock.step : local.progress, 0, 1)

  const kind = text(props.kind, 'burst').toLowerCase() === 'speed' ? 'speed' : 'burst'
  const count = clamp(Math.round(num(props.count, 24)), 4, 64)
  const thickness = clamp(num(props.thickness, 0.5), 0.1, 0.9)
  const spin = clamp(Math.round(num(props.spin, 45)), -360, 360)
  const strength = clamp(num(props.strength, 0.35), 0.05, 1)
  const angle = clamp(Math.round(num(props.angle, 0)), -180, 180)
  const acc = color(props.accent, 'var(--aurora-accent)')

  const opacity = clamp(p * 3, 0, 1) * strength

  let visual: React.ReactNode

  if (kind === 'speed') {
    const maskImage = 'linear-gradient(90deg, transparent 0, #000 30%, #000 60%, transparent 100%)'
    if (angle !== 0) {
      const lt = ((50 / count) * thickness).toFixed(3)
      const ls = (50 / count).toFixed(3)
      const lines = `repeating-linear-gradient(0deg, ${acc} 0, ${acc} ${lt}%, transparent ${lt}%, transparent ${ls}%)`
      const innerStyle: CSSProperties = {
        position: 'absolute',
        left: '-50%',
        top: '-50%',
        width: '200%',
        height: '200%',
        transform: `rotate(${angle}deg)`,
        background: lines,
        WebkitMaskImage: maskImage,
        maskImage,
        WebkitMaskSize: '25% 100%',
        maskSize: '25% 100%',
        WebkitMaskRepeat: 'repeat-x',
        maskRepeat: 'repeat-x',
        WebkitMaskPosition: `${(-s * 16.667).toFixed(3)}% 0`,
        maskPosition: `${(-s * 16.667).toFixed(3)}% 0`,
      }
      visual = (
        <div
          data-a2ui-motion
          aria-hidden='true'
          className='relative aspect-video w-full overflow-hidden rounded-xl'
          style={{ opacity }}
        >
          <div style={innerStyle} />
        </div>
      )
    } else {
      const lt = ((100 / count) * thickness).toFixed(3)
      const ls = (100 / count).toFixed(3)
      const lines = `repeating-linear-gradient(0deg, ${acc} 0, ${acc} ${lt}%, transparent ${lt}%, transparent ${ls}%)`
      const style: CSSProperties = {
        background: lines,
        WebkitMaskImage: maskImage,
        maskImage,
        WebkitMaskSize: '50% 100%',
        maskSize: '50% 100%',
        WebkitMaskRepeat: 'repeat-x',
        maskRepeat: 'repeat-x',
        WebkitMaskPosition: `${(-s * 50).toFixed(3)}% 0`,
        maskPosition: `${(-s * 50).toFixed(3)}% 0`,
        opacity,
      }
      visual = (
        <div
          data-a2ui-motion
          aria-hidden='true'
          className='aspect-video w-full rounded-xl'
          style={style}
        />
      )
    }
  } else {
    const seg = (360 / count).toFixed(3)
    const ray = ((360 / count) * thickness).toFixed(3)
    const maskImage = 'radial-gradient(circle, #000 0%, transparent 70%)'
    const style: CSSProperties = {
      background: `repeating-conic-gradient(from ${(s * spin).toFixed(2)}deg, ${acc} 0deg, ${acc} ${ray}deg, transparent ${ray}deg, transparent ${seg}deg)`,
      WebkitMaskImage: maskImage,
      maskImage,
      opacity,
      transform: `scale(${(0.6 + 0.4 * p).toFixed(3)})`,
    }
    visual = (
      <div
        data-a2ui-motion
        aria-hidden='true'
        className='mx-auto aspect-square w-full max-w-[300px]'
        style={style}
      />
    )
  }

  if (clock?.controlled) {
    return visual
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='relative overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-4'>
        {visual}
      </div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Rays animation progress'
      />
    </AtomCard>
  )
}
