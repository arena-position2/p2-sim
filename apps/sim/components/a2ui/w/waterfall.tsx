'use client'

import { useState } from 'react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  num,
  optNum,
  pick,
  rec,
  records,
  text,
} from '../shared'
import { niceTicks } from '../shared/chart'

type NormalizedStep = {
  label: string
  kind: 'total' | 'delta'
  value?: number
}

type ComputedBar = {
  label: string
  kind: 'total' | 'delta'
  delta?: number
  start: number
  end: number
}

function isUsableNumber(v: unknown): v is number {
  const n = optNum(v)
  return n !== undefined && Number.isFinite(n) && Math.abs(n) <= 1e12
}

function maxDecimals(values: number[]): number {
  let max = 0
  for (const v of values) {
    if (!Number.isFinite(v) || Number.isInteger(v)) continue
    const s = String(v)
    const dot = s.indexOf('.')
    if (dot >= 0) {
      const dec = s.slice(dot + 1).replace(/0+$/, '').length
      if (dec > max) max = dec
    }
  }
  return Math.min(2, max)
}

function fmtNum(v: number, decimals: number): string {
  const rounded = Object.is(v, -0) ? 0 : v
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(decimals, 2),
  }).format(rounded)
}

function fmtSigned(v: number, decimals: number): string {
  return `${v > 0 ? '+' : ''}${fmtNum(v, decimals)}`
}

