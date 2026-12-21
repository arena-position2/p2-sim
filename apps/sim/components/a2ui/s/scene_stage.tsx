'use client'

import { useMemo } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  hash,
  isRec,
  list,
  MotionStyles,
  num,
  Pill,
  text,
} from '../shared'

const SKY_PALETTES: Record<string, [string, string]> = {
  dawn: ['#312e81', '#f59e0b'],
  day: ['#0284c7', '#bae6fd'],
  dusk: ['#1e1b4b', '#ec4899'],
  night: ['#020617', '#1e293b'],
}

const GROUND_COLORS: Record<string, string> = {
  grass: '#15803d',
  road: '#334155',
  sand: '#d97706',
  snow: '#e2e8f0',
  concrete: '#64748b',
  wood: '#92400e',
  water: '#0369a1',
  none: 'transparent',
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 4294967296
  }
}

export default function SceneStage({ props }: AtomProps<'scene_stage'>) {
  const preset = text(props.preset)
  const title = text(props.title, preset || 'Scene').slice(0, 80)
  const accent = color(props.accent, '#38bdf8')
  const backdrop = text(props.backdrop, preset ? 'sky-hills' : 'sky-flat')
  const ground = text(props.ground, 'grass')
  const theme = isRec(props.theme) ? props.theme : {}
  const time = text(theme.time, 'day').toLowerCase()
  const weather = text(theme.weather, 'clear').toLowerCase()
  const camera = isRec(props.camera) ? text(props.camera.mode, 'static') : 'static'
  const motionObj = isRec(props.motion) ? props.motion : {}
  const duration = clamp(num(motionObj.duration, 20), 6, 40)
  const seed = Math.floor(num(props.seed, hash(preset || title || 'scene')))

  const sceneryItems = useMemo(
    () => [...list(props.scenery), ...list(props.scenery_add)].filter(isRec).slice(0, 80),
    [props.scenery, props.scenery_add]
  )
  const actorItems = useMemo(
    () => [...list(props.actors), ...list(props.actors_add)].filter(isRec).slice(0, 30),
    [props.actors, props.actors_add]
  )

  const stageObj = isRec(props.stage) ? props.stage : {}
  const stageW = clamp(num(stageObj.width, 1200), 600, 4000)

  const isInterior = backdrop.startsWith('interior-')
  const isSpace = backdrop === 'space'
  const [skyTop, skyBot] = isSpace
    ? ['#020617', '#0f172a']
    : isInterior
      ? time === 'night'
        ? ['#0f172a', '#1e293b']
        : ['#1e293b', '#334155']
      : (SKY_PALETTES[time] ?? SKY_PALETTES.day)

  const groundFill = GROUND_COLORS[ground] ?? GROUND_COLORS.grass

  const { stars, clouds } = useMemo(() => {
    const rng = seededRandom(seed)
    const starList = Array.from(
      { length: isSpace ? 45 : time === 'night' || time === 'dusk' ? 24 : 0 },
      () => ({
        x: rng() * 640,
        y: rng() * 170,
        r: 0.8 + rng() * 1.4,
        o: 0.4 + rng() * 0.6,
      })
    )
    const cloudCount =
      isInterior || isSpace ? 0 : weather === 'overcast' ? 6 : weather === 'cloudy' ? 4 : 2
    const cloudList = Array.from({ length: cloudCount }, (_, i) => ({
      x: 50 + ((i * 150 + rng() * 80) % 560),
      y: 35 + rng() * 65,
      scale: 0.7 + rng() * 0.6,
    }))
    return { stars: starList, clouds: cloudList }
  }, [seed, isSpace, isInterior, time, weather])

  const toViewX = (x: unknown, fallbackIdx: number) => {
    const raw = num(x, Number.NaN)
    if (Number.isFinite(raw)) return clamp((raw / stageW) * 640, 20, 620)
    return 80 + ((fallbackIdx * 95) % 480)
  }

  return (
    <AtomCard
      as='figure'
      title={title}
      actions={
        <div className='flex flex-wrap gap-1.5'>
          {preset ? <Pill tone='accent'>{preset}</Pill> : null}
          <Pill tone='neutral'>{time}</Pill>
        </div>
      }
      bodyClassName='flex flex-col gap-2'
    >
      <MotionStyles />
      <style href='a2ui-scene-stage' precedence='default'>{`
        @keyframes a2ui-scene_stage-pan { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-4%); } }
        @keyframes a2ui-scene_stage-push { 0%,100% { transform: scale(1); } 50% { transform: scale(1.06); } }
        @keyframes a2ui-scene_stage-move { 0% { transform: translateX(0); } 50% { transform: translateX(48px); } 100% { transform: translateX(0); } }
      `}</style>
      <div
        data-a2ui-motion
        className='relative overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#0f172a]'
      >
        <svg
          role='img'
          aria-label={title}
          viewBox='0 0 640 280'
          className='block h-auto w-full'
          style={{
            animation:
              camera === 'pan'
                ? `a2ui-scene_stage-pan ${duration}s ease-in-out infinite`
                : camera === 'push-in'
                  ? `a2ui-scene_stage-push ${duration}s ease-in-out infinite`
                  : undefined,
          }}
        >
          <defs>
            <linearGradient id={`scene-sky-${seed}`} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor={skyTop} />
              <stop offset='100%' stopColor={skyBot} />
            </linearGradient>
          </defs>

          <rect x='0' y='0' width='640' height='280' fill={`url(#scene-sky-${seed})`} />

          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill='#fff' opacity={s.o} />
          ))}

          {!isInterior && !isSpace && (time === 'day' || time === 'dawn' || time === 'dusk') ? (
            <circle
              cx={time === 'dawn' ? 110 : time === 'dusk' ? 530 : 490}
              cy={time === 'day' ? 54 : 110}
              r={22}
              fill={time === 'day' ? '#fde047' : '#fb923c'}
              opacity={0.9}
            />
          ) : null}

          {clouds.map((c, i) => (
            <g
              key={i}
              transform={`translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)}) scale(${c.scale.toFixed(2)})`}
              opacity={weather === 'overcast' ? 0.5 : 0.78}
            >
              <ellipse cx='0' cy='0' rx='28' ry='12' fill='#f8fafc' />
              <ellipse cx='-16' cy='4' rx='18' ry='9' fill='#f8fafc' />
              <ellipse cx='18' cy='4' rx='20' ry='10' fill='#f8fafc' />
            </g>
          ))}

          {backdrop === 'sky-mountains' || backdrop === 'sky-arctic' ? (
            <path
              d='M0,210 L110,120 L220,210 L350,105 L490,210 L580,140 L640,210 Z'
              fill={backdrop === 'sky-arctic' ? '#cbd5e1' : '#334155'}
              opacity='0.7'
            />
          ) : backdrop === 'sky-hills' ? (
            <path
              d='M0,215 Q160,155 320,195 T640,185 L640,220 L0,220 Z'
              fill='#1e293b'
              opacity='0.4'
            />
          ) : backdrop === 'sky-city' ? (
            <g fill='#1e293b' opacity='0.65'>
              <rect x='40' y='130' width='38' height='80' />
              <rect x='92' y='100' width='46' height='110' />
              <rect x='160' y='145' width='34' height='65' />
              <rect x='440' y='115' width='44' height='95' />
              <rect x='500' y='140' width='52' height='70' />
            </g>
          ) : null}

          {ground !== 'none' ? (
            <rect x='0' y='210' width='640' height='70' fill={groundFill} />
          ) : null}

          {sceneryItems.map((item, idx) => {
            const x = toViewX(item.x, idx)
            const y = clamp(210 + num(item.y, 0) * 0.25, 40, 260)
            const label = text(item.label ?? item.prop)
            return (
              <g key={`sc-${idx}`} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
                {item.label ? (
                  <text
                    x='0'
                    y='0'
                    textAnchor='middle'
                    fill={color(item.colour, '#f8fafc')}
                    fontSize={clamp(num(item.size, 14), 10, 24)}
                    fontWeight={item.bold ? '700' : '500'}
                  >
                    {text(item.label).slice(0, 40)}
                  </text>
                ) : (
                  <>
                    <rect
                      x='-18'
                      y='-32'
                      width='36'
                      height='32'
                      rx='6'
                      fill={accent}
                      fillOpacity='0.85'
                      stroke='#0f172a'
                      strokeWidth='1.5'
                    />
                    {label ? (
                      <text x='0' y='14' textAnchor='middle' fill='#e2e8f0' fontSize='9'>
                        {label.slice(0, 14)}
                      </text>
                    ) : null}
                  </>
                )}
              </g>
            )
          })}

          {actorItems.map((actor, idx) => {
            const x = toViewX(actor.x0 ?? actor.x, idx)
            const y = clamp(220 + num(actor.y, 0) * 0.2, 55, 265)
            const period = clamp(num(actor.period, 10), 3, 40)
            const label = text(actor.label ?? actor.prop, `Actor ${idx + 1}`)
            return (
              <g
                key={`ac-${idx}`}
                style={{ animation: `a2ui-scene_stage-move ${period}s ease-in-out infinite` }}
              >
                <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
                  <circle cx='0' cy='-12' r='10' fill={accent} stroke='#fff' strokeWidth='1.5' />
                  <text
                    x='0'
                    y='10'
                    textAnchor='middle'
                    fill='#f8fafc'
                    fontSize='9'
                    fontWeight='600'
                  >
                    {label.slice(0, 14)}
                  </text>
                </g>
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className='flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--aurora-text3)]'>
        <span>
          Backdrop: {backdrop} · Ground: {ground}
          {camera !== 'static' ? ` · Camera: ${camera}` : ''}
        </span>
        {sceneryItems.length || actorItems.length ? (
          <span>
            {sceneryItems.length} scenery · {actorItems.length} actors
          </span>
        ) : null}
      </figcaption>
    </AtomCard>
  )
}
