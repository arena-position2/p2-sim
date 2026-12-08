'use client'

import { useMemo } from 'react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  MotionStyles,
  num,
  text,
} from '../shared'

interface Actor {
  id: string
  label: string
}

type FlatRow =
  | {
      kind: 'message'
      fromIdx: number
      toIdx: number
      fromLabel: string
      toLabel: string
      text: string
      dashed: boolean
      num?: number
      step: number
    }
  | {
      kind: 'note'
      text: string
      loIdx: number
      hiIdx: number
      fullWidth: boolean
      step: number
    }
  | {
      kind: 'frame_start'
      frame: string
      label: string
      depth: number
    }
  | {
      kind: 'frame_else'
      label: string
      depth: number
    }
  | {
      kind: 'frame_end'
      depth: number
    }

export default function SequenceDiagram({ props }: AtomProps<'sequence_diagram'>) {
  const accent = color(props.accent, 'var(--aurora-accent)')
  const autonumber = bool(props.autonumber, false)
  const animate = bool(props.animate, false)
  const rawStep = num(props.animate_step_ms, 600)
  const stepMs = rawStep >= 100 && rawStep <= 2000 ? Math.round(rawStep) : 600

  const { actors, rows, stepCount } = useMemo(() => {
    const rawActors = list(props.actors)
    const actorList: Actor[] = rawActors
      .map((a) => {
        if (isRec(a)) {
          const lbl = text(a.label ?? a.name ?? a.id)
          const id = text(a.id ?? a.name ?? lbl)
          return id || lbl ? { id: id || lbl, label: lbl || id } : null
        }
        const s = text(a)
        return s ? { id: s, label: s } : null
      })
      .filter((a): a is Actor => a !== null)

    const indexBy = new Map<string, number>()
    actorList.forEach((a, i) => {
      if (!indexBy.has(a.id)) indexBy.set(a.id, i)
      if (!indexBy.has(a.label)) indexBy.set(a.label, i)
    })

    const idxOf = (name: string) => indexBy.get(name) ?? 0
    const labelOf = (name: string) => {
      const idx = indexBy.get(name)
      return idx !== undefined ? actorList[idx].label : name
    }

    const flat: FlatRow[] = []
    let msgNum = 0
    let step = 0

    const walk = (items: unknown[], depth: number) => {
      for (const raw of items) {
        if (!isRec(raw)) continue
        if (raw.frame) {
          flat.push({
            kind: 'frame_start',
            frame: text(raw.frame, 'group'),
            label: text(raw.label),
            depth,
          })
          walk(list(raw.messages), depth + 1)
          for (const br of list(raw.else).filter(isRec)) {
            flat.push({ kind: 'frame_else', label: text(br.label), depth })
            walk(list(br.messages), depth + 1)
          }
          flat.push({ kind: 'frame_end', depth })
        } else if (raw.note) {
          const over = raw.over
          if (over !== undefined && over !== null && over !== '') {
            const targets = Array.isArray(over) ? over.map((x) => text(x)) : [text(over)]
            const idxs = targets.map(idxOf)
            flat.push({
              kind: 'note',
              text: text(raw.text),
              loIdx: Math.min(...idxs),
              hiIdx: Math.max(...idxs),
              fullWidth: false,
              step: step++,
            })
          } else {
            flat.push({
              kind: 'note',
              text: text(raw.text),
              loIdx: 0,
              hiIdx: Math.max(0, actorList.length - 1),
              fullWidth: true,
              step: step++,
            })
          }
        } else {
          const from = text(raw.from)
          const to = text(raw.to)
          const dashed =
            text(raw.kind) === 'return' || bool(raw.reply, false) || bool(raw.dashed, false)
          msgNum += 1
          flat.push({
            kind: 'message',
            fromIdx: idxOf(from),
            toIdx: idxOf(to),
            fromLabel: labelOf(from),
            toLabel: labelOf(to),
            text: text(raw.text),
            dashed,
            num: autonumber ? msgNum : undefined,
            step: step++,
          })
        }
      }
    }

    walk(list(props.messages), 0)
    return { actors: actorList, rows: flat, stepCount: step }
  }, [props.actors, props.messages, autonumber])

  if (!actors.length) {
    return (
      <AtomCard>
        <EmptyNote>A sequence diagram needs at least one actor.</EmptyNote>
      </AtomCard>
    )
  }

  const n = actors.length
  const colW = 140
  const svgW = Math.max(420, n * colW + 40)
  const laneStep = (svgW - 40) / n
  const cx = (i: number) => 20 + (i + 0.5) * laneStep

  const headerH = 44
  let y = headerH + 16
  const positioned: Array<{ row: FlatRow; y: number; h: number }> = []
  const frameStack: Array<{ startY: number; frame: string; label: string; depth: number }> = []
  const frameBoxes: Array<{ y0: number; y1: number; frame: string; label: string; depth: number }> =
    []
  const elseLines: Array<{ y: number; label: string; depth: number }> = []

  for (const row of rows) {
    if (row.kind === 'frame_start') {
      frameStack.push({ startY: y, frame: row.frame, label: row.label, depth: row.depth })
      y += 28
    } else if (row.kind === 'frame_else') {
      elseLines.push({ y, label: row.label, depth: row.depth })
      y += 24
    } else if (row.kind === 'frame_end') {
      const open = frameStack.pop()
      if (open) {
        frameBoxes.push({
          y0: open.startY,
          y1: y + 6,
          frame: open.frame,
          label: open.label,
          depth: open.depth,
        })
      }
      y += 14
    } else if (row.kind === 'note') {
      positioned.push({ row, y, h: 34 })
      y += 44
    } else {
      const isSelf = row.fromIdx === row.toIdx
      const h = isSelf ? 44 : 42
      positioned.push({ row, y, h })
      y += h + 6
    }
  }

  const svgH = Math.max(140, y + 18)
  const effStep = stepCount > 1 ? Math.min(stepMs, Math.floor(20000 / stepCount)) : stepMs

  return (
    <AtomCard>
      {animate ? <MotionStyles /> : null}
      <div className='w-full overflow-x-auto' data-a2ui-motion={animate ? '' : undefined}>
        <svg
          role='img'
          aria-label={`Sequence diagram with ${actors.map((a) => a.label).join(', ')}`}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className='block h-auto w-full min-w-[320px]'
        >
          {actors.map((actor, i) => {
            const x = cx(i)
            return (
              <g key={actor.id + i}>
                <line
                  x1={x}
                  y1={headerH}
                  x2={x}
                  y2={svgH - 12}
                  stroke='var(--aurora-line2)'
                  strokeWidth='1.2'
                  strokeDasharray='4 4'
                />
                <rect
                  x={x - Math.min(62, laneStep * 0.44)}
                  y={8}
                  width={Math.min(124, laneStep * 0.88)}
                  height={32}
                  rx={8}
                  fill='var(--aurora-panel)'
                  stroke={accent}
                  strokeOpacity={0.55}
                  strokeWidth={1.5}
                />
                <text
                  x={x}
                  y={28}
                  textAnchor='middle'
                  className='fill-[var(--aurora-text)] font-bold text-[12px]'
                >
                  {actor.label.slice(0, 18)}
                </text>
              </g>
            )
          })}

          {frameBoxes.map((fb, idx) => {
            const pad = 10 + fb.depth * 8
            return (
              <g key={`fb-${idx}`}>
                <rect
                  x={pad}
                  y={fb.y0}
                  width={svgW - pad * 2}
                  height={Math.max(24, fb.y1 - fb.y0)}
                  rx={8}
                  fill='var(--aurora-glass2)'
                  fillOpacity={0.35}
                  stroke={accent}
                  strokeOpacity={0.45}
                  strokeWidth={1.2}
                />
                <rect
                  x={pad + 8}
                  y={fb.y0 + 5}
                  width={Math.max(38, fb.frame.length * 7 + 14)}
                  height={16}
                  rx={4}
                  fill={accent}
                />
                <text
                  x={pad + 15}
                  y={fb.y0 + 16}
                  className='fill-white font-bold font-mono text-[9.5px] uppercase'
                >
                  {fb.frame}
                </text>
                {fb.label ? (
                  <text
                    x={pad + Math.max(38, fb.frame.length * 7 + 14) + 16}
                    y={fb.y0 + 16}
                    className='fill-[var(--aurora-text2)] text-[11px]'
                  >
                    {fb.label}
                  </text>
                ) : null}
              </g>
            )
          })}

          {elseLines.map((el, idx) => {
            const pad = 10 + el.depth * 8
            return (
              <g key={`el-${idx}`}>
                <line
                  x1={pad}
                  y1={el.y}
                  x2={svgW - pad}
                  y2={el.y}
                  stroke={accent}
                  strokeOpacity={0.45}
                  strokeDasharray='4 4'
                />
                <text
                  x={pad + 10}
                  y={el.y + 15}
                  className='fill-[var(--aurora-text2)] font-semibold text-[11px]'
                >
                  else {el.label}
                </text>
              </g>
            )
          })}

          {positioned.map((item, idx) => {
            const animStyle = animate
              ? {
                  animation: `a2ui-fade-in 320ms both ease ${item.row.kind === 'message' || item.row.kind === 'note' ? item.row.step * effStep : 0}ms`,
                }
              : undefined

            if (item.row.kind === 'note') {
              const x0 = item.row.fullWidth
                ? 18
                : Math.max(16, cx(item.row.loIdx) - laneStep * 0.42)
              const x1 = item.row.fullWidth
                ? svgW - 18
                : Math.min(svgW - 16, cx(item.row.hiIdx) + laneStep * 0.42)
              return (
                <g key={`r-${idx}`} style={animStyle}>
                  <rect
                    x={x0}
                    y={item.y}
                    width={Math.max(80, x1 - x0)}
                    height={28}
                    rx={6}
                    fill='var(--aurora-inset)'
                    stroke={accent}
                    strokeOpacity={0.45}
                  />
                  <text
                    x={(x0 + x1) / 2}
                    y={item.y + 18}
                    textAnchor='middle'
                    className='fill-[var(--aurora-text2)] text-[11px]'
                  >
                    {item.row.text.slice(0, 64)}
                  </text>
                </g>
              )
            }

            if (item.row.kind === 'message') {
              const xFrom = cx(item.row.fromIdx)
              const xTo = cx(item.row.toIdx)
              const lineY = item.y + 24
              const isSelf = item.row.fromIdx === item.row.toIdx
              const forward = xTo >= xFrom
              const labelX = isSelf ? xFrom + 10 : clamp((xFrom + xTo) / 2, 60, svgW - 60)
              const badge = item.row.num !== undefined ? `${item.row.num}. ` : ''

              return (
                <g key={`r-${idx}`} style={animStyle}>
                  <text
                    x={labelX}
                    y={item.y + 13}
                    textAnchor={isSelf ? 'start' : 'middle'}
                    className='fill-[var(--aurora-text)] font-medium text-[11.5px]'
                  >
                    {`${badge}${item.row.text}`.slice(0, 60)}
                  </text>
                  {isSelf ? (
                    <>
                      <path
                        d={`M${xFrom},${lineY} L${xFrom + 36},${lineY} L${xFrom + 36},${lineY + 14} L${xFrom + 6},${lineY + 14}`}
                        fill='none'
                        stroke={accent}
                        strokeWidth={1.6}
                        strokeDasharray={item.row.dashed ? '5 4' : undefined}
                      />
                      <polygon
                        points={`${xFrom},${lineY + 14} ${xFrom + 8},${lineY + 10} ${xFrom + 8},${lineY + 18}`}
                        fill={accent}
                      />
                    </>
                  ) : (
                    <>
                      <circle cx={xFrom} cy={lineY} r={3} fill={accent} />
                      <line
                        x1={xFrom}
                        y1={lineY}
                        x2={forward ? xTo - 6 : xTo + 6}
                        y2={lineY}
                        stroke={accent}
                        strokeWidth={1.6}
                        strokeDasharray={item.row.dashed ? '5 4' : undefined}
                      />
                      <polygon
                        points={
                          forward
                            ? `${xTo},${lineY} ${xTo - 8},${lineY - 4} ${xTo - 8},${lineY + 4}`
                            : `${xTo},${lineY} ${xTo + 8},${lineY - 4} ${xTo + 8},${lineY + 4}`
                        }
                        fill={accent}
                      />
                    </>
                  )}
                </g>
              )
            }

            return null
          })}
        </svg>
      </div>
    </AtomCard>
  )
}
