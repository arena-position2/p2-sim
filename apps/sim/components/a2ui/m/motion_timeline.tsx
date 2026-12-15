'use client'

import type { CSSProperties } from 'react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  rec,
  text,
} from '../shared'
import { AtomBlocks } from '../shared/blocks'
import { MotionClockProvider, MotionControls, motionVars, useMotionProgress } from './_m2-motion'

const ASPECT_MAP: Record<string, string> = {
  '16:9': '16 / 9',
  '4:3': '4 / 3',
  '1:1': '1 / 1',
  '9:16': '9 / 16',
}

const ORIGIN_MAP: Record<string, string> = {
  c: '50% 50%',
  tl: '0 0',
  t: '50% 0',
  b: '50% 100%',
  l: '0 50%',
  r: '100% 50%',
}

interface Keyframe {
  t: number
  hold: boolean
  vals: Record<string, number>
}

const TRACK_PROPS = [
  'x',
  'y',
  'opacity',
  'scale',
  'rotate',
  'rx',
  'ry',
  'blur',
  'clip',
  'p',
  'step',
  'hue',
  'saturation',
  'brightness',
  'contrast',
  'invert',
] as const

function parseKeyTime(key: Record<string, unknown>, bpm: number): number | null {
  const tOpt = optNum(key.t)
  if (tOpt !== undefined) return Math.max(0, tOpt)
  const beatOpt = optNum(key.beat)
  if (beatOpt !== undefined && bpm > 0) return Math.max(0, (beatOpt * 60) / bpm)
  return null
}

function evalProp(keys: Keyframe[], prop: string, timeSec: number): number | undefined {
  const relevant = keys.filter((k) => k.vals[prop] !== undefined)
  if (!relevant.length) return undefined
  if (timeSec <= relevant[0].t) return relevant[0].vals[prop]
  const last = relevant[relevant.length - 1]
  if (timeSec >= last.t) return last.vals[prop]
  for (let i = 0; i < relevant.length - 1; i += 1) {
    const a = relevant[i]
    const b = relevant[i + 1]
    if (timeSec >= a.t && timeSec <= b.t) {
      if (b.hold || b.t <= a.t) return a.vals[prop]
      const u = clamp((timeSec - a.t) / (b.t - a.t), 0, 1)
      // Smoothstep easing approximation
      const e = u * u * (3 - 2 * u)
      return a.vals[prop] + (b.vals[prop] - a.vals[prop]) * e
    }
  }
  return last.vals[prop]
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = (sec % 60).toFixed(1).padStart(4, '0')
  return `${m}:${s}`
}

