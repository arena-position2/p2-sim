'use client'

import { useMemo, useState } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { type AtomProps, bool, clamp, num, pick, records, text } from '../shared'
import { getRegions, greatCirclePoints } from './_fg3-geo'

interface AirportPin {
  icao: string
  name: string
  lat: number
  lon: number
  country: string
}

const DEFAULT_AIRPORTS: AirportPin[] = [
  { icao: 'LFPG', name: 'Paris CDG', lat: 49.009, lon: 2.548, country: 'FRA' },
  { icao: 'LFBO', name: 'Toulouse TLS', lat: 43.629, lon: 1.363, country: 'FRA' },
  { icao: 'LFML', name: 'Marseille MRS', lat: 43.439, lon: 5.221, country: 'FRA' },
  { icao: 'LFMN', name: 'Nice NCE', lat: 43.665, lon: 7.215, country: 'FRA' },
  { icao: 'EGLL', name: 'London LHR', lat: 51.477, lon: -0.461, country: 'GBR' },
  { icao: 'EGPH', name: 'Edinburgh EDI', lat: 55.95, lon: -3.372, country: 'GBR' },
  { icao: 'EHAM', name: 'Amsterdam AMS', lat: 52.309, lon: 4.763, country: 'NLD' },
  { icao: 'EDDF', name: 'Frankfurt FRA', lat: 50.033, lon: 8.571, country: 'DEU' },
  { icao: 'LEMD', name: 'Madrid MAD', lat: 40.472, lon: -3.561, country: 'ESP' },
  { icao: 'LEBL', name: 'Barcelona BCN', lat: 41.297, lon: 2.078, country: 'ESP' },
  { icao: 'LIRF', name: 'Rome FCO', lat: 41.8, lon: 12.239, country: 'ITA' },
  { icao: 'LSZH', name: 'Zurich ZRH', lat: 47.458, lon: 8.548, country: 'CHE' },
  { icao: 'EBBR', name: 'Brussels BRU', lat: 50.902, lon: 4.484, country: 'BEL' },
  { icao: 'LPPT', name: 'Lisbon LIS', lat: 38.774, lon: -9.134, country: 'PRT' },
  { icao: 'EIDW', name: 'Dublin DUB', lat: 53.421, lon: -6.27, country: 'IRL' },
  { icao: 'LOWW', name: 'Vienna VIE', lat: 48.11, lon: 16.569, country: 'AUT' },
  { icao: 'EKCH', name: 'Copenhagen CPH', lat: 55.618, lon: 12.656, country: 'DNK' },
  { icao: 'ENGM', name: 'Oslo OSL', lat: 60.197, lon: 11.1, country: 'NOR' },
  { icao: 'ESSA', name: 'Stockholm ARN', lat: 59.652, lon: 17.919, country: 'SWE' },
]

const ISO2_TO_ISO3: Record<string, string> = {
  FR: 'FRA',
  ES: 'ESP',
  PT: 'PRT',
  GB: 'GBR',
  UK: 'GBR',
  IE: 'IRL',
  BE: 'BEL',
  NL: 'NLD',
  DE: 'DEU',
  CH: 'CHE',
  AT: 'AUT',
  IT: 'ITA',
  DK: 'DNK',
  NO: 'NOR',
  SE: 'SWE',
  PL: 'POL',
  GR: 'GRC',
}

const W = 800
const H = 460
const LAT_MIN = 35
const LAT_MAX = 66
const LON_MIN = -14
const LON_MAX = 32

function mercY(lat: number): number {
  const clamped = clamp(lat, -80, 80)
  const r = (clamped * Math.PI) / 180
  const mn = Math.log(Math.tan(Math.PI / 4 + (LAT_MIN * Math.PI) / 360))
  const mx = Math.log(Math.tan(Math.PI / 4 + (LAT_MAX * Math.PI) / 360))
  return H - ((Math.log(Math.tan(Math.PI / 4 + r / 2)) - mn) / (mx - mn)) * H
}

function project(lat: number, lon: number): [number, number] {
  return [((lon - LON_MIN) / (LON_MAX - LON_MIN)) * W, mercY(lat)]
}

