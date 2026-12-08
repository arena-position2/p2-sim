'use client'

import {
  AtomCard,
  type AtomProps,
  animation,
  bool,
  clamp,
  color,
  list,
  MotionStyles,
  num,
  pick,
  rec,
  text,
} from '../shared'

const SAFE_PATH_D = /^[Mm][MmLlHhVvCcSsQqTtAaZz0-9.,+\-\s]{1,2000}$/

const SHAPES: Record<string, { d: string; vw: number; vh: number; len: number }> = {
  arrow: { d: 'M 20 60 L 80 60 L 65 45 M 80 60 L 65 75', vw: 100, vh: 100, len: 110 },
  check: { d: 'M 20 55 L 42 78 L 80 28', vw: 100, vh: 100, len: 80 },
  circle: { d: 'M 50 10 A 40 40 0 1 1 49.9 10', vw: 100, vh: 100, len: 252 },
  zigzag: { d: 'M 10 50 L 30 20 L 50 50 L 70 20 L 90 50', vw: 100, vh: 70, len: 140 },
  infinity: {
    d: 'M 35 50 C 35 30 10 30 10 50 C 10 70 35 70 50 50 C 65 30 90 30 90 50 C 90 70 65 70 50 50',
    vw: 100,
    vh: 100,
    len: 200,
  },
}

const TREE_SEGMENTS: Array<[string, number, number]> = [
  ['M 100 220 L 100 155', 65, 4],
  ['M 100 185 L 58 148', 55, 3],
  ['M 100 185 L 142 148', 55, 3],
  ['M 100 155 L 100 108', 47, 3],
  ['M 100 130 L 48 92', 60, 2.5],
  ['M 100 130 L 152 92', 60, 2.5],
  ['M 48 92 L 22 62', 38, 2],
  ['M 48 92 L 62 58', 36, 2],
  ['M 152 92 L 138 58', 36, 2],
  ['M 152 92 L 178 62', 38, 2],
  ['M 100 108 L 72 72', 44, 2],
  ['M 100 108 L 128 72', 44, 2],
  ['M 100 108 L 100 68', 40, 2],
  ['M 100 68 L 84 44', 28, 1.5],
  ['M 100 68 L 116 44', 28, 1.5],
  ['M 72 72 L 58 50', 27, 1.5],
  ['M 128 72 L 142 50', 27, 1.5],
]

const REDUCED_MOTION_CSS = `
@media (prefers-reduced-motion: reduce) {
  [data-a2ui-svg-draw] { stroke-dashoffset: 0 !important; opacity: 1 !important; }
}
`

