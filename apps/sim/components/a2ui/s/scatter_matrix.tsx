'use client'

import { useMemo, useState } from 'react'
import { AtomCard, type AtomProps, bool, EmptyNote, isRec, list, optNum, text } from '../shared'
import { compact, niceTicks } from '../shared/chart'

const MAX_DIMS = 6
const MAX_ROWS = 200

interface ParsedDim {
  label: string
  values: unknown[]
}

function isUsableNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1e12
}

function fmtAxis(v: number): string {
  if (v !== 0 && Math.abs(v) < 1e-4) return v.toExponential(1)
  return compact(v)
}

export default function ScatterMatrix({ props }: AtomProps<'scatter_matrix'>) {
  const title = text(props.title).slice(0, 80)
  const showUpper = bool(props.show_upper, false)
  const version = optNum(props.version)
  const [hoveredCell, setHoveredCell] = useState<[number, number] | null>(null)

  const parsed = useMemo(() => {
    const rawDims = list(props.dimensions)
    const notes: string[] = []
    const dims: ParsedDim[] = []
    let badDims = 0

    for (let i = 0; i < rawDims.length; i += 1) {
      const entry = rawDims[i]
      if (!isRec(entry) || !Array.isArray(entry.values)) {
        badDims += 1
        continue
      }
      if (dims.length >= MAX_DIMS) continue
      const label = (text(entry.label) || `Dimension ${dims.length + 1}`).slice(0, 24)
      dims.push({ label, values: entry.values })
    }

    const beyondDims = Math.max(0, rawDims.length - badDims - MAX_DIMS)
    if (badDims > 0) {
      notes.push(
        `${badDims} invalid dimension ${badDims === 1 ? 'entry was' : 'entries were'} left out.`
      )
    }
    if (beyondDims > 0) {
      notes.push(
        `${beyondDims} dimension${beyondDims === 1 ? '' : 's'} beyond the first ${MAX_DIMS} not drawn.`
      )
    }

    const maxLen = dims.reduce((m, d) => Math.max(m, d.values.length), 0)
    const rows: Array<{ index: number; vals: number[] }> = []
    let skipped = 0
    let beyondRows = 0

    for (let r = 0; r < maxLen; r += 1) {
      if (rows.length >= MAX_ROWS) {
        beyondRows = maxLen - r
        break
      }
      const rawVals = dims.map((d) => (r < d.values.length ? d.values[r] : undefined))
      if (rawVals.every(isUsableNumber)) {
        rows.push({ index: r, vals: rawVals })
      } else {
        skipped += 1
      }
    }

    if (skipped > 0) {
      notes.push(
        `${skipped} row${skipped === 1 ? ' had' : 's had'} a non-numeric value and ${skipped === 1 ? 'was' : 'were'} left out.`
      )
    }
    if (beyondRows > 0) {
      notes.push(
        `${beyondRows} row${beyondRows === 1 ? '' : 's'} beyond the first ${MAX_ROWS} not drawn.`
      )
    }
    if (version !== undefined && version > 1) {
      notes.push(`Rendered as version 1 (requested version ${Math.floor(version)}).`)
    }

    if (dims.length < 2 || rows.length < 2) {
      return { dims, rows, cols: [] as number[][], axes: [] as Array<[number, number]>, notes }
    }

    const cols = dims.map((_, j) => rows.map((row) => row.vals[j]))
    const axes: Array<[number, number]> = cols.map((col) => {
      const mn = Math.min(...col)
      const mx = Math.max(...col)
      const ticks = niceTicks(mn, mx, 4)
      const lo = ticks.length ? Math.min(mn, ticks[0]) : mn
      const hi = ticks.length ? Math.max(mx, ticks[ticks.length - 1]) : mx
      return [lo, hi]
    })

    return { dims, rows, cols, axes, notes }
  }, [props.dimensions, version])

  if (parsed.dims.length < 2 || parsed.rows.length < 2) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          A scatter plot matrix needs at least two dimensions with two complete rows.
        </EmptyNote>
        {parsed.notes.length ? (
          <p className='mt-2 text-[11px] text-[var(--aurora-text3)]'>{parsed.notes.join(' ')}</p>
        ) : null}
      </AtomCard>
    )
  }

  const N = parsed.dims.length
  const pos = (j: number, v: number) => {
    const [lo, hi] = parsed.axes[j]
    const span = hi - lo
    return span > 0 ? 6 + (88 * (v - lo)) / span : 50
  }

  const ranges = parsed.cols.map((c) => `${fmtAxis(Math.min(...c))} to ${fmtAxis(Math.max(...c))}`)
  const activeSubtitle = hoveredCell
    ? `${parsed.dims[hoveredCell[0]].label} vs. ${parsed.dims[hoveredCell[1]].label} (${parsed.rows.length} rows)`
    : `${N} dimensions · ${parsed.rows.length} complete rows`

  return (
    <AtomCard
      title={title || undefined}
      subtitle={activeSubtitle}
      bodyClassName='flex flex-col gap-3'
    >
      <div
        role='img'
        aria-label={`Scatter plot matrix of ${N} dimensions over ${parsed.rows.length} rows: ${parsed.dims.map((d, i) => `${d.label} (${ranges[i]})`).join(', ')}.`}
        className='grid gap-1'
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
      >
        {parsed.dims.map((rowDim, i) =>
          parsed.dims.map((_colDim, j) => {
            const key = `${i}-${j}`
            if (i === j) {
              return (
                <div
                  key={key}
                  className='flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] p-1.5 text-center'
                >
                  <span className='font-bold text-[10px] text-[var(--aurora-accent)]'>{i + 1}</span>
                  <span className='line-clamp-2 font-semibold text-[11px] text-[var(--aurora-text)] leading-tight'>
                    {rowDim.label}
                  </span>
                </div>
              )
            }
            if (i > j || showUpper) {
              const isActive = hoveredCell?.[0] === i && hoveredCell?.[1] === j
              return (
                <div
                  key={key}
                  className={`relative aspect-square min-w-0 overflow-hidden rounded-lg border transition-colors ${
                    isActive
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-glass2)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-inset)]'
                  }`}
                  onMouseEnter={() => setHoveredCell([i, j])}
                  onMouseLeave={() => setHoveredCell(null)}
                >
                  <svg viewBox='0 0 100 100' aria-hidden='true' className='block size-full'>
                    {parsed.rows.map((row) => (
                      <circle
                        key={row.index}
                        cx={pos(j, row.vals[j]).toFixed(1)}
                        cy={(100 - pos(i, row.vals[i])).toFixed(1)}
                        r={isActive ? 2.8 : 2.2}
                        fill='var(--aurora-c1, var(--aurora-accent))'
                        fillOpacity={isActive ? 0.9 : 0.7}
                      />
                    ))}
                  </svg>
                </div>
              )
            }
            return <div key={key} className='aspect-square min-w-0' aria-hidden='true' />
          })
        )}
      </div>

      <ul className='flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--aurora-text2)]'>
        {parsed.dims.map((d, idx) => (
          <li key={idx}>
            <span className='font-semibold text-[var(--aurora-text)]'>
              {idx + 1}. {d.label}
            </span>{' '}
            <span className='text-[var(--aurora-text3)]'>({ranges[idx]})</span>
          </li>
        ))}
      </ul>

      {parsed.notes.length > 0 ? (
        <p className='text-[11px] text-[var(--aurora-text3)]'>{parsed.notes.join(' ')}</p>
      ) : null}

      <table className='sr-only'>
        <thead>
          <tr>
            <th scope='col'>Row</th>
            {parsed.dims.map((d, i) => (
              <th key={i} scope='col'>
                {d.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parsed.rows.map((row) => (
            <tr key={row.index}>
              <th scope='row'>{row.index + 1}</th>
              {row.vals.map((v, j) => (
                <td key={j}>{fmtAxis(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  )
}
