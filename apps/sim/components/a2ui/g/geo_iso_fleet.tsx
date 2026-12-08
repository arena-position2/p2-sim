'use client'

import { useEffect, useRef, useState } from 'react'
import { type AtomProps, text, useInView } from '../shared'
import {
  AIRCRAFT_LIVERIES,
  createHeliState,
  createRocketState,
  createTakeoffState,
  HELI_LIVERIES,
  ROCKET_LIVERIES,
  renderHeliFrame,
  renderRocketFrame,
  renderTakeoffFrame,
} from './_fg3-iso'

type FleetTab = 'ac' | 'rk' | 'hh'

const TAB_TITLES: Record<FleetTab, string> = {
  ac: 'A321neo DEPARTURE',
  rk: 'ARIANE 6 HEAVY LIFT',
  hh: 'H160 HOVER PROFILE',
}

export default function GeoIsoFleet({ props, emit }: AtomProps<'geo_iso_fleet'>) {
  const initTabRaw = text(props.tab, 'ac').toLowerCase()
  const initTab: FleetTab = initTabRaw === 'rk' || initTabRaw === 'hh' ? initTabRaw : 'ac'
  const initAC = text(props.airline, 'AIB').toUpperCase()
  const initRK = text(props.rocket, 'ESA').toUpperCase()
  const initHH = text(props.livery, 'AIB').toUpperCase()

  const [tab, setTab] = useState<FleetTab>(initTab)
  const [acCode, setAcCode] = useState(AIRCRAFT_LIVERIES[initAC] ? initAC : 'AIB')
  const [rkCode, setRkCode] = useState(ROCKET_LIVERIES[initRK] ? initRK : 'ESA')
  const [hhCode, setHhCode] = useState(HELI_LIVERIES[initHH] ? initHH : 'AIB')
  const [telemetry, setTelemetry] = useState('SYSTEMS READY')

  const [containerRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const refs = useRef({ tab, acCode, rkCode, hhCode })
  refs.current = { tab, acCode, rkCode, hhCode }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const acState = createTakeoffState(reducedMotion)
    const rkState = createRocketState(reducedMotion)
    const hhState = createHeliState(reducedMotion)

    let rafId = 0
    let frame = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(300, Math.round(rect.width || 680))
      const h = Math.max(280, Math.round(rect.height || 440))
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (advance: boolean) => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(300, rect.width || 680)
      const h = Math.max(280, rect.height || 440)
      ctx.clearRect(0, 0, w, h)

      const cur = refs.current
      let tel = ''
      if (cur.tab === 'ac') {
        tel = renderTakeoffFrame(
          ctx,
          w,
          h,
          acState,
          AIRCRAFT_LIVERIES[cur.acCode] ?? AIRCRAFT_LIVERIES.AIB,
          advance
        )
      } else if (cur.tab === 'rk') {
        tel = renderRocketFrame(
          ctx,
          w,
          h,
          rkState,
          ROCKET_LIVERIES[cur.rkCode] ?? ROCKET_LIVERIES.ESA,
          advance
        )
      } else {
        tel = renderHeliFrame(
          ctx,
          w,
          h,
          hhState,
          HELI_LIVERIES[cur.hhCode] ?? HELI_LIVERIES.AIB,
          advance
        )
      }
      if (frame % 6 === 0 || !advance) setTelemetry(tel)
      frame += 1
    }

    const tick = () => {
      if (document.visibilityState !== 'hidden' && inView) {
        draw(true)
      }
      rafId = requestAnimationFrame(tick)
    }

    draw(false)
    if (!reducedMotion) rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [inView, tab])

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className='relative h-[440px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#05070f] font-mono shadow-[var(--aurora-shadow)] sm:h-[480px]'
    >
      <canvas
        ref={canvasRef}
        aria-label={`Isometric fleet showcase: ${TAB_TITLES[tab]}`}
        className='block size-full'
      />

      <div className='pointer-events-none absolute top-3 left-3 max-w-[60%] rounded-lg border border-cyan-400/25 bg-[#020814]/90 px-3 py-2 backdrop-blur'>
        <div className='font-semibold text-[10px] text-cyan-400 tracking-[0.16em]'>
          AIRBUS FLEET DECK
        </div>
        <div className='mt-0.5 truncate font-bold text-[13px] text-white'>{TAB_TITLES[tab]}</div>
        <div className='mt-1 text-[10px] text-slate-400'>{telemetry}</div>
      </div>

      <div
        role='tablist'
        aria-label='Fleet scenes'
        className='-translate-x-1/2 absolute bottom-3 left-1/2 z-10 flex gap-1.5 rounded-lg border border-white/10 bg-[#020814]/90 p-1 backdrop-blur'
      >
        {(
          [
            ['ac', 'A321neo'],
            ['rk', 'Ariane 6'],
            ['hh', 'H160'],
          ] as Array<[FleetTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type='button'
            role='tab'
            aria-selected={tab === key}
            onClick={() => {
              setTab(key)
              emit('change')
            }}
            className={`cursor-pointer rounded-md px-3 py-1.5 font-bold text-[11px] uppercase tracking-[0.08em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              tab === key
                ? 'border border-cyan-400/40 bg-cyan-950/80 text-cyan-300'
                : 'border border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className='absolute top-3 right-3 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-[#020814]/90 px-2.5 py-1.5 backdrop-blur'>
        <span className='text-[10px] text-white/50 tracking-[0.1em]'>LIVERY</span>
        {tab === 'ac' ? (
          <select
            aria-label='A321neo livery'
            value={acCode}
            onChange={(e) => {
              setAcCode(e.target.value)
              emit('change')
            }}
            className='cursor-pointer rounded border border-cyan-400/30 bg-[#0d1220] px-2 py-1 font-bold text-[11px] text-cyan-300 outline-none'
          >
            {Object.entries(AIRCRAFT_LIVERIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        ) : tab === 'rk' ? (
          <select
            aria-label='Ariane 6 livery'
            value={rkCode}
            onChange={(e) => {
              setRkCode(e.target.value)
              emit('change')
            }}
            className='cursor-pointer rounded border border-cyan-400/30 bg-[#0d1220] px-2 py-1 font-bold text-[11px] text-cyan-300 outline-none'
          >
            {Object.entries(ROCKET_LIVERIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        ) : (
          <select
            aria-label='H160 livery'
            value={hhCode}
            onChange={(e) => {
              setHhCode(e.target.value)
              emit('change')
            }}
            className='cursor-pointer rounded border border-cyan-400/30 bg-[#0d1220] px-2 py-1 font-bold text-[11px] text-cyan-300 outline-none'
          >
            {Object.entries(HELI_LIVERIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