export default function Waterfall({ props }: AtomProps<'waterfall'>) {
  const [hovered, setHovered] = useState<number | null>(null)
  const raw = rec(props)
  const title = text(props.title).slice(0, 80)
  const xLabel = text(props.x_label).slice(0, 40)
  const unit = text(props.unit).slice(0, 12)
  const version = Math.round(num(props.version, 1))

  const rawList = Array.isArray(props.steps)
    ? props.steps
    : Array.isArray(raw.data)
      ? raw.data
      : Array.isArray(raw.items)
        ? raw.items
        : []

  const steps: NormalizedStep[] = []
  let leftOut = 0
  const sliced = rawList.slice(0, 24)
  for (let k = 0; k < sliced.length; k += 1) {
    const entry = sliced[k]
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      leftOut += 1
      continue
    }
    const item = records([entry])[0]
    const isTotal = text(item.kind).toLowerCase() === 'total'
    const usable = isUsableNumber(item.value)
    const parsed = usable ? optNum(item.value) : undefined
    if (!isTotal && parsed === undefined) {
      leftOut += 1
      continue
    }
    const label = (pick(item, 'label', 'name', 'title') || `Step ${k + 1}`).slice(0, 30)
    steps.push(
      isTotal ? { label, kind: 'total', value: parsed } : { label, kind: 'delta', value: parsed }
    )
  }

  const beyond = Math.max(0, rawList.length - 24)
  const notes: string[] = []
  if (leftOut > 0) {
    notes.push(
      `${leftOut} ${leftOut === 1 ? 'step had no usable number and was' : 'steps had no usable number and were'} left out.`
    )
  }
  if (beyond > 0) {
    notes.push(
      `${beyond} ${beyond === 1 ? 'step beyond the first 24 was' : 'steps beyond the first 24 were'} not drawn.`
    )
  }
  if (version > 1) {
    notes.push(`Payload version ${version} rendered as version 1.`)
  }

  if (!steps.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A waterfall needs at least one step with a number.</EmptyNote>
        {notes.length ? (
          <div className='mt-2 space-y-1 text-[12px] text-[var(--aurora-text3)]'>
            {notes.map((n, i) => (
              <p key={i}>{n}</p>
            ))}
          </div>
        ) : null}
      </AtomCard>
    )
  }

  let running = 0
  let lo = 0
  let hi = 0
  const bars: ComputedBar[] = []
  const checks: Array<{ index: number; label: string; given: number; before: number }> = []

  for (let k = 0; k < steps.length; k += 1) {
    const st = steps[k]
    let start: number
    let end: number
    if (st.kind === 'total') {
      if (st.value !== undefined) {
        checks.push({ index: k, label: st.label, given: st.value, before: running })
        running = st.value
      }
      start = 0
      end = running
    } else {
      start = running
      running += st.value ?? 0
      end = running
    }
    lo = Math.min(lo, start, end)
    hi = Math.max(hi, start, end)
    bars.push({ label: st.label, kind: st.kind, delta: st.value, start, end })
  }

  const givenValues = steps.map((s) => s.value).filter((v): v is number => v !== undefined)
  const decimals = maxDecimals(givenValues)
  const maxMag = Math.max(0, ...givenValues.map((v) => Math.abs(v)))

  for (const c of checks) {
    if (c.index > 0 && Math.abs(c.given - c.before) > maxMag * 1e-9) {
      notes.push(
        `The total "${c.label}" is ${fmtNum(c.given, decimals)} but prior steps sum to ${fmtNum(c.before, decimals)}; later steps continue from ${fmtNum(c.given, decimals)}.`
      )
    }
  }

  const rawTicks = niceTicks(lo, hi, 5)
  const x0 = rawTicks.length ? Math.min(lo, rawTicks[0]) : lo
  const x1 = rawTicks.length ? Math.max(hi, rawTicks[rawTicks.length - 1]) : hi
  const span = x1 - x0 || 1
  const ticks = rawTicks.length ? rawTicks : [x0, x1]

  const pct = (v: number) => `${(((v - x0) / span) * 100).toFixed(3)}%`
  const wid = (a: number, b: number) => `${((Math.abs(b - a) / span) * 100).toFixed(3)}%`
  const unitSuffix = unit ? ` ${unit}` : ''
  const axisCaption = xLabel ? (unit ? `${xLabel} (${unit})` : xLabel) : unit
  const activeBar = hovered !== null ? bars[hovered] : undefined

  const endValue = bars[bars.length - 1].end
  const ariaSummary = `Waterfall of ${bars.length} ${bars.length === 1 ? 'step' : 'steps'} ending at ${fmtNum(endValue, decimals)}${unitSuffix}.`

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activeBar
          ? `${activeBar.label}: ${activeBar.kind === 'total' ? 'Total' : fmtSigned(activeBar.delta ?? 0, decimals)}${unitSuffix} · Running ${fmtNum(activeBar.end, decimals)}${unitSuffix}`
          : undefined
      }
      footer={
        notes.length ? (
          <div className='space-y-1 text-[12px] text-[var(--aurora-text3)]'>
            {notes.map((n, i) => (
              <p key={i}>{n}</p>
            ))}
          </div>
        ) : undefined
      }
    >
      <div role='img' aria-label={ariaSummary} className='min-w-0'>
        <div className='space-y-0'>
          {bars.map((bar, index) => {
            const isTotal = bar.kind === 'total'
            const isUp = bar.end >= bar.start
            const fill = isTotal
              ? 'var(--aurora-accent)'
              : isUp
                ? 'var(--aurora-done)'
                : 'var(--aurora-bad-text)'
            const valLabel = isTotal
              ? fmtNum(bar.end, decimals)
              : fmtSigned(bar.delta ?? 0, decimals)
            const isHovered = hovered === index

            return (
              <div
                key={index}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                className={`flex h-10 items-center rounded-lg transition-colors ${isHovered ? 'bg-[var(--aurora-glass2)]' : ''}`}
              >
                <div
                  className='w-24 shrink-0 truncate pr-2.5 text-right font-medium text-[12px] text-[var(--aurora-text2)] sm:w-32'
                  title={bar.label}
                >
                  {bar.label}
                </div>
                <div className='relative h-full min-w-0 flex-1'>
                  {ticks.map((t, ti) => (
                    <span
                      key={ti}
                      aria-hidden
                      className='pointer-events-none absolute inset-y-0 border-[var(--aurora-line)] border-l'
                      style={{ left: pct(t) }}
                    />
                  ))}
                  {x0 <= 0 && x1 >= 0 ? (
                    <span
                      aria-hidden
                      className='pointer-events-none absolute inset-y-0 border-[var(--aurora-line2)] border-l'
                      style={{ left: pct(0) }}
                    />
                  ) : null}
                  <div
                    className='absolute top-[22%] h-[56%] min-w-[3px] rounded-[4px] transition-opacity'
                    style={{
                      left: pct(Math.min(bar.start, bar.end)),
                      width: wid(bar.start, bar.end),
                      background: fill,
                      opacity: hovered !== null && !isHovered ? 0.65 : 1,
                    }}
                  />
                  {index < bars.length - 1 ? (
                    <span
                      aria-hidden
                      className='pointer-events-none absolute top-[78%] h-[44%] border-[var(--aurora-text3)]/60 border-l border-dashed'
                      style={{ left: pct(bar.end) }}
                    />
                  ) : null}
                </div>
                <div
                  className={`w-16 shrink-0 pl-2.5 text-right font-mono font-semibold text-[12px] tabular-nums sm:w-20 ${
                    isTotal
                      ? 'text-[var(--aurora-text)]'
                      : isUp
                        ? 'text-[var(--aurora-done)]'
                        : 'text-[var(--aurora-bad-text)]'
                  }`}
                >
                  {valLabel}
                </div>
              </div>
            )
          })}
        </div>

        <div className='mt-1 flex items-start'>
          <div className='w-24 shrink-0 sm:w-32' />
          <div className='relative min-w-0 flex-1 border-[var(--aurora-line2)] border-t pt-1.5'>
            <div className='relative h-4'>
              {ticks.map((t, ti) => (
                <span
                  key={ti}
                  className='-translate-x-1/2 absolute font-mono text-[11px] text-[var(--aurora-text3)] tabular-nums'
                  style={{ left: pct(t) }}
                >
                  {fmtNum(t, maxDecimals(ticks))}
                </span>
              ))}
            </div>
            {axisCaption ? (
              <div className='mt-1 text-center text-[12px] text-[var(--aurora-text3)]'>
                {axisCaption}
              </div>
            ) : null}
          </div>
          <div className='w-16 shrink-0 sm:w-20' />
        </div>
      </div>

      <table className='sr-only'>
        <thead>
          <tr>
            <th>Step</th>
            <th>Change</th>
            <th>Running total</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((bar, i) => (
            <tr key={i}>
              <td>{bar.label}</td>
              <td>
                {bar.kind === 'total'
                  ? 'Total'
                  : `${fmtSigned(bar.delta ?? 0, decimals)}${unitSuffix}`}
              </td>
              <td>{`${fmtNum(bar.end, decimals)}${unitSuffix}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  )
}
