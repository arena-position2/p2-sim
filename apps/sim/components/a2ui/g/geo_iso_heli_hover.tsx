'use client'

import { useEffect, useRef, useState } from 'react'
import { type AtomProps, text, useInView } from '../shared'
import { createHeliState, HELI_LIVERIES, renderHeliFrame } from './_fg3-iso'

export default function GeoIsoHeliHover({ props, emit }: AtomProps<'geo_iso_heli_hover'>) {
  const title = text(props.title, 'LFBO HELIPAD 2 — AIRBUS H160 HOVER PROFILE')
  const initialLivery = text(props.livery, 'AIB').toUpperCase()

  const [liveryKey, setLiveryKey] = useState(HELI_LIVERIES[initialLivery] ? initialLivery : 'AIB')
  const [telemetry, setTelemetry] = useState('ROTORS COLD & DARK')
  const [containerRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const liveryRef = useRef(HELI_LIVERIES[liveryKey] ?? HELI_LIVERIES.AIB)
  liveryRef.current = HELI_LIVERIES[liveryKey] ?? HELI_LIVERIES.AIB

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const state = createHeliState(reducedMotion)
    let rafId = 0
    let frame = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(300, Math.round(rect.width || 640))
      const h = Math.max(260, Math.round(rect.height || 400))
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const draw = (advance: boolean) => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(300, rect.width || 640)
      const h = Math.max(260, rect.height || 400)
      ctx.clearRect(0, 0, w, h)
      const tel = renderHeliFrame(ctx, w, h, state, liveryRef.current, advance)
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
  }, [inView])

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      className='relative h-[400px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#05070f] font-mono shadow-[var(--aurora-shadow)] sm:h-[440px]'
    >
      <canvas
        ref={canvasRef}
        aria-label={`${title} isometric helicopter hover animation`}
        className='block size-full'
      />

      <div className='pointer-events-none absolute top-3 left-3 max-w-[70%] rounded-lg border border-cyan-400/25 bg-[#020814]/90 px-3.5 py-2.5 backdrop-blur'>
        <div className='font-semibold text-[10px] text-cyan-400 tracking-[0.16em]'>
          ROTARY FLIGHT DECK │ SYSTEMS ACTIVE
        </div>
        <div className='mt-0.5 truncate font-bold text-[13px] text-white'>{title}</div>
        <div className='mt-1 text-[10px] text-slate-400'>{telemetry}</div>
      </div>

      <div className='absolute top-3 right-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#020814]/90 px-2.5 py-1.5 backdrop-blur'>
        <label htmlFor='heli-livery' className='text-[10px] text-white/50 tracking-[0.1em]'>
          LIVERY
        </label>
        <select
          id='heli-livery'
          value={liveryKey}
          onChange={(e) => {
            setLiveryKey(e.target.value)
            emit('change')
          }}
          className='cursor-pointer rounded border border-cyan-400/30 bg-[#0d1220] px-2 py-1 font-bold text-[11px] text-cyan-300 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400'
        >
          {Object.entries(HELI_LIVERIES).map(([code, item]) => (
            <option key={code} value={code}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