export default function GeoEuropeAirspace({ props, emit }: AtomProps<'geo_europe_airspace'>) {
  const rec = props as Record<string, unknown>
  const title = text(props.title, 'EUROPEAN AIRSPACE')
  const focusRaw = (text(props.focus) || text(rec.country)).trim().toUpperCase()
  const focusCode = ISO2_TO_ISO3[focusRaw] ?? focusRaw
  const showAirports = props.airports === undefined ? true : bool(props.airports, true)

  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<[number, number]>([0, 0])
  const [selectedAirport, setSelectedAirport] = useState<AirportPin | null>(null)
  const [dragStart, setDragStart] = useState<{
    x: number
    y: number
    px: number
    py: number
  } | null>(null)

  const regions = useMemo(() => getRegions('europe-countries'), [])

  const flights = useMemo(() => {
    const raw = records(props.sim_flights)
    return raw
      .map((f, idx) => {
        const callsign = pick(f, 'callsign', 'flight', 'hex') || `FLT${idx + 1}`
        const fromArr = Array.isArray(f.from) ? f.from : null
        const toArr = Array.isArray(f.to) ? f.to : null
        if (fromArr && toArr && fromArr.length >= 2 && toArr.length >= 2) {
          const fromLat = num(fromArr[0], Number.NaN)
          const fromLon = num(fromArr[1], Number.NaN)
          const toLat = num(toArr[0], Number.NaN)
          const toLon = num(toArr[1], Number.NaN)
          if (
            Number.isFinite(fromLat) &&
            Number.isFinite(fromLon) &&
            Number.isFinite(toLat) &&
            Number.isFinite(toLon)
          ) {
            const arc = greatCirclePoints([fromLon, fromLat], [toLon, toLat], 24)
            const mid = arc[Math.floor(arc.length / 2)] ?? [fromLon, fromLat]
            return { callsign, arc, pos: [mid[1], mid[0]] as [number, number] }
          }
        }
        const lat = num(f.lat, Number.NaN)
        const lon = num(f.lon, Number.NaN)
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          return { callsign, arc: null, pos: [lat, lon] as [number, number] }
        }
        return null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
  }, [props.sim_flights])

  const tx = W / 2 + pan[0]
  const ty = H / 2 + pan[1]

  return (
    <div className='relative overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#050810] font-mono shadow-[var(--aurora-shadow)]'>
      <div className='flex flex-wrap items-center justify-between gap-2 border-cyan-500/15 border-b bg-[#060d1a] px-4 py-2.5'>
        <div className='flex items-center gap-2.5'>
          <span className='font-bold text-[11px] text-cyan-400 uppercase tracking-[0.18em]'>
            {title}
          </span>
          {flights.length > 0 ? (
            <span className='text-[10px] text-cyan-300/70'>
              ● {flights.length} SIM TRACK{flights.length === 1 ? '' : 'S'}
            </span>
          ) : null}
        </div>
        <div className='flex items-center gap-1'>
          <button
            type='button'
            aria-label='Zoom in'
            onClick={() => setZoom((z) => clamp(z * 1.25, 1, 4))}
            className='inline-flex size-7 cursor-pointer items-center justify-center rounded border border-cyan-400/20 bg-cyan-950/50 text-cyan-300 hover:bg-cyan-900/60'
          >
            <Plus className='size-3.5' />
          </button>
          <button
            type='button'
            aria-label='Zoom out'
            onClick={() => setZoom((z) => clamp(z / 1.25, 1, 4))}
            className='inline-flex size-7 cursor-pointer items-center justify-center rounded border border-cyan-400/20 bg-cyan-950/50 text-cyan-300 hover:bg-cyan-900/60'
          >
            <Minus className='size-3.5' />
          </button>
          <button
            type='button'
            aria-label='Reset map view'
            onClick={() => {
              setZoom(1)
              setPan([0, 0])
            }}
            className='inline-flex size-7 cursor-pointer items-center justify-center rounded border border-cyan-400/20 bg-cyan-950/50 text-cyan-300 hover:bg-cyan-900/60'
          >
            <RotateCcw className='size-3.5' />
          </button>
        </div>
      </div>

      <svg
        role='img'
        aria-label={`${title} interactive European airspace map`}
        viewBox={`0 0 ${W} ${H}`}
        className='block h-[340px] w-full cursor-grab touch-none select-none sm:h-[420px]'
        onPointerDown={(e) => {
          setDragStart({ x: e.clientX, y: e.clientY, px: pan[0], py: pan[1] })
        }}
        onPointerMove={(e) => {
          if (!dragStart) return
          setPan([
            dragStart.px + (e.clientX - dragStart.x),
            dragStart.py + (e.clientY - dragStart.y),
          ])
        }}
        onPointerUp={() => setDragStart(null)}
        onPointerCancel={() => setDragStart(null)}
      >
        <g transform={`translate(${tx} ${ty}) scale(${zoom}) translate(${-W / 2} ${-H / 2})`}>
          {/* Graticule */}
          {[-10, 0, 10, 20, 30].map((lon) => {
            const [x] = project(45, lon)
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                y1={0}
                x2={x}
                y2={H}
                stroke='rgba(0,120,180,0.18)'
                strokeWidth={0.6 / zoom}
              />
            )
          })}
          {[40, 45, 50, 55, 60].map((lat) => {
            const [, y] = project(lat, 0)
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                y1={y}
                x2={W}
                y2={y}
                stroke='rgba(0,120,180,0.18)'
                strokeWidth={0.6 / zoom}
              />
            )
          })}

          {/* Countries */}
          {regions.map((region) => {
            const isFocus =
              Boolean(focusCode) &&
              (region.id.toUpperCase() === focusCode || region.name.toUpperCase() === focusRaw)
            const d = region.rings
              .map(
                (ring) =>
                  `${ring
                    .map(([lon, lat], i) => {
                      const [x, y] = project(lat, lon)
                      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
                    })
                    .join(' ')} Z`
              )
              .join(' ')
            return (
              <path
                key={region.id}
                d={d}
                fill={isFocus ? 'rgba(0,120,255,0.28)' : 'rgba(15,35,68,0.65)'}
                stroke={isFocus ? '#00f2ff' : 'rgba(56,120,190,0.55)'}
                strokeWidth={(isFocus ? 1.5 : 0.7) / zoom}
              >
                <title>{region.name}</title>
              </path>
            )
          })}

          {/* Simulated flights */}
          {flights.map((flt, idx) => {
            const [mx, my] = project(flt.pos[0], flt.pos[1])
            const pathD = flt.arc
              ? flt.arc
                  .map(([lon, lat], i) => {
                    const [x, y] = project(lat, lon)
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
                  })
                  .join(' ')
              : ''
            return (
              <g key={idx}>
                {pathD ? (
                  <path
                    d={pathD}
                    fill='none'
                    stroke='#00f2ff'
                    strokeOpacity={0.55}
                    strokeWidth={1.4 / zoom}
                    strokeDasharray={`${4 / zoom} ${3 / zoom}`}
                  />
                ) : null}
                <circle cx={mx} cy={my} r={3 / zoom} fill='#00f2ff' />
                <text x={mx + 5 / zoom} y={my - 3 / zoom} fontSize={8 / zoom} fill='#67e8f9'>
                  {flt.callsign}
                </text>
              </g>
            )
          })}

          {/* Airport pins */}
          {showAirports
            ? DEFAULT_AIRPORTS.map((ap) => {
                const [ax, ay] = project(ap.lat, ap.lon)
                const isSelected = selectedAirport?.icao === ap.icao
                const isFocusAp = Boolean(focusCode) && ap.country === focusCode
                return (
                  <g
                    key={ap.icao}
                    role='button'
                    tabIndex={0}
                    aria-label={`${ap.icao} ${ap.name}`}
                    className='cursor-pointer'
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedAirport(ap)
                      emit('select')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedAirport(ap)
                        emit('select')
                      }
                    }}
                  >
                    {isSelected || ap.icao === 'LFBO' ? (
                      <circle
                        cx={ax}
                        cy={ay}
                        r={7 / zoom}
                        fill='none'
                        stroke='rgba(0,242,255,0.45)'
                        strokeWidth={1 / zoom}
                      />
                    ) : null}
                    <circle
                      cx={ax}
                      cy={ay}
                      r={(isSelected || isFocusAp ? 3.8 : 2.6) / zoom}
                      fill={
                        isSelected
                          ? '#38bdf8'
                          : ap.icao === 'LFBO' || isFocusAp
                            ? '#00f2ff'
                            : '#7dd3fc'
                      }
                    />
                    <text
                      x={ax + 5 / zoom}
                      y={ay + 3 / zoom}
                      fontSize={8 / zoom}
                      fontWeight={isSelected || ap.icao === 'LFBO' ? 700 : 400}
                      fill={isSelected || ap.icao === 'LFBO' ? '#00f2ff' : 'rgba(186,230,253,0.75)'}
                    >
                      {ap.icao}
                    </text>
                  </g>
                )
              })
            : null}
        </g>
      </svg>

      {selectedAirport ? (
        <div className='flex flex-wrap items-center justify-between gap-2 border-cyan-500/20 border-t bg-[#041426] px-4 py-2 text-[11px] text-cyan-200'>
          <div>
            <span className='font-bold text-cyan-400'>{selectedAirport.icao}</span> ·{' '}
            {selectedAirport.name} ({selectedAirport.lat.toFixed(2)}°N,{' '}
            {selectedAirport.lon.toFixed(2)}°E)
          </div>
          <button
            type='button'
            onClick={() => setSelectedAirport(null)}
            className='cursor-pointer text-[10px] text-cyan-400/80 underline hover:text-cyan-300'
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </div>
  )
}
