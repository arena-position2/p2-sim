'use client'

import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { type AtomProps, clamp, color, num, optNum, pick, records, text } from '../shared'
import { getRegions, greatCirclePoints, rawMercator, wrap180 } from './_fg3-geo'

interface RadarNode {
  id: string
  name: string
  lat: number
  lon: number
  value: string
}

const W = 800

export default function GeoMercatorRadar({ props, emit }: AtomProps<'geo_mercator_radar'>) {
  const title = text(props.title, 'GEOGRAPHIC MONITOR')
  const accent = color(props.color, '#00f2ff')
  const height = clamp(Math.round(num(props.height, 420)), 220, 720)

  const [panLon, setPanLon] = useState(0)
  const [panY, setPanY] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number; lon: number; py: number } | null>(null)

  const nodes = useMemo<RadarNode[]>(() => {
    return records(props.nodes)
      .map((n, idx) => {
        const lat = optNum(n.lat)
        const lon = optNum(n.lon)
        if (lat === undefined || lon === undefined) return null
        return {
          id: pick(n, 'id') || `node-${idx}`,
          name: pick(n, 'name', 'label', 'title', 'id') || `Node ${idx + 1}`,
          lat: clamp(lat, -82, 82),
          lon: clamp(lon, -180, 180),
          value: text(n.value),
        }
      })
      .filter((x): x is RadarNode => x !== null)
  }, [props.nodes])

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])

  const links = useMemo(() => {
    return records(props.links)
      .map((l) => ({ from: text(l.from), to: text(l.to) }))
      .filter((l) => l.from && l.to && nodeMap.has(l.from) && nodeMap.has(l.to))
  }, [props.links, nodeMap])

  const regions = useMemo(() => getRegions('world-countries'), [])

  const scale = W / (2 * Math.PI)
  const project = (lon: number, lat: number): [number, number] => {
    const [rx, ry] = rawMercator(wrap180(lon + panLon), lat)
    return [W / 2 + rx * scale, height / 2 + ry * scale + panY]
  }

  const selectedNode = selectedId ? (nodeMap.get(selectedId) ?? null) : null

  return (
    <div
      data-a2ui-motion
      className='relative select-none overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#070a13] font-mono shadow-[var(--aurora-shadow)]'
    >
      <style>{`
        @keyframes a2ui-geo-radar-dash { to { stroke-dashoffset: -24; } }
        @keyframes a2ui-geo-radar-pulse { 0%, 100% { r: 8px; opacity: 0.5; } 50% { r: 14px; opacity: 0.12; } }
      `}</style>

      <div className='relative' style={{ height }}>
        <svg
          role='img'
          aria-label={`${title} Mercator radar map`}
          viewBox={`0 0 ${W} ${height}`}
          preserveAspectRatio='xMidYMid slice'
          className='block size-full cursor-grab touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400'
          onPointerDown={(e) => setDrag({ x: e.clientX, y: e.clientY, lon: panLon, py: panY })}
          onPointerMove={(e) => {
            if (!drag) return
            setPanLon(wrap180(drag.lon + ((e.clientX - drag.x) * 360) / W))
            setPanY(clamp(drag.py + (e.clientY - drag.y), -height * 0.45, height * 0.45))
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault()
              setPanLon((p) => wrap180(p + 15))
            } else if (e.key === 'ArrowRight') {
              e.preventDefault()
              setPanLon((p) => wrap180(p - 15))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setPanY((p) => clamp(p + 25, -height * 0.45, height * 0.45))
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              setPanY((p) => clamp(p - 25, -height * 0.45, height * 0.45))
            }
          }}
        >
          {/* Graticule */}
          {[-120, -60, 0, 60, 120].map((lon) => {
            const [x] = project(lon, 0)
            return (
              <line
                key={`glon-${lon}`}
                x1={x}
                y1={0}
                x2={x}
                y2={height}
                stroke='rgba(255,255,255,0.05)'
                strokeWidth={1}
              />
            )
          })}
          {[-60, -30, 0, 30, 60].map((lat) => {
            const [, y] = project(0, lat)
            return (
              <line
                key={`glat-${lat}`}
                x1={0}
                y1={y}
                x2={W}
                y2={y}
                stroke='rgba(255,255,255,0.05)'
                strokeWidth={1}
              />
            )
          })}

          {/* World outlines */}
          {regions.map((r) => {
            const d = r.rings
              .map((ring) => {
                const parts: string[] = []
                let prevX: number | null = null
                for (const [lo, la] of ring) {
                  const [x, y] = project(lo, la)
                  if (prevX !== null && Math.abs(x - prevX) > W * 0.45) {
                    parts.push(`M${x.toFixed(1)} ${y.toFixed(1)}`)
                  } else {
                    parts.push(`${parts.length === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
                  }
                  prevX = x
                }
                return parts.length >= 3 ? `${parts.join(' ')} Z` : ''
              })
              .filter(Boolean)
              .join(' ')
            return d ? (
              <path
                key={r.id}
                d={d}
                fill='rgba(20,40,72,0.45)'
                stroke='rgba(100,150,210,0.22)'
                strokeWidth={0.6}
              />
            ) : null
          })}

          {/* Great-circle link vectors */}
          {links.map((l, idx) => {
            const a = nodeMap.get(l.from)
            const b = nodeMap.get(l.to)
            if (!a || !b) return null
            const pts = greatCirclePoints([a.lon, a.lat], [b.lon, b.lat], 36)
            const segments: string[] = []
            let cur: string[] = []
            let prevX: number | null = null
            for (const [lo, la] of pts) {
              const [x, y] = project(lo, la)
              if (prevX !== null && Math.abs(x - prevX) > W * 0.45) {
                if (cur.length >= 2) segments.push(`M${cur.join('L')}`)
                cur = []
              }
              cur.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
              prevX = x
            }
            if (cur.length >= 2) segments.push(`M${cur.join('L')}`)
            return (
              <path
                key={idx}
                d={segments.join(' ')}
                fill='none'
                stroke={accent}
                strokeOpacity={0.55}
                strokeWidth={1.6}
                strokeDasharray='5 4'
                style={{ animation: 'a2ui-geo-radar-dash 1.8s linear infinite' }}
              />
            )
          })}

          {/* Radar node pins */}
          {nodes.map((node) => {
            const [x, y] = project(node.lon, node.lat)
            const active = selectedId === node.id
            return (
              <g
                key={node.id}
                role='button'
                tabIndex={0}
                aria-label={`${node.name}${node.value ? ` (${node.value})` : ''}`}
                className='cursor-pointer'
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedId(node.id)
                  emit('select')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedId(node.id)
                    emit('select')
                  }
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={10}
                  fill='none'
                  stroke={accent}
                  strokeOpacity={0.35}
                  strokeWidth={1}
                  style={{ animation: 'a2ui-geo-radar-pulse 2.4s ease-in-out infinite' }}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 5.5 : 4}
                  fill={accent}
                  stroke='#070a13'
                  strokeWidth={1.2}
                />
                <text x={x + 9} y={y - 2} fontSize='10' fontWeight='700' fill='#f8fafc'>
                  {node.name}
                </text>
                {node.value ? (
                  <text x={x + 9} y={y + 9} fontSize='9' fill='rgba(226,232,240,0.6)'>
                    {node.value}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>

        <div
          className='pointer-events-none absolute top-3.5 left-3.5 rounded-lg bg-[#0b101d]/85 px-3.5 py-2 backdrop-blur'
          style={{ border: `1px solid color-mix(in srgb, ${accent} 30%, transparent)` }}
        >
          <div className='font-bold text-[10px] tracking-[0.12em]' style={{ color: accent }}>
            A2UI · GEO PROJECTION
          </div>
          <div className='font-bold text-[13px] text-white'>{title}</div>
        </div>

        <button
          type='button'
          aria-label='Reset pan'
          onClick={() => {
            setPanLon(0)
            setPanY(0)
          }}
          className='absolute top-3.5 right-3.5 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-[#0b101d]/85 px-2.5 py-1.5 font-semibold text-[10px] text-white/80 backdrop-blur hover:text-white'
        >
          <RotateCcw className='size-3' />
          Reset
        </button>

        {selectedNode ? (
          <div className='absolute right-3.5 bottom-3.5 rounded-lg border border-white/15 bg-[#0b101d]/90 px-3 py-1.5 text-[11px] text-slate-200 backdrop-blur'>
            <span className='font-bold' style={{ color: accent }}>
              {selectedNode.name}
            </span>
            {selectedNode.value ? ` · ${selectedNode.value}` : ''} ({selectedNode.lat.toFixed(1)}°,{' '}
            {selectedNode.lon.toFixed(1)}°)
          </div>
        ) : null}
      </div>
    </div>
  )
}
