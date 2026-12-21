'use client'

import { useEffect, useRef, useState } from 'react'
import {
  type AtomProps,
  bool,
  clamp,
  isRec,
  list,
  MotionStyles,
  num,
  text,
  useInView,
} from '../shared'

type SimFlight = {
  callsign: string
  aircraft: string
  airline: string
  alt: number
  spd: number
  brg: number
  dist: number
  status: string
  color: string
}

const INITIAL_FLIGHTS: SimFlight[] = [
  {
    callsign: 'AFR6129',
    aircraft: 'A320',
    airline: 'Air France',
    alt: 3200,
    spd: 210,
    brg: 148,
    dist: 12,
    status: 'ILS 32L',
    color: '#00f2ff',
  },
  {
    callsign: 'EZY4218',
    aircraft: 'A319',
    airline: 'easyJet',
    alt: 4500,
    spd: 240,
    brg: 88,
    dist: 19,
    status: 'APPROACH',
    color: '#00ff41',
  },
  {
    callsign: 'RYR109B',
    aircraft: 'B738',
    airline: 'Ryanair',
    alt: 6000,
    spd: 280,
    brg: 225,
    dist: 24,
    status: 'DESCENT',
    color: '#ffffff',
  },
  {
    callsign: 'IBE3421',
    aircraft: 'A321',
    airline: 'Iberia',
    alt: 8500,
    spd: 310,
    brg: 55,
    dist: 30,
    status: 'EN-ROUTE',
    color: '#ffffff',
  },
  {
    callsign: 'AFR7734',
    aircraft: 'B777',
    airline: 'Air France',
    alt: 2100,
    spd: 180,
    brg: 165,
    dist: 7,
    status: 'FINAL',
    color: '#00ff41',
  },
  {
    callsign: 'TAP456',
    aircraft: 'A20N',
    airline: 'TAP',
    alt: 5500,
    spd: 260,
    brg: 272,
    dist: 22,
    status: 'VECTOR',
    color: '#ffffff',
  },
  {
    callsign: 'VLG2201',
    aircraft: 'A320',
    airline: 'Vueling',
    alt: 7200,
    spd: 295,
    brg: 310,
    dist: 28,
    status: 'DESCENT',
    color: '#ffffff',
  },
]

function drawPlane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hdgDeg: number,
  scale: number,
  fill: string,
  glow: boolean
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((hdgDeg * Math.PI) / 180)
  if (glow) {
    ctx.shadowBlur = 10
    ctx.shadowColor = fill
  }
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(0, -scale * 3.2)
  ctx.lineTo(scale * 0.45, -scale * 0.2)
  ctx.lineTo(scale * 0.3, scale * 2.8)
  ctx.lineTo(-scale * 0.3, scale * 2.8)
  ctx.lineTo(-scale * 0.45, -scale * 0.2)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(-scale * 0.4, -scale * 0.3)
  ctx.lineTo(-scale * 3.4, scale * 1.4)
  ctx.lineTo(-scale * 2.6, scale * 1.7)
  ctx.lineTo(-scale * 0.28, scale * 0.6)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(scale * 0.4, -scale * 0.3)
  ctx.lineTo(scale * 3.4, scale * 1.4)
  ctx.lineTo(scale * 2.6, scale * 1.7)
  ctx.lineTo(scale * 0.28, scale * 0.6)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.restore()
}

