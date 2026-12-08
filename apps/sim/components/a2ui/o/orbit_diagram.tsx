'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  itemsOf,
  MotionStyles,
  num,
  pick,
  seriesColor,
  text,
} from '../shared'

const ORBIT_DIAGRAM_CSS = `
@keyframes a2ui-orbit_diagram-dash {
  to {
    stroke-dashoffset: -24;
  }
}
`

export default function OrbitDiagram({ props, emit }: AtomProps<'orbit_diagram'>) {
  const center = text(props.center, 'Core')
  const nodes = itemsOf(props, 'nodes')
  const accent = color(props.color)
  const speed = clamp(num(props.speed, 10), 1, 60)
  const [selected, setSelected] = useState<number | null>(null)

  const size = 280
  const cx = size / 2
  const cy = size / 2
  const radius = 94
  const count = Math.max(nodes.length, 1)

  const positioned = nodes.slice(0, 16).map((node, index) => {
    const angle = (index / count) * 2 * Math.PI - Math.PI / 2
    const x = cx + Math.cos(angle) * radius
    const y = cy + Math.sin(angle) * radius
    const label = pick(node, 'label', 'text', 'name', 'title') || `Node ${index + 1}`
    const nodeColor = text(node.color)
      ? color(node.color, accent)
      : nodes.length > 1
        ? seriesColor(index)
        : accent
    return { x, y, label, nodeColor, index }
  })

  return (
    <AtomCard bodyClassName='flex flex-col items-center'>
      <div data-a2ui-motion className='relative mx-auto aspect-square w-full max-w-[290px]'>
        <MotionStyles />
        <style href='a2ui-orbit_diagram' precedence='default'>
          {ORBIT_DIAGRAM_CSS}
        </style>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className='h-full w-full'
          role='img'
          aria-label={`Orbit diagram centered on ${center}`}
        >
          {positioned.map((node) => (
            <line
              key={node.index}
              x1={cx}
              y1={cy}
              x2={node.x}
              y2={node.y}
              stroke={selected === node.index ? node.nodeColor : accent}
              strokeWidth={selected === node.index ? 2 : 1}
              opacity={selected === node.index ? 0.65 : 0.22}
            />
          ))}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill='none'
            stroke={accent}
            strokeWidth={1.5}
            strokeDasharray='5 7'
            opacity={0.45}
            style={{
              animation: `a2ui-orbit_diagram-dash ${(speed / 4).toFixed(2)}s linear infinite`,
            }}
          />
        </svg>

        {positioned.map((node) => {
          const isSelected = selected === node.index
          return (
            <button
              key={node.index}
              type='button'
              onClick={() => {
                setSelected(isSelected ? null : node.index)
                emit('select')
              }}
              className='-translate-x-1/2 -translate-y-1/2 absolute cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 font-bold text-[11px] text-white shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={{
                left: `${(node.x / size) * 100}%`,
                top: `${(node.y / size) * 100}%`,
                background: node.nodeColor,
                transform: isSelected
                  ? 'translate(-50%, -50%) scale(1.1)'
                  : 'translate(-50%, -50%)',
              }}
            >
              {node.label}
            </button>
          )
        })}

        <div
          className='-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute top-1/2 left-1/2 flex size-[72px] items-center justify-center rounded-full px-2 text-center font-bold text-[12px] text-white leading-tight'
          style={{
            background: accent,
            boxShadow: `0 6px 24px color-mix(in srgb, ${accent} 45%, transparent)`,
          }}
        >
          <span className='line-clamp-3'>{center}</span>
        </div>
      </div>
    </AtomCard>
  )
}
