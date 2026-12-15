'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  optNum,
  pick,
  text,
} from '../shared'

const VIEW_W = 300
const VIEW_H = 264
const CX = VIEW_W / 2
const CY = 132
const R = 84
const OUTER = R + 22

function polar(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  }
}

function polygonPoints(values: number[], n: number, radius: number): string {
  return Array.from({ length: n }, (_, i) => {
    const v = clamp(values[i] ?? 0, 0, 100)
    const p = polar(i * (360 / n), (radius * v) / 100)
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`
  }).join(' ')
}

export default function SkillRadar({ props }: AtomProps<'skill_radar'>) {
  const title = text(props.title, 'Skill Profile')
  const accent = color(props.accent)
  const skills = itemsOf(props, 'skills', 'items')
  const [hovered, setHovered] = useState<number | null>(null)

  if (!skills.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No skills provided for radar chart.</EmptyNote>
      </AtomCard>
    )
  }

  const n = Math.max(skills.length, 3)
  const currentVals = skills.map((s) => clamp(optNum(s.value ?? s.score ?? s.percent) ?? 0, 0, 100))
  const beforeVals = skills.map((s) => optNum(s.before))
  const hasBefore = beforeVals.some((v) => v !== undefined)
  const beforeNums = beforeVals.map((v) => clamp(v ?? 0, 0, 100))

  const rings = [0.25, 0.5, 0.75, 1]
  const activeSkill = hovered !== null && hovered < skills.length ? skills[hovered] : null
  const activeCurrent = hovered !== null ? currentVals[hovered] : undefined
  const activeBefore = hovered !== null ? beforeVals[hovered] : undefined

  return (
    <AtomCard
      title={title}
      actions={
        activeSkill ? (
          <span className='font-mono font-semibold text-[12px] text-[var(--aurora-accent)]'>
            {pick(activeSkill, 'label', 'name')}: {Math.round(activeCurrent ?? 0)}%
            {activeBefore !== undefined ? ` (was ${Math.round(activeBefore)}%)` : ''}
          </span>
        ) : undefined
      }
    >
      <div className='flex flex-col items-center'>
        <svg
          role='img'
          aria-label={`${title} radar chart`}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className='h-auto w-full max-w-[320px]'
        >
          {rings.map((ratio, rIdx) => {
            const pts = Array.from({ length: n }, (_, k) => {
              const p = polar(k * (360 / n), R * ratio)
              return `${p.x.toFixed(2)},${p.y.toFixed(2)}`
            }).join(' ')
            return (
              <polygon
                key={rIdx}
                points={pts}
                fill='none'
                stroke='var(--aurora-line2)'
                strokeWidth='1'
              />
            )
          })}

          {Array.from({ length: n }, (_, i) => {
            const angle = i * (360 / n)
            const op = polar(angle, R)
            return (
              <line
                key={i}
                x1={CX}
                y1={CY}
                x2={op.x.toFixed(2)}
                y2={op.y.toFixed(2)}
                stroke='var(--aurora-line)'
                strokeWidth='1'
              />
            )
          })}

          {hasBefore ? (
            <polygon
              points={polygonPoints(beforeNums, n, R)}
              fill='var(--aurora-glass2)'
              stroke='var(--aurora-text3)'
              strokeWidth='1.5'
              strokeDasharray='4 3'
            />
          ) : null}

          <polygon
            points={polygonPoints(currentVals, n, R)}
            fill={`color-mix(in srgb, ${accent} 18%, transparent)`}
            stroke={accent}
            strokeWidth='2'
          />

          {skills.map((skill, i) => {
            const angle = i * (360 / n)
            const v = currentVals[i] ?? 0
            const dp = polar(angle, (R * v) / 100)
            const lp = polar(angle, OUTER)
            const anchor = lp.x > CX + 8 ? 'start' : lp.x < CX - 8 ? 'end' : 'middle'
            const label = pick(skill, 'label', 'name') || `Skill ${i + 1}`
            const isHovered = hovered === i

            return (
              <g
                key={i}
                className='cursor-pointer'
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <circle
                  cx={dp.x.toFixed(2)}
                  cy={dp.y.toFixed(2)}
                  r={isHovered ? 5 : 3.5}
                  fill={accent}
                  stroke='var(--aurora-panel)'
                  strokeWidth='1.5'
                >
                  <title>{`${label}: ${Math.round(v)}%`}</title>
                </circle>
                <text
                  x={lp.x.toFixed(2)}
                  y={(lp.y + 3.5).toFixed(2)}
                  textAnchor={anchor}
                  fill={isHovered ? 'var(--aurora-text)' : 'var(--aurora-text2)'}
                  fontSize='10'
                  fontWeight={isHovered ? 700 : 500}
                >
                  {label}
                </text>
              </g>
            )
          })}
        </svg>

        {hasBefore ? (
          <div className='mt-2 flex items-center justify-center gap-5 text-[12px] text-[var(--aurora-text2)]'>
            <span className='inline-flex items-center gap-1.5'>
              <span className='inline-block w-4 border-[var(--aurora-text3)] border-t-2 border-dashed' />
              Before
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <span
                className='inline-block h-0.5 w-4 rounded-full'
                style={{ background: accent }}
              />
              Now
            </span>
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
