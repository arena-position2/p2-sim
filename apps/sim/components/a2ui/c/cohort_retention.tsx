'use client'

import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  itemsOf,
  list,
  optNum,
  pick,
  rec,
  text,
} from '../shared'

function parseHexRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i)
  if (!m) return null
  const n = Number.parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function cellColors(
  pct: number,
  customStops: Array<[number, number, number]>
): { background: string; color: string } {
  const ratio = clamp(pct / 100, 0, 1)
  if (customStops.length >= 2) {
    const pos = ratio * (customStops.length - 1)
    const lo = Math.min(Math.floor(pos), customStops.length - 2)
    const frac = pos - lo
    const r = Math.round(customStops[lo][0] + (customStops[lo + 1][0] - customStops[lo][0]) * frac)
    const g = Math.round(customStops[lo][1] + (customStops[lo + 1][1] - customStops[lo][1]) * frac)
    const b = Math.round(customStops[lo][2] + (customStops[lo + 1][2] - customStops[lo][2]) * frac)
    const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    return { background: `rgb(${r}, ${g}, ${b})`, color: luma < 0.62 ? '#ffffff' : '#1e293b' }
  }

  const mixPct = Math.round(12 + ratio * 80)
  return {
    background: `color-mix(in srgb, var(--aurora-accent) ${mixPct}%, var(--aurora-panel))`,
    color: ratio > 0.52 ? '#ffffff' : 'var(--aurora-text)',
  }
}

export default function CohortRetention({ props }: AtomProps<'cohort_retention'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'label')
  const cohorts = itemsOf(raw, 'cohorts').slice(0, 100)

  if (!cohorts.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No cohort retention data</EmptyNote>
      </AtomCard>
    )
  }

  const rawPeriods = list(props.periods)
    .map((p) => text(p))
    .filter(Boolean)
  const maxCols = rawPeriods.length
    ? rawPeriods.length
    : Math.max(
        0,
        ...cohorts.map((c) => {
          const rates = Array.isArray(c.retention_rates)
            ? c.retention_rates
            : Array.isArray(c.data)
              ? c.data
              : []
          return rates.length
        })
      )
  const colNames = rawPeriods.length
    ? rawPeriods
    : Array.from({ length: maxCols }, (_, i) => `Week ${i}`)

  const hasSize = cohorts.some((c) => c.original_size !== undefined && text(c.original_size) !== '')
  const customStops = list(props.color_scale)
    .map((s) => parseHexRgb(text(s)))
    .filter((rgb): rgb is [number, number, number] => rgb !== null)

  return (
    <AtomCard title={title || undefined}>
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
        <table className='w-full min-w-[320px] border-collapse text-[12px]'>
          <thead>
            <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.05em]'>
              <th className='px-3 py-2.5 text-left'>Cohort</th>
              {hasSize ? <th className='px-3 py-2.5 text-right'>Size</th> : null}
              {colNames.map((col, idx) => (
                <th key={idx} className='whitespace-nowrap px-2.5 py-2.5 text-center'>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='divide-y divide-[var(--aurora-line)]'>
            {cohorts.map((cohort, rowIdx) => {
              const name = pick(cohort, 'cohort_name', 'label', 'name') || `Cohort ${rowIdx + 1}`
              const sizeNum = optNum(cohort.original_size)
              const sizeLabel =
                sizeNum !== undefined
                  ? Math.round(sizeNum).toLocaleString('en-US')
                  : text(cohort.original_size)
              const rates = Array.isArray(cohort.retention_rates)
                ? cohort.retention_rates
                : Array.isArray(cohort.data)
                  ? cohort.data
                  : []

              return (
                <tr key={rowIdx}>
                  <td className='whitespace-nowrap px-3 py-2 font-semibold text-[var(--aurora-text)]'>
                    {name}
                  </td>
                  {hasSize ? (
                    <td className='whitespace-nowrap px-3 py-2 text-right font-mono text-[var(--aurora-text2)]'>
                      {sizeLabel || '—'}
                    </td>
                  ) : null}
                  {colNames.map((_, colIdx) => {
                    const val = colIdx < rates.length ? optNum(rates[colIdx]) : undefined
                    if (val === undefined) {
                      return <td key={colIdx} className='bg-[var(--aurora-glass2)] px-2.5 py-2' />
                    }
                    const pct = clamp(val, 0, 100)
                    const style = cellColors(pct, customStops)
                    return (
                      <td
                        key={colIdx}
                        style={style}
                        className='whitespace-nowrap border-[var(--aurora-panel)]/40 border-l px-2.5 py-2 text-center font-mono font-semibold'
                      >
                        {pct.toFixed(pct % 1 === 0 ? 0 : 1)}%
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AtomCard>
  )
}