export default function MotionTimeline({ props, children }: AtomProps<'motion_timeline'>) {
  const title = (text(props.title) || 'Motion sequence').slice(0, 80)
  const aspect = ASPECT_MAP[text(props.aspect, '16:9')] ?? '16 / 9'
  const durationSec = clamp(num(props.duration, 12), 2, 120)
  const bpm = clamp(Math.round(num(props.bpm, 0)), 0, 240)
  const loop = bool(props.loop, true)
  const autoplay = bool(props.autoplay, false)
  const showControls = bool(props.controls, true)
  const showTranscript = bool(props.transcript, false)
  const posterSec = clamp(num(props.poster, durationSec * 0.6), 0, durationSec)
  const initialProgress = autoplay ? 0 : clamp(posterSec / durationSec, 0, 1)

  const themeWord = text(props.theme).toLowerCase()
  const theme = themeWord === 'light' || themeWord === 'dark' ? themeWord : 'site'
  const accent = color(props.accent, '#38bdf8')
  const bgOverride = props.background ? color(props.background, '') : ''
  const backdrop = text(props.backdrop, 'glow').toLowerCase()

  const { progress, playing, play, pause, seek, reset } = useMotionProgress({
    durationMs: durationSec * 1000,
    loop,
    autoplay,
    initialProgress,
  })

  const currentSec = progress * durationSec

  // Parse blocks
  const rawBlocks = list(props.blocks).slice(0, 24).filter(isRec)

  // Parse tracks by target id
  const trackMap = new Map<string, Keyframe[]>()
  for (const item of list(props.tracks).slice(0, 40)) {
    if (!isRec(item)) continue
    const target = text(item.target)
    if (!target) continue
    const keys: Keyframe[] = []
    for (const kItem of list(item.keys).slice(0, 48)) {
      if (!isRec(kItem)) continue
      const t = parseKeyTime(kItem, bpm)
      if (t === null) continue
      const vals: Record<string, number> = {}
      for (const propName of TRACK_PROPS) {
        const v = optNum(kItem[propName])
        if (v !== undefined) vals[propName] = v
      }
      keys.push({ t, hold: text(kItem.ease).toLowerCase() === 'hold', vals })
    }
    keys.sort((a, b) => a.t - b.t)
    if (keys.length) trackMap.set(target, keys)
  }

  // Parse camera keys
  const camKeys: Keyframe[] = []
  if (isRec(props.camera)) {
    for (const kItem of list(props.camera.keys).slice(0, 48)) {
      if (!isRec(kItem)) continue
      const t = parseKeyTime(kItem, bpm)
      if (t === null) continue
      const vals: Record<string, number> = {}
      for (const pName of ['x', 'y', 'zoom', 'rx', 'ry', 'rz'] as const) {
        const v = optNum(kItem[pName])
        if (v !== undefined) vals[pName] = v
      }
      camKeys.push({ t, hold: text(kItem.ease).toLowerCase() === 'hold', vals })
    }
    camKeys.sort((a, b) => a.t - b.t)
  }

  const camX = evalProp(camKeys, 'x', currentSec) ?? 50
  const camY = evalProp(camKeys, 'y', currentSec) ?? 50
  const camZoom = clamp(evalProp(camKeys, 'zoom', currentSec) ?? 1, 0.25, 6)
  const camRx = clamp(evalProp(camKeys, 'rx', currentSec) ?? 0, -80, 80)
  const camRy = clamp(evalProp(camKeys, 'ry', currentSec) ?? 0, -80, 80)
  const camRz = clamp(evalProp(camKeys, 'rz', currentSec) ?? 0, -180, 180)

  // Parse scenes for visibility windows
  const scenes = list(props.scenes)
    .slice(0, 12)
    .filter(isRec)
    .map((sc) => ({
      layer: text(sc.layer),
      t: parseKeyTime(sc, bpm) ?? 0,
    }))
    .filter((sc) => sc.layer)
    .sort((a, b) => a.t - b.t)
  const overlapSec = clamp(num(props.overlap, 0.6), 0, 3)

  const sceneOpacity = (id: string): number | undefined => {
    const idx = scenes.findIndex((s) => s.layer === id)
    if (idx === -1) return undefined
    const start = scenes[idx].t
    const nextStart = idx + 1 < scenes.length ? scenes[idx + 1].t : durationSec + 10
    if (currentSec < start) return 0
    if (currentSec < start + overlapSec && idx > 0) {
      return clamp((currentSec - start) / Math.max(0.05, overlapSec), 0, 1)
    }
    if (currentSec > nextStart + overlapSec) return 0
    if (currentSec > nextStart) {
      return 1 - clamp((currentSec - nextStart) / Math.max(0.05, overlapSec), 0, 1)
    }
    return 1
  }

  const stageBg =
    bgOverride ||
    (theme === 'site' ? 'var(--aurora-panel)' : theme === 'light' ? '#f8fafc' : '#0b1120')
  const backdropBg =
    backdrop === 'grid'
      ? `linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)`
      : backdrop === 'glow'
        ? `radial-gradient(60% 60% at 50% 35%, color-mix(in srgb, ${accent} 22%, transparent), transparent 70%)`
        : undefined

  const worldTransform = `scale(${camZoom.toFixed(3)}) translate(${(50 - camX).toFixed(2)}%, ${(50 - camY).toFixed(2)}%) rotateX(${camRx.toFixed(1)}deg) rotateY(${camRy.toFixed(1)}deg) rotateZ(${camRz.toFixed(1)}deg)`

  const renderPlacedBlock = (blk: Record<string, unknown>, idx: number) => {
    const id = text(blk.id)
    const place = isRec(blk.place) ? rec(blk.place) : null
    const keys = id ? (trackMap.get(id) ?? []) : []

    const x = evalProp(keys, 'x', currentSec) ?? (place ? optNum(place.x) : undefined)
    const y = evalProp(keys, 'y', currentSec) ?? (place ? optNum(place.y) : undefined)
    const opacityTrack = evalProp(keys, 'opacity', currentSec)
    const scOp = id ? sceneOpacity(id) : undefined
    const opacity =
      opacityTrack !== undefined ? clamp(opacityTrack, 0, 1) : scOp !== undefined ? scOp : 1
    const scale = clamp(evalProp(keys, 'scale', currentSec) ?? 1, 0, 6)
    const rotate = clamp(evalProp(keys, 'rotate', currentSec) ?? 0, -360, 360)
    const rx = clamp(evalProp(keys, 'rx', currentSec) ?? 0, -80, 80)
    const ry = clamp(evalProp(keys, 'ry', currentSec) ?? 0, -80, 80)
    const blur = clamp(evalProp(keys, 'blur', currentSec) ?? 0, 0, 40)
    const clip = evalProp(keys, 'clip', currentSec)
    const pVal = evalProp(keys, 'p', currentSec) ?? progress
    const stepVal = evalProp(keys, 'step', currentSec) ?? progress

    const filters: string[] = []
    if (blur > 0) filters.push(`blur(${blur.toFixed(1)}px)`)
    const hue = evalProp(keys, 'hue', currentSec)
    if (hue !== undefined && hue !== 0)
      filters.push(`hue-rotate(${clamp(hue, -360, 360).toFixed(1)}deg)`)
    const sat = evalProp(keys, 'saturation', currentSec)
    if (sat !== undefined && sat !== 1) filters.push(`saturate(${clamp(sat, 0, 4).toFixed(2)})`)
    const bri = evalProp(keys, 'brightness', currentSec)
    if (bri !== undefined && bri !== 1) filters.push(`brightness(${clamp(bri, 0, 4).toFixed(2)})`)
    const con = evalProp(keys, 'contrast', currentSec)
    if (con !== undefined && con !== 1) filters.push(`contrast(${clamp(con, 0, 4).toFixed(2)})`)
    const inv = evalProp(keys, 'invert', currentSec)
    if (inv !== undefined && inv > 0) filters.push(`invert(${clamp(inv, 0, 1).toFixed(2)})`)

    const transforms: string[] = []
    if (scale !== 1) transforms.push(`scale(${scale.toFixed(3)})`)
    if (rotate !== 0) transforms.push(`rotate(${rotate.toFixed(1)}deg)`)
    if (rx !== 0) transforms.push(`rotateX(${rx.toFixed(1)}deg)`)
    if (ry !== 0) transforms.push(`rotateY(${ry.toFixed(1)}deg)`)

    const style: CSSProperties = {
      ...motionVars(pVal, stepVal),
      position: place ? 'absolute' : 'relative',
      left: x !== undefined ? `${x}%` : undefined,
      top: y !== undefined ? `${y}%` : undefined,
      width:
        place && optNum(place.w) !== undefined
          ? `${clamp(num(place.w, 100), 1, 100)}%`
          : place
            ? '100%'
            : undefined,
      height:
        place && optNum(place.h) !== undefined ? `${clamp(num(place.h, 100), 1, 100)}%` : undefined,
      zIndex: place ? clamp(Math.round(num(place.z, idx)), 0, 99) : undefined,
      transformOrigin: place ? (ORIGIN_MAP[text(place.origin, 'c')] ?? '50% 50%') : '50% 50%',
      opacity,
      transform: transforms.length ? transforms.join(' ') : undefined,
      filter: filters.length ? filters.join(' ') : undefined,
      clipPath:
        clip !== undefined
          ? `inset(0 ${((1 - clamp(clip, 0, 1)) * 100).toFixed(1)}% 0 0)`
          : undefined,
    }

    return (
      <div key={id || idx} className='min-w-0' style={style}>
        <MotionClockProvider progress={clamp(pVal, 0, 1)} step={clamp(stepVal, 0, 1)}>
          <AtomBlocks blocks={[blk]} />
        </MotionClockProvider>
      </div>
    )
  }

  const worldBlocks = rawBlocks.filter((b) => text(b.layer, 'world').toLowerCase() !== 'hud')
  const hudBlocks = rawBlocks.filter((b) => text(b.layer, 'world').toLowerCase() === 'hud')
  const hasPlaced = rawBlocks.some((b) => isRec(b.place))

  const transcriptRows = showTranscript
    ? rawBlocks
        .map((b) => ({
          id: text(b.id) || text(b.type),
          content: text(b.text) || text(b.title) || text(b.label) || '',
        }))
        .filter((r) => r.content)
        .slice(0, 200)
    : []

  return (
    <AtomCard
      title={title !== 'Motion sequence' ? title : undefined}
      actions={
        <span className='font-mono text-[11px] text-[var(--aurora-text3)] tabular-nums'>
          {formatSec(currentSec)} / {formatSec(durationSec)}
        </span>
      }
      bodyClassName='flex flex-col gap-3'
    >
      <div
        data-a2ui-motion
        role='region'
        aria-label={title}
        className='relative w-full overflow-hidden rounded-xl border border-[var(--aurora-line)]'
        style={{
          aspectRatio: aspect,
          backgroundColor: stageBg,
          backgroundImage: backdropBg,
          backgroundSize: backdrop === 'grid' ? '32px 32px' : undefined,
          color:
            theme === 'site' ? 'var(--aurora-text)' : theme === 'light' ? '#0f172a' : '#f1f5f9',
          perspective: '1000px',
          ['--mt-acc' as string]: accent,
        }}
      >
        {!rawBlocks.length && !children ? (
          <div className='flex size-full items-center justify-center p-6'>
            <EmptyNote>No timeline blocks provided.</EmptyNote>
          </div>
        ) : (
          <>
            <div
              className={
                hasPlaced ? 'absolute inset-0' : 'flex size-full flex-col justify-center gap-4 p-5'
              }
              style={{ transform: worldTransform, transformOrigin: '50% 50%' }}
            >
              {worldBlocks.map(renderPlacedBlock)}
              {children ? (
                <MotionClockProvider progress={progress} step={progress}>
                  {children}
                </MotionClockProvider>
              ) : null}
            </div>
            {hudBlocks.length > 0 ? (
              <div className='pointer-events-none absolute inset-0 z-30'>
                {hudBlocks.map(renderPlacedBlock)}
              </div>
            ) : null}
          </>
        )}
      </div>

      {showControls ? (
        <MotionControls
          progress={progress}
          playing={playing}
          onPlay={play}
          onPause={pause}
          onSeek={seek}
          onReset={reset}
          label={`${title} scrubber`}
        />
      ) : null}

      {showTranscript && transcriptRows.length > 0 ? (
        <details className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[12px]'>
          <summary className='cursor-pointer font-semibold text-[var(--aurora-text2)]'>
            Transcript
          </summary>
          <div className='mt-2 divide-y divide-[var(--aurora-line)]'>
            {transcriptRows.map((row, idx) => (
              <div key={idx} className='flex gap-3 py-1.5'>
                <span className='w-24 shrink-0 truncate font-mono text-[11px] text-[var(--aurora-text3)]'>
                  {row.id}
                </span>
                <span className='min-w-0 text-[var(--aurora-text)]'>{row.content}</span>
              </div>
            ))}
          </div>
        </details>
      ) : null}
    </AtomCard>
  )
}