export default function AirspaceCommandDeck({ props, emit }: AtomProps<'airspace_command_deck'>) {
  const chyronTitle = text(props.chyron_title, 'LFBO TMA')
  const chyronSub = text(props.chyron_subtitle, 'Toulouse Blagnac Approach Control')
  const tickerText = text(props.ticker_text, '✈ TOULOUSE AIRSPACE ✈')
  const tickerSpeed = clamp(num(props.ticker_speed, 45), 15, 160)
  const panelType = text(props.panel_type).toLowerCase()
  const panelTitle = text(
    props.panel_title,
    panelType === 'target' ? 'TARGET LOCK' : 'ACTIVE TRAFFIC'
  )
  const zoom = clamp(num(props.zoom, 35), 5, 120)
  const height = clamp(num(props.height, 480), 280, 760)
  const showSlate = bool(props.show_slate, false)
  const slateTitle = text(props.slate_title, 'CALIBRATING')
  const slateSub = text(props.slate_description, 'Booting radar...')
  const pollQuestion = text(props.poll_question)
  const pollOptions = list(props.poll_options)
    .map((opt) => (isRec(opt) ? text(opt.label ?? opt.value) : text(opt)))
    .filter(Boolean)
  const initialPollValues = list(props.poll_values).map((v) => Math.max(0, num(v, 0)))

  const [lockedCallsign, setLockedCallsign] = useState(text(props.lockedCallsign))
  const [slateProgress, setSlateProgress] = useState(showSlate ? 18 : 100)
  const [votes, setVotes] = useState<number[]>(() =>
    pollOptions.map((_, i) => initialPollValues[i] ?? 0)
  )
  const [votedIndex, setVotedIndex] = useState<number | null>(null)

  const [containerRef, inView] = useInView<HTMLDivElement>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const lockedRef = useRef(lockedCallsign)
  lockedRef.current = lockedCallsign

  useEffect(() => {
    if (!showSlate) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setSlateProgress(100)
      return
    }
    setSlateProgress(12)
    const timer = window.setInterval(() => {
      setSlateProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 7)))
    }, 120)
    return () => window.clearInterval(timer)
  }, [showSlate])

  useEffect(() => {
    if (showSlate) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const width = canvas.offsetWidth || 720
    const canvasH = canvas.offsetHeight || height
    canvas.width = width
    canvas.height = canvasH

    const cx = width / 2
    const cy = canvasH * 0.48
    const nmPx = (Math.min(width, canvasH) * 0.42) / zoom

    const flights = INITIAL_FLIGHTS.map((f) => ({
      ...f,
      px: cx + Math.sin((f.brg * Math.PI) / 180) * f.dist * nmPx,
      py: cy - Math.cos((f.brg * Math.PI) / 180) * f.dist * nmPx,
      hdg: (f.brg + 180) % 360,
      vx: -Math.sin((f.brg * Math.PI) / 180) * 0.12,
      vy: Math.cos((f.brg * Math.PI) / 180) * 0.12,
      trail: [] as Array<{ x: number; y: number }>,
    }))

    let sweep = 0
    let tick = 0
    let rafId = 0

    const drawFrame = (advance: boolean) => {
      ctx.fillStyle = '#050810'
      ctx.fillRect(0, 0, width, canvasH)

      // Range rings
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.13)'
      ctx.lineWidth = 1
      for (const ringNm of [10, 20, 30]) {
        const r = ringNm * nmPx
        if (r > Math.max(width, canvasH)) continue
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = 'rgba(0, 242, 255, 0.35)'
        ctx.font = '10px ui-monospace, monospace'
        ctx.fillText(`${ringNm}nm`, cx + 4, cy - r + 12)
      }

      // Crosshairs + LFBO Runway 32L/32R centerline
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.1)'
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, canvasH)
      ctx.moveTo(0, cy)
      ctx.lineTo(width, cy)
      ctx.stroke()

      // Rotating sweep wedge
      const sweepGrad = ctx.createConicGradient
        ? ctx.createConicGradient(sweep - 0.5, cx, cy)
        : null
      if (sweepGrad) {
        sweepGrad.addColorStop(0, 'rgba(0, 242, 255, 0)')
        sweepGrad.addColorStop(0.08, 'rgba(0, 242, 255, 0.18)')
        sweepGrad.addColorStop(0.09, 'rgba(0, 242, 255, 0)')
        ctx.fillStyle = sweepGrad
        ctx.beginPath()
        ctx.arc(cx, cy, Math.min(width, canvasH) * 0.45, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(0, 242, 255, 0.55)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(
        cx + Math.cos(sweep) * Math.min(width, canvasH) * 0.45,
        cy + Math.sin(sweep) * Math.min(width, canvasH) * 0.45
      )
      ctx.stroke()

      // LFBO airport marker
      ctx.fillStyle = '#00f2ff'
      ctx.beginPath()
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = 'bold 10px ui-monospace, monospace'
      ctx.fillText('LFBO', cx + 7, cy + 4)

      // Update & draw flights
      for (const f of flights) {
        if (advance) {
          if (tick % 8 === 0) {
            f.trail.push({ x: f.px, y: f.py })
            if (f.trail.length > 14) f.trail.shift()
          }
          f.px += f.vx
          f.py += f.vy
          const distFromCenter = Math.hypot(f.px - cx, f.py - cy)
          if (distFromCenter < 8) {
            f.px = cx + Math.sin((f.brg * Math.PI) / 180) * f.dist * nmPx
            f.py = cy - Math.cos((f.brg * Math.PI) / 180) * f.dist * nmPx
            f.trail = []
          }
        }

        // Trail dots
        f.trail.forEach((pt, idx) => {
          ctx.fillStyle = `rgba(0, 242, 255, ${(idx / Math.max(1, f.trail.length)) * 0.35})`
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2)
          ctx.fill()
        })

        const isLocked =
          lockedRef.current && f.callsign.toUpperCase() === lockedRef.current.toUpperCase()
        const col = isLocked ? '#00f2ff' : f.color
        drawPlane(ctx, f.px, f.py, f.hdg, isLocked ? 3.2 : 2.4, col, Boolean(isLocked))

        if (isLocked) {
          ctx.strokeStyle = '#00f2ff'
          ctx.lineWidth = 1.2
          ctx.setLineDash([4, 3])
          ctx.beginPath()
          ctx.arc(f.px, f.py, 15, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
        }

        ctx.fillStyle = col
        ctx.font = 'bold 10px ui-monospace, monospace'
        ctx.fillText(f.callsign, f.px + 10, f.py - 3)
        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.font = '9px ui-monospace, monospace'
        ctx.fillText(
          `FL${String(Math.round(f.alt / 100)).padStart(3, '0')} ${f.spd}kt`,
          f.px + 10,
          f.py + 8
        )
      }

      // Separation check
      for (let i = 0; i < flights.length; i += 1) {
        for (let j = i + 1; j < flights.length; j += 1) {
          const f1 = flights[i]
          const f2 = flights[j]
          const dNm = Math.hypot(f1.px - f2.px, f1.py - f2.py) / nmPx
          const altSep = Math.abs(f1.alt - f2.alt)
          if (dNm < 3 && altSep < 1000) {
            ctx.strokeStyle = '#f59e0b'
            ctx.lineWidth = 1.5
            ctx.setLineDash([4, 4])
            ctx.beginPath()
            ctx.moveTo(f1.px, f1.py)
            ctx.lineTo(f2.px, f2.py)
            ctx.stroke()
            ctx.setLineDash([])
          }
        }
      }

      if (advance) {
        sweep = (sweep + 0.018) % (Math.PI * 2)
        tick += 1
      }
    }

    const handleClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const mx = (event.clientX - rect.left) * (canvas.width / Math.max(1, rect.width))
      const my = (event.clientY - rect.top) * (canvas.height / Math.max(1, rect.height))
      let best: string | null = null
      let bestDist = 42
      for (const f of flights) {
        const d = Math.hypot(f.px - mx, f.py - my)
        if (d < bestDist) {
          bestDist = d
          best = f.callsign
        }
      }
      if (best) {
        setLockedCallsign(best)
        emit('select')
      }
    }
    canvas.addEventListener('click', handleClick)

    if (reduced || !inView) {
      drawFrame(false)
      return () => canvas.removeEventListener('click', handleClick)
    }

    const loop = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        drawFrame(true)
      }
      rafId = window.requestAnimationFrame(loop)
    }
    rafId = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(rafId)
      canvas.removeEventListener('click', handleClick)
    }
  }, [showSlate, zoom, height, inView, emit])

  if (showSlate) {
    return (
      <div
        data-a2ui-motion
        style={{ height }}
        className='relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#00f2ff]/25 bg-[#050810] px-6 text-center font-mono'
      >
        <div className='mb-6 text-[#00f2ff]/60 text-[10px] uppercase tracking-[0.25em]'>
          A2UI · AIRSPACE COMMAND DECK · BOOT SEQUENCE
        </div>
        <div className='font-bold text-[#00ff41] text-[18px] uppercase tracking-[0.14em]'>
          {slateTitle}
        </div>
        <div className='mt-2 max-w-[460px] text-[#00f2ff]/75 text-[12px]'>{slateSub}</div>
        <div className='mt-8 h-1 w-64 max-w-full overflow-hidden rounded-full bg-[#0a1628]'>
          <div
            className='h-full bg-[#00f2ff] transition-[width] duration-150'
            style={{ width: `${slateProgress}%` }}
          />
        </div>
        <div className='mt-2 text-[#00f2ff] text-[11px] tracking-[0.15em]'>{slateProgress}%</div>
      </div>
    )
  }

  const lockedFlight = INITIAL_FLIGHTS.find(
    (f) => f.callsign.toUpperCase() === lockedCallsign.toUpperCase()
  )
  const totalVotes = votes.reduce((sum, n) => sum + n, 0)
  const tickerDur = clamp(Math.round((tickerText.length * 0.35) / (tickerSpeed / 45)), 8, 40)

  return (
    <div
      ref={containerRef}
      data-a2ui-motion
      style={{ height }}
      className='relative min-w-0 overflow-hidden rounded-2xl border border-[#00f2ff]/25 bg-[#050810] font-mono text-white'
    >
      <MotionStyles />
      <canvas ref={canvasRef} className='absolute inset-0 size-full cursor-crosshair' />

      {/* Top-left chyron */}
      <div className='pointer-events-none absolute top-3.5 left-3.5 max-w-[60%] rounded-r-lg border-[#00f2ff] border-l-2 bg-black/65 px-3.5 py-2 backdrop-blur-sm'>
        <div className='truncate font-bold text-[#00f2ff] text-[13px] uppercase tracking-[0.08em]'>
          {chyronTitle}
        </div>
        <div className='mt-0.5 truncate text-[11px] text-white/65'>{chyronSub}</div>
      </div>

      {/* Top-right METAR + SIM status */}
      <div className='pointer-events-none absolute top-3.5 right-3.5 flex flex-col items-end gap-1.5'>
        <div className='rounded-lg border border-[#00f2ff]/20 bg-black/65 px-3 py-2 text-[10px] text-white/70 leading-5 backdrop-blur-sm'>
          <div className='mb-0.5 font-bold text-[#00ff41] text-[10px] tracking-[0.1em]'>
            LFBO METAR
          </div>
          <div>
            WIND <span className='text-white'>320° / 11kt</span>
          </div>
          <div>
            QNH &nbsp;<span className='text-white'>1018 hPa</span>
          </div>
        </div>
        <span className='inline-flex items-center gap-1.5 rounded-full border border-[#ff3b30]/40 bg-[#ff3b30]/15 px-2.5 py-0.5 text-[#ff6b63] text-[10px] tracking-[0.1em]'>
          <span className='size-1.5 rounded-full bg-[#ff3b30]' aria-hidden />
          SIM ({INITIAL_FLIGHTS.length})
        </span>
      </div>

      {/* Optional supervisor / target HUD panel */}
      {panelType === 'supervisor' || panelType === 'target' ? (
        <div className='absolute bottom-10 left-3.5 w-60 max-w-[calc(100%-28px)] rounded-lg border border-[#00f2ff]/25 bg-[#000814]/90 p-3 backdrop-blur-md'>
          <div className='mb-2 border-[#00f2ff]/15 border-b pb-1.5 font-bold text-[#00f2ff] text-[10px] uppercase tracking-[0.12em]'>
            {panelTitle}
          </div>
          {panelType === 'target' && lockedFlight ? (
            <div className='mb-2 rounded border border-[#00f2ff]/20 bg-black/40 p-2 text-[11px]'>
              <div className='flex justify-between font-bold text-[#00f2ff]'>
                <span>{lockedFlight.callsign}</span>
                <span>{lockedFlight.aircraft}</span>
              </div>
              <div className='mt-1 flex justify-between text-[10px] text-white/70'>
                <span>FL{String(Math.round(lockedFlight.alt / 100)).padStart(3, '0')}</span>
                <span>{lockedFlight.spd} kt</span>
                <span>{lockedFlight.status}</span>
              </div>
            </div>
          ) : null}
          <div className='flex max-h-32 flex-col gap-1 overflow-y-auto text-[10px]'>
            {INITIAL_FLIGHTS.slice(0, 5).map((f) => {
              const active = lockedCallsign.toUpperCase() === f.callsign
              return (
                <button
                  key={f.callsign}
                  type='button'
                  onClick={() => {
                    setLockedCallsign(f.callsign)
                    emit('select')
                  }}
                  className={`grid cursor-pointer grid-cols-[1fr_auto_auto] gap-2 rounded px-1.5 py-1 text-left transition-colors ${
                    active ? 'bg-[#00f2ff]/20 text-[#00f2ff]' : 'text-white/75 hover:bg-white/10'
                  }`}
                >
                  <span className='font-bold'>{f.callsign}</span>
                  <span>FL{String(Math.round(f.alt / 100)).padStart(3, '0')}</span>
                  <span className='text-white/50'>{f.status}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {/* Optional poll overlay */}
      {pollQuestion && pollOptions.length > 0 ? (
        <div className='absolute right-3.5 bottom-10 w-64 max-w-[calc(100%-28px)] rounded-lg border border-[#00f2ff]/30 bg-[#000814]/92 p-3 backdrop-blur-md'>
          <div className='mb-2 font-bold text-[#00f2ff] text-[10px] uppercase tracking-[0.1em]'>
            {pollQuestion}
          </div>
          <div className='flex flex-col gap-2'>
            {pollOptions.map((option, idx) => {
              const count = votes[idx] ?? 0
              const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
              const isSelected = votedIndex === idx
              return (
                <button
                  key={idx}
                  type='button'
                  onClick={() => {
                    if (votedIndex !== null) return
                    setVotedIndex(idx)
                    setVotes((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)))
                    emit('select')
                  }}
                  className={`cursor-pointer rounded border px-2 py-1.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#00f2ff] bg-[#00f2ff]/15'
                      : 'border-[#00f2ff]/20 bg-white/5 hover:bg-[#00f2ff]/10'
                  }`}
                >
                  <div className='flex justify-between text-[11px] text-white/85'>
                    <span className='truncate'>{option}</span>
                    <span className='text-[#00f2ff] tabular-nums'>{pct}%</span>
                  </div>
                  <div className='mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10'>
                    <div className='h-full bg-[#00f2ff]' style={{ width: `${pct}%` }} />
                  </div>
                </button>
              )
            })}
          </div>
          <div className='mt-1.5 text-right text-[10px] text-white/40'>
            {totalVotes} vote{totalVotes === 1 ? '' : 's'}
          </div>
        </div>
      ) : null}

      {/* Bottom scrolling ticker */}
      <div className='absolute right-0 bottom-0 left-0 flex h-8 items-center border-[#00f2ff]/25 border-t bg-black/90'>
        <div className='shrink-0 border-[#00f2ff]/25 border-r px-3 font-bold text-[#00f2ff] text-[10px] tracking-[0.14em]'>
          LFBO ATC
        </div>
        <div className='flex-1 overflow-hidden'>
          <div
            className='inline-flex whitespace-nowrap font-semibold text-[11px] text-white/85'
            style={{ animation: `a2ui-marquee ${tickerDur}s linear infinite` }}
          >
            <span className='pr-10'>{tickerText}</span>
            <span aria-hidden className='pr-10'>
              {tickerText}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
