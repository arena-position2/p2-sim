'use client'

import { AtomCard, type AtomProps, clamp, color, Muted, num, pick, text } from '../shared'

function shadeHex(hex: string, delta: number): string {
  const clean = hex.trim()
  const match = clean.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!match) return hex
  const raw = match[1]
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : raw
  const r = clamp(Number.parseInt(full.slice(0, 2), 16) + delta, 0, 255)
  const g = clamp(Number.parseInt(full.slice(2, 4), 16) + delta, 0, 255)
  const b = clamp(Number.parseInt(full.slice(4, 6), 16) + delta, 0, 255)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export default function MasonryElevation({ props }: AtomProps<'masonry_elevation'>) {
  const widthMm = Math.max(1, num(props.width_mm, 3600))
  const heightMm = Math.max(1, num(props.height_mm, 1800))
  const unitLMm = Math.max(1, num(props.unit_l_mm, 450))
  const courseHMm = Math.max(1, num(props.course_h_mm, 225))
  const courses = clamp(
    Math.round(num(props.courses, Math.max(1, Math.round(heightMm / courseHMm)))),
    1,
    120
  )
  const pattern = text(props.pattern, 'running').toLowerCase() === 'stack' ? 'stack' : 'running'
  const blockColour = color(props.colour ?? props.color, '#8d9499')
  const label = pick(props, 'label', 'title')
  const statsLine = text(props.stats_line)
  const rawStyle = text(props.render_style, 'flat').toLowerCase()
  const style = rawStyle === 'textured' || rawStyle === 'blueprint' ? rawStyle : 'flat'

  const W = 660
  const H = 360
  const mx = 36
  const top = 28
  const bottom = 328
  const drawW = W - 2 * mx
  const drawH = bottom - top
  const scale = Math.min(drawW / widthMm, drawH / heightMm)
  const unitPx = Math.max(2, unitLMm * scale)
  const coursePx = Math.max(2, courseHMm * scale)
  const wallW = widthMm * scale
  const wallH = Math.min(drawH, courses * coursePx)
  const x0 = mx + (drawW - wallW) / 2
  const gap = clamp(coursePx * 0.08, 1, 2.5)

  const bgFill = style === 'blueprint' ? '#0d1b2a' : 'var(--aurora-inset)'
  const mortarFill = style === 'blueprint' ? '#0d1b2a' : 'var(--aurora-line2)'
  const lineColour = style === 'blueprint' ? '#a8c5e0' : 'var(--aurora-text2)'

  const rects: Array<{
    key: string
    x: number
    y: number
    w: number
    h: number
    rx: number
    fill: string
    stroke?: string
    strokeWidth?: number
  }> = []

  for (let c = 0; c < courses; c += 1) {
    const y = bottom - (c + 1) * coursePx
    if (y + coursePx < top - 2) break
    const offset = pattern === 'running' && c % 2 === 1 ? unitPx / 2 : 0
    let x = x0 - offset
    let blockIdx = 0
    while (x < x0 + wallW - 0.5 && blockIdx < 120) {
      const bx = Math.max(x, x0)
      const bw = Math.min(x + unitPx, x0 + wallW) - bx - gap
      if (bw > 1) {
        let fill = blockColour
        let stroke: string | undefined
        let strokeWidth: number | undefined
        let rx = 1.5

        if (style === 'textured') {
          fill = shadeHex(blockColour, (c + blockIdx) % 2 === 0 ? 10 : -10)
          stroke = shadeHex(blockColour, -22)
          strokeWidth = 0.75
        } else if (style === 'blueprint') {
          fill = 'none'
          stroke = '#5b8fc7'
          strokeWidth = 1
          rx = 0
        }

        rects.push({
          key: `${c}-${blockIdx}`,
          x: bx,
          y: y + gap,
          w: bw,
          h: Math.max(1, coursePx - gap),
          rx,
          fill,
          stroke,
          strokeWidth,
        })
      }
      x += unitPx
      blockIdx += 1
    }
  }

  return (
    <AtomCard
      title={label || undefined}
      subtitle={`${pattern === 'running' ? 'Running bond' : 'Stack bond'} · ${courses} ${courses === 1 ? 'course' : 'courses'}`}
      footer={
        statsLine ? (
          <Muted className='text-center font-mono text-[12px]'>{statsLine}</Muted>
        ) : undefined
      }
    >
      <div className='overflow-hidden rounded-xl border border-[var(--aurora-line)]'>
        <svg
          role='img'
          aria-label={label ? `Masonry elevation: ${label}` : 'Masonry elevation drawing'}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio='xMidYMid meet'
          className='block h-auto w-full'
        >
          <rect width={W} height={H} fill={bgFill} />
          {style !== 'blueprint' ? (
            <rect x={x0} y={bottom - wallH} width={wallW} height={wallH} fill={mortarFill} />
          ) : null}
          {rects.map((r) => (
            <rect
              key={r.key}
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={r.rx}
              fill={r.fill}
              stroke={r.stroke}
              strokeWidth={r.strokeWidth}
            />
          ))}
          <line
            x1={x0 - 10}
            y1={bottom}
            x2={x0 + wallW + 10}
            y2={bottom}
            stroke={lineColour}
            strokeWidth={2}
          />
        </svg>
      </div>
    </AtomCard>
  )
}