export default function SvgPathDraw({ props }: AtomProps<'svg_path_draw'>) {
  const raw = rec(props)
  const stroke = color(props.color, 'var(--aurora-accent)')
  const strokeWidth = clamp(num(props.width, 3), 1, 12)
  const durationMs = Math.round(clamp(num(props.duration, 1.5), 0.2, 15) * 1000)
  const label = pick(raw, 'label', 'title')
  const drawText = text(raw.text).trim()
  const customPathRaw = text(raw.path).trim()
  const safeCustomPath = SAFE_PATH_D.test(customPathRaw) ? customPathRaw : ''
  const shapeKey = text(props.shape, 'arrow').trim().toLowerCase()

  let content: React.ReactNode

  if (safeCustomPath) {
    content = (
      <svg
        role='img'
        aria-label={label || 'Animated SVG path'}
        viewBox='0 0 400 80'
        className='h-24 w-full max-w-[400px]'
        fill='none'
      >
        <path
          data-a2ui-svg-draw
          d={safeCustomPath}
          pathLength={1000}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeDasharray={1000}
          strokeDashoffset={1000}
          style={{ animation: animation('a2ui-draw', durationMs, 150, 'forwards ease-out') }}
        />
      </svg>
    )
  } else if (drawText) {
    const fontSize = clamp(Math.floor(num(raw.font_size, 48)), 16, 96)
    const letterByLetter = bool(raw.letter_by_letter, false)
    const charW = fontSize * 0.62
    const vw = Math.max(drawText.length * charW + fontSize * 0.4, 200)
    const vh = fontSize * 1.6
    const y = fontSize * 1.1

    if (letterByLetter) {
      const chars = [...drawText.slice(0, 40)]
      const perCharMs = Math.max(80, Math.round(durationMs / Math.max(chars.length, 1)))
      const charLen = Math.round(fontSize * 2.8)
      content = (
        <svg
          role='img'
          aria-label={label || drawText}
          viewBox={`0 0 ${Math.round(vw)} ${Math.round(vh)}`}
          className='w-full'
          style={{ maxWidth: Math.round(vw) }}
        >
          {chars.map((ch, i) => (
            <text
              key={i}
              data-a2ui-svg-draw
              x={fontSize * 0.2 + i * charW + charW / 2}
              y={y}
              textAnchor='middle'
              fontSize={fontSize}
              fontWeight='800'
              fontFamily='ui-monospace, SFMono-Regular, Menlo, monospace'
              fill='none'
              stroke={stroke}
              strokeWidth={1.5}
              strokeDasharray={charLen}
              strokeDashoffset={charLen}
              style={{
                animation: animation('a2ui-draw', perCharMs, i * perCharMs, 'forwards ease-out'),
              }}
            >
              {ch}
            </text>
          ))}
        </svg>
      )
    } else {
      const totalLen = Math.round(drawText.length * fontSize * 0.85)
      content = (
        <svg
          role='img'
          aria-label={label || drawText}
          viewBox={`0 0 ${Math.round(vw)} ${Math.round(vh)}`}
          className='w-full'
          style={{ maxWidth: Math.round(vw) }}
        >
          <text
            data-a2ui-svg-draw
            x={vw / 2}
            y={y}
            textAnchor='middle'
            fontSize={fontSize}
            fontWeight='800'
            fontFamily='ui-monospace, SFMono-Regular, Menlo, monospace'
            fill='none'
            stroke={stroke}
            strokeWidth={1.5}
            strokeDasharray={totalLen}
            strokeDashoffset={totalLen}
            style={{ animation: animation('a2ui-draw', durationMs, 0, 'forwards ease-out') }}
          >
            {drawText}
          </text>
        </svg>
      )
    }
  } else if (shapeKey === 'tree') {
    const totalLen = TREE_SEGMENTS.reduce((sum, s) => sum + s[1], 0)
    let acc = 0
    content = (
      <svg
        role='img'
        aria-label={label || 'Tree path drawing'}
        viewBox='0 0 200 230'
        className='h-56 w-52'
        fill='none'
      >
        {TREE_SEGMENTS.map(([d, plen, sw], i) => {
          const delayMs = Math.round((acc / totalLen) * durationMs)
          const segMs = Math.max(80, Math.round((plen / totalLen) * durationMs))
          acc += plen
          return (
            <path
              key={i}
              data-a2ui-svg-draw
              d={d}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeDasharray={plen}
              strokeDashoffset={plen}
              style={{ animation: animation('a2ui-draw', segMs, delayMs, 'forwards ease-out') }}
            />
          )
        })}
      </svg>
    )
  } else if (shapeKey === 'neural_net') {
    const rawLayers = list(raw.layers)
      .map((n) => clamp(Math.floor(num(n, 3)), 1, 8))
      .slice(0, 6)
    const layers = rawLayers.length >= 2 ? rawLayers : [3, 5, 5, 2]
    const r = clamp(num(raw.node_radius, 11), 6, 18)
    const edgeColor = color(raw.edge_color, 'var(--aurora-line2)')
    const vw = 400
    const vh = 280
    const circ = Math.ceil(2 * Math.PI * r)
    const xs = layers.map((_, i) => (vw * (i + 1)) / (layers.length + 1))
    const nodes: Array<{ layer: number; x: number; y: number }> = []
    layers.forEach((count, li) => {
      for (let ni = 0; ni < count; ni += 1) {
        nodes.push({ layer: li, x: xs[li], y: (vh * (ni + 1)) / (count + 1) })
      }
    })
    const edges: Array<{
      fx: number
      fy: number
      tx: number
      ty: number
      len: number
      layer: number
    }> = []
    for (let li = 0; li < layers.length - 1; li += 1) {
      const fromN = nodes.filter((n) => n.layer === li)
      const toN = nodes.filter((n) => n.layer === li + 1)
      for (const f of fromN) {
        for (const t of toN) {
          edges.push({
            fx: f.x,
            fy: f.y,
            tx: t.x,
            ty: t.y,
            len: Math.ceil(Math.hypot(t.x - f.x, t.y - f.y)),
            layer: li,
          })
        }
      }
    }
    const layerPalette = [stroke, 'var(--aurora-c2)', 'var(--aurora-c3)', 'var(--aurora-done)']
    const nodePhase = Math.round(durationMs * 0.35)
    const edgePhase = Math.round(durationMs * 0.65)

    content = (
      <svg
        role='img'
        aria-label={label || 'Neural network drawing'}
        viewBox={`0 0 ${vw} ${vh}`}
        className='w-full max-w-[400px]'
      >
        {edges.map((e, i) => (
          <line
            key={`e-${i}`}
            data-a2ui-svg-draw
            x1={e.fx}
            y1={e.fy}
            x2={e.tx}
            y2={e.ty}
            stroke={edgeColor}
            strokeWidth={1.2}
            strokeOpacity={0.55}
            strokeDasharray={e.len}
            strokeDashoffset={e.len}
            style={{
              animation: animation(
                'a2ui-draw',
                Math.max(120, Math.round(edgePhase / Math.max(layers.length - 1, 1))),
                nodePhase + Math.round((edgePhase * e.layer) / Math.max(layers.length - 1, 1)),
                'forwards ease-out'
              ),
            }}
          />
        ))}
        {nodes.map((n, i) => (
          <circle
            key={`n-${i}`}
            data-a2ui-svg-draw
            cx={n.x}
            cy={n.y}
            r={r}
            fill='var(--aurora-panel)'
            stroke={layerPalette[n.layer % layerPalette.length]}
            strokeWidth={2}
            strokeDasharray={circ}
            strokeDashoffset={circ}
            style={{
              animation: animation(
                'a2ui-draw',
                Math.max(150, Math.round(nodePhase / Math.max(nodes.length, 1)) + 150),
                Math.round((nodePhase * i) / Math.max(nodes.length, 1)),
                'forwards ease-out'
              ),
            }}
          />
        ))}
      </svg>
    )
  } else {
    const preset = SHAPES[shapeKey] ?? SHAPES.arrow
    content = (
      <svg
        role='img'
        aria-label={label || `${shapeKey} path drawing`}
        viewBox={`0 0 ${preset.vw} ${preset.vh}`}
        className='size-36'
        fill='none'
      >
        <path
          data-a2ui-svg-draw
          d={preset.d}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap='round'
          strokeLinejoin='round'
          strokeDasharray={preset.len}
          strokeDashoffset={preset.len}
          style={{ animation: animation('a2ui-draw', durationMs, 0, 'forwards ease-out') }}
        />
      </svg>
    )
  }

  return (
    <AtomCard bodyClassName='flex flex-col items-center gap-2'>
      <MotionStyles />
      <style href='a2ui-svg_path_draw' precedence='default'>
        {REDUCED_MOTION_CSS}
      </style>
      <div data-a2ui-motion className='flex w-full justify-center overflow-x-auto py-1'>
        {content}
      </div>
      {label ? (
        <div className='text-center font-medium text-[12px] text-[var(--aurora-text2)]'>
          {label}
        </div>
      ) : null}
    </AtomCard>
  )
}
