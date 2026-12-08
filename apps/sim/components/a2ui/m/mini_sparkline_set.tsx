'use client'

import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  itemsOf,
  list,
  num,
  pick,
  rec,
  seriesColor,
  text,
} from '../shared'
import { sparkPath } from '../shared/chart'

function formatVal(v: number): string {
  if (!Number.isFinite(v)) return '0'
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v))
  return Number(v.toFixed(2)).toString()
}

export default function MiniSparklineSet({ props }: AtomProps<'mini_sparkline_set'>) {
  const raw = rec(props)
  const items = itemsOf(raw, 'series', 'sparklines', 'items').slice(0, 200)
  const title = text(raw.title)

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No sparklines provided.</EmptyNote>
      </AtomCard>
    )
  }

  const svgW = 96
  const svgH = 30

  return (
    <AtomCard title={title || undefined} bodyClassName='divide-y divide-[var(--aurora-line)]'>
      {items.map((sp, index) => {
        const data = list(sp.data ?? sp.values)
          .slice(0, 200)
          .map((v) => num(v, 0))
        const stroke = color(sp.color ?? sp.accent, seriesColor(index))
        const label = pick(sp, 'label', 'name', 'title') || `Series ${index + 1}`
        const unit = text(sp.unit)
        const last = data.length ? data[data.length - 1] : 0
        const first = data.length ? data[0] : 0
        const delta = data.length > 1 ? last - first : 0
        const path = sparkPath(data, svgW, svgH, 3)
        const lastStr = `${formatVal(last)}${unit ? ` ${unit}` : ''}`

        let endX = svgW / 2
        let endY = svgH / 2
        if (data.length > 1) {
          const minV = Math.min(...data)
          const maxV = Math.max(...data)
          const span = maxV - minV || 1
          endX = svgW - 3
          endY = svgH - 3 - ((last - minV) / span) * (svgH - 6)
        }

        return (
          <div
            key={index}
            className='flex min-w-0 items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0'
          >
            <span className='min-w-0 flex-1 truncate font-medium text-[13px] text-[var(--aurora-text)]'>
              {label}
            </span>
            <svg
              role='img'
              aria-label={`${label}: ${lastStr}`}
              viewBox={`0 0 ${svgW} ${svgH}`}
              width={svgW}
              height={svgH}
              className='shrink-0 overflow-visible'
            >
              {path ? (
                <>
                  <path
                    d={path}
                    fill='none'
                    stroke={stroke}
                    strokeWidth={1.8}
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <circle cx={endX} cy={endY} r={2.5} fill={stroke} />
                </>
              ) : null}
            </svg>
            <div className='flex shrink-0 flex-col items-end'>
              <span
                className='font-mono font-semibold text-[13px] tabular-nums'
                style={{ color: stroke }}
              >
                {lastStr}
              </span>
              {data.length > 1 ? (
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    delta > 0
                      ? 'text-[var(--aurora-done)]'
                      : delta < 0
                        ? 'text-[var(--aurora-bad-text)]'
                        : 'text-[var(--aurora-text3)]'
                  }`}
                >
                  {delta > 0 ? `+${formatVal(delta)}` : formatVal(delta)}
                </span>
              ) : null}
            </div>
          </div>
        )
      })}
    </AtomCard>
  )
}
