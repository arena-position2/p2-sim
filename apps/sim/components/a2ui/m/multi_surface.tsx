'use client'

import { useState } from 'react'
import { CloudRain, Flame, Globe, Monitor, Smartphone, Sun, Watch, Wind } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  isRec,
  list,
  num,
  Pill,
  pick,
  rec,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

interface SurfaceNode {
  id: string
  type: string
  label: string
  temp: string
  value: string
  intensity: number
  x: number
  y: number
  surface: string
}

const TYPE_COLOR: Record<string, string> = {
  storm: '#ef4444',
  rain: '#3b82f6',
  sun: '#f59e0b',
  clear: '#10b981',
  wind: '#06b6d4',
  cloud: '#94a3b8',
  heat: '#f97316',
}

function NodeIcon({ type, color }: { type: string; color: string }) {
  const cls = 'size-4 shrink-0'
  const style = { color }
  if (type === 'rain' || type === 'storm') return <CloudRain className={cls} style={style} />
  if (type === 'sun' || type === 'clear') return <Sun className={cls} style={style} />
  if (type === 'wind') return <Wind className={cls} style={style} />
  if (type === 'heat') return <Flame className={cls} style={style} />
  return <Globe className={cls} style={style} />
}

export default function MultiSurface({ props, children }: AtomProps<'multi_surface'>) {
  const raw = rec(props)
  const title = text(props.title) || 'Multi-Surface Engine'

  const nodes: SurfaceNode[] = list(props.nodes)
    .filter(isRec)
    .map((n, idx) => {
      const coords = isRec(n.coords) ? n.coords : {}
      const defaultX = 160 + ((idx * 220) % 520)
      const defaultY = 120 + (idx % 2) * 150
      const typeKey = text(n.type, 'clear').toLowerCase()
      return {
        id: text(n.id) || `node-${idx + 1}`,
        type: typeKey,
        label: pick(n, 'label', 'name', 'title') || `Node ${idx + 1}`,
        temp: text(n.temp),
        value: pick(n, 'value', 'surface', 'status'),
        intensity: clamp(num(n.intensity, 50), 0, 100),
        x: clamp(num(coords.x, defaultX), 40, 760),
        y: clamp(num(coords.y, defaultY), 40, 340),
        surface: text(n.surface),
      }
    })

  const highestIntensity = nodes.reduce<SurfaceNode | null>(
    (best, n) => (!best || n.intensity > best.intensity ? n : best),
    null
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const focal = nodes.find((n) => n.id === selectedId) ?? highestIntensity

  const extraBlocks = hasBlocks(raw.blocks) ? raw.blocks : null

  return (
    <AtomCard
      eyebrow='Synchronized Surfaces'
      title={title}
      actions={nodes.length ? <Pill tone='accent'>{nodes.length} nodes</Pill> : undefined}
      bodyClassName='flex flex-col gap-4'
    >
      {!nodes.length && !extraBlocks && !children ? (
        <EmptyNote>No surface nodes provided.</EmptyNote>
      ) : null}

      {nodes.length > 0 ? (
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr_0.9fr]'>
          {/* Desktop spatial map surface */}
          <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#07101e]'>
            <div className='flex items-center gap-2 border-slate-800 border-b px-3 py-2 font-semibold text-[11px] text-slate-400 uppercase tracking-[0.08em]'>
              <Monitor className='size-3.5 text-sky-400' />
              <span>Desktop Spatial Map</span>
            </div>
            <div className='relative aspect-[2/1] w-full'>
              <svg
                viewBox='0 0 800 400'
                className='block size-full'
                role='img'
                aria-label={`${title} spatial map`}
              >
                <defs>
                  <pattern id='ms-grid' width='40' height='40' patternUnits='userSpaceOnUse'>
                    <path d='M 40 0 L 0 0 0 40' fill='none' stroke='#132238' strokeWidth='1' />
                  </pattern>
                </defs>
                <rect width='800' height='400' fill='url(#ms-grid)' />
                {nodes.slice(0, -1).map((na, ci) => {
                  const nb = nodes[ci + 1]
                  return (
                    <line
                      key={`${na.id}-${nb.id}`}
                      x1={na.x}
                      y1={na.y}
                      x2={nb.x}
                      y2={nb.y}
                      stroke='#1e3a5f'
                      strokeWidth='1.5'
                      strokeDasharray='5 5'
                    />
                  )
                })}
                {nodes.map((n) => {
                  const c = TYPE_COLOR[n.type] ?? '#38bdf8'
                  const pct = clamp(n.intensity / 100, 0, 1)
                  const ar = 18
                  const aang = pct * Math.PI * 2 - Math.PI / 2
                  const ax = ar * Math.cos(aang)
                  const ay = ar * Math.sin(aang)
                  const isFocused = focal?.id === n.id
                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y})`}
                      onClick={() => setSelectedId(n.id)}
                      className='cursor-pointer'
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r={isFocused ? 24 : 18}
                        fill='none'
                        stroke={c}
                        strokeWidth='1'
                        opacity={isFocused ? 0.55 : 0.25}
                      />
                      <circle cx={0} cy={0} r={12} fill={`${c}22`} stroke={c} strokeWidth='1.5' />
                      <circle cx={0} cy={0} r={5} fill={c} />
                      {pct > 0.01 ? (
                        <path
                          d={`M 0 ${-ar} A ${ar} ${ar} 0 ${pct > 0.5 ? 1 : 0} 1 ${ax.toFixed(2)} ${ay.toFixed(2)}`}
                          fill='none'
                          stroke={c}
                          strokeWidth='2.5'
                          strokeLinecap='round'
                        />
                      ) : null}
                      <rect
                        x={-52}
                        y={20}
                        width={104}
                        height={38}
                        rx={5}
                        fill='#08111e'
                        stroke={isFocused ? c : `${c}55`}
                        strokeWidth={isFocused ? 1.5 : 1}
                      />
                      <text
                        x={0}
                        y={34}
                        textAnchor='middle'
                        fill={c}
                        fontSize='10'
                        fontFamily='monospace'
                        fontWeight='700'
                      >
                        {n.label.slice(0, 14)}
                      </text>
                      <text
                        x={0}
                        y={50}
                        textAnchor='middle'
                        fill='#e2e8f0'
                        fontSize='11'
                        fontFamily='system-ui'
                      >
                        {[n.temp, n.value].filter(Boolean).join(' · ').slice(0, 16)}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          {/* Mobile phone frame */}
          <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'>
            <div className='flex items-center gap-2 border-[var(--aurora-line)] border-b px-3 py-2 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
              <Smartphone className='size-3.5 text-[var(--aurora-accent)]' />
              <span>Mobile Feed</span>
            </div>
            <div className='flex flex-1 flex-col gap-2 p-3'>
              {nodes.map((n) => {
                const c = TYPE_COLOR[n.type] ?? '#38bdf8'
                const isFocused = focal?.id === n.id
                return (
                  <button
                    key={n.id}
                    type='button'
                    aria-current={isFocused ? 'true' : undefined}
                    onClick={() => setSelectedId(n.id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                      isFocused
                        ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                        : 'border-[var(--aurora-line)] bg-[var(--aurora-panel)] hover:bg-[var(--aurora-inset)]'
                    }`}
                  >
                    <span
                      className='flex size-8 shrink-0 items-center justify-center rounded-lg'
                      style={{ background: `${c}22` }}
                    >
                      <NodeIcon type={n.type} color={c} />
                    </span>
                    <div className='min-w-0 flex-1'>
                      <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                        {n.label}
                      </div>
                      {n.value ? (
                        <div className='truncate text-[11px] text-[var(--aurora-text3)]'>
                          {n.value}
                        </div>
                      ) : null}
                      <div className='mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'>
                        <div
                          className='h-full rounded-full'
                          style={{ width: `${n.intensity}%`, background: c }}
                        />
                      </div>
                    </div>
                    {n.temp ? (
                      <span className='shrink-0 font-mono font-semibold text-[13px] text-[var(--aurora-text)]'>
                        {n.temp}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Watch / IoT circular focus face */}
          <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[#07101e]'>
            <div className='flex items-center gap-2 border-slate-800 border-b px-3 py-2 font-semibold text-[11px] text-slate-400 uppercase tracking-[0.08em]'>
              <Watch className='size-3.5 text-amber-400' />
              <span>Watch / IoT</span>
            </div>
            {focal ? (
              <div className='flex flex-1 flex-col items-center justify-center gap-3 p-3'>
                {(() => {
                  const fc = TYPE_COLOR[focal.type] ?? '#f59e0b'
                  const pct = clamp(focal.intensity / 100, 0, 1)
                  const cx = 89
                  const cy = 89
                  const OR = 82
                  const IR = 64
                  const ar = OR - 6
                  const aang = pct * Math.PI * 2
                  const eax = cx + ar * Math.sin(aang)
                  const eay = cy - ar * Math.cos(aang)
                  return (
                    <svg
                      viewBox='0 0 178 178'
                      className='size-40 shrink-0'
                      role='img'
                      aria-label={`Watch focus: ${focal.label}`}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={OR + 3}
                        fill='none'
                        stroke='#1e293b'
                        strokeWidth='4'
                      />
                      <circle cx={cx} cy={cy} r={OR} fill='#050810' />
                      {Array.from({ length: 12 }, (_, ti) => {
                        const ta = (ti * Math.PI) / 6
                        const major = ti % 3 === 0
                        const tr1 = OR - 1
                        const tr2 = OR - (major ? 10 : 6)
                        return (
                          <line
                            key={ti}
                            x1={(cx + tr1 * Math.sin(ta)).toFixed(1)}
                            y1={(cy - tr1 * Math.cos(ta)).toFixed(1)}
                            x2={(cx + tr2 * Math.sin(ta)).toFixed(1)}
                            y2={(cy - tr2 * Math.cos(ta)).toFixed(1)}
                            stroke={major ? '#475569' : '#1e293b'}
                            strokeWidth={major ? 2 : 1}
                            strokeLinecap='round'
                          />
                        )
                      })}
                      {pct > 0.01 ? (
                        <path
                          d={`M ${cx} ${cy - ar} A ${ar} ${ar} 0 ${pct > 0.5 ? 1 : 0} 1 ${eax.toFixed(2)} ${eay.toFixed(2)}`}
                          fill='none'
                          stroke={fc}
                          strokeWidth='5'
                          strokeLinecap='round'
                        />
                      ) : null}
                      <circle cx={cx} cy={cy} r={IR} fill='#07101e' />
                      <text
                        x={cx}
                        y={cy - 24}
                        textAnchor='middle'
                        fill='#94a3b8'
                        fontSize='9'
                        fontFamily='monospace'
                        fontWeight='700'
                      >
                        {focal.label.toUpperCase().slice(0, 12)}
                      </text>
                      <text
                        x={cx}
                        y={cy + 8}
                        textAnchor='middle'
                        fill='#f8fafc'
                        fontSize='24'
                        fontFamily='system-ui'
                        fontWeight='300'
                      >
                        {focal.temp || `${Math.round(focal.intensity)}%`}
                      </text>
                      <text
                        x={cx}
                        y={cy + 26}
                        textAnchor='middle'
                        fill={fc}
                        fontSize='9'
                        fontFamily='monospace'
                      >
                        {(focal.value || focal.type).slice(0, 14)}
                      </text>
                    </svg>
                  )
                })()}
                <div className='rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-0.5 font-mono text-[10px] text-slate-300'>
                  FOCAL: {focal.label.toUpperCase()} ({Math.round(focal.intensity)}%)
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {extraBlocks ? (
        <div className='flex min-w-0 flex-col gap-3'>
          <AtomBlocks blocks={extraBlocks} />
        </div>
      ) : null}
      {children}
    </AtomCard>
  )
}
