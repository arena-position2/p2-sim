'use client'

import { useState } from 'react'
import { AtomCard, type AtomProps, cnTab, EmptyNote, list, optNum, text } from '../shared'
import { compact, niceTicks, scale } from '../shared/chart'

interface CandleBar {
  ms: number
  label: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?Z?)?$/
const DAY_MS = 86_400_000
const MAX_READ = 10_000
const MAX_DRAW = 250

function parseIsoUtc(raw: unknown): { ms: number; label: string } | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  const match = ISO_RE.exec(trimmed)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = match[4] ? Number(match[4]) : 0
  const min = match[5] ? Number(match[5]) : 0
  const sec = match[6] ? Number(match[6]) : 0
  const msPart = match[7] ? Number(match[7].padEnd(3, '0')) : 0
  if (year < 1000 || year > 9000 || month < 1 || month > 12 || day < 1 || day > 31) return null
  const ms = Date.UTC(year, month - 1, day, hour, min, sec, msPart)
  const check = new Date(ms)
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  )
    return null
  return { ms, label: trimmed }
}

function formatDateTick(ms: number, spanMs: number): string {
  const d = new Date(ms)
  if (spanMs <= 2 * DAY_MS) {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    })
  }
  if (spanMs <= 365 * DAY_MS) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  }
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
}

export default function CandlestickChart({ props }: AtomProps<'candlestick_chart'>) {
  const title = text(props.title)
  const unit = text(props.unit).slice(0, 12)
  const yLabel = text(props.y_label).slice(0, 40)
  const initialOhlc = text(props.style).toLowerCase() === 'ohlc'
  const [ohlc, setOhlc] = useState(initialOhlc)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const dates = list(props.dates)
  const opens = list(props.open)
  const highs = list(props.high)
  const lows = list(props.low)
  const closes = list(props.close)
  const volumes = list(props.volume)

  const readCount = Math.min(dates.length, MAX_READ)
  const parsed: CandleBar[] = []
  let leftOut = 0

  for (let i = 0; i < readCount; i += 1) {
    const dt = parseIsoUtc(dates[i])
    const o = optNum(opens[i])
    const h = optNum(highs[i])
    const l = optNum(lows[i])
    const c = optNum(closes[i])
    if (
      !dt ||
      o === undefined ||
      h === undefined ||
      l === undefined ||
      c === undefined ||
      l > Math.min(o, c) ||
      h < Math.max(o, c)
    ) {
      leftOut += 1
      continue
    }
    const v = optNum(volumes[i])
    parsed.push({
      ms: dt.ms,
      label: dt.label,
      open: o,
      high: h,
      low: l,
      close: c,
      volume: v !== undefined && v >= 0 ? v : undefined,
    })
  }

  parsed.sort((a, b) => a.ms - b.ms)
  const beyond = Math.max(0, parsed.length - MAX_DRAW)
  const bars = parsed.slice(0, MAX_DRAW)

  if (bars.length === 0) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>
          A candlestick chart needs at least one bar with a date and open, high, low and close
          numbers.
        </EmptyNote>
      </AtomCard>
    )
  }

  const W = 640
  const priceH = 240
  const hasVol = bars.some((b) => b.volume !== undefined)
  const volGap = hasVol ? 14 : 0
  const volH = hasVol ? 64 : 0
  const padL = 56
  const padR = 16
  const padT = 12
  const padB = 28
  const totalH = padT + priceH + volGap + volH + padB
  const plotW = W - padL - padR

  const gaps: number[] = []
  for (let i = 1; i < bars.length; i += 1) {
    const diff = bars[i].ms - bars[i - 1].ms
    if (diff > 0) gaps.push(diff)
  }
  const minGap = gaps.length > 0 ? Math.min(...gaps) : DAY_MS
  const t0 = bars[0].ms - minGap / 2
  const t1 = bars[bars.length - 1].ms + minGap / 2
  const tSpan = Math.max(1, t1 - t0)

  const minLow = Math.min(...bars.map((b) => b.low))
  const maxHigh = Math.max(...bars.map((b) => b.high))
  const priceTicks = niceTicks(minLow, maxHigh, 5)
  const yMin = priceTicks.length ? Math.min(minLow, priceTicks[0]) : minLow
  const yMax = priceTicks.length ? Math.max(maxHigh, priceTicks[priceTicks.length - 1]) : maxHigh

  const maxVol = hasVol ? Math.max(1, ...bars.map((b) => b.volume ?? 0)) : 1

  const xOf = (ms: number) => scale(ms, t0, t1, padL, padL + plotW)
  const yOf = (price: number) => scale(price, yMin, yMax, padT + priceH, padT)
  const barWidth = Math.max(2, Math.min(26, ((0.7 * minGap) / tSpan) * plotW))

  const xTickCount = Math.min(6, Math.max(2, bars.length))
  const xTicks = Array.from({ length: xTickCount }, (_, i) =>
    xTickCount === 1 ? bars[0].ms : t0 + ((i + 0.5) / xTickCount) * tSpan
  )

  const first = bars[0]
  const last = bars[bars.length - 1]
  const change = last.close - first.open
  const pct = first.open !== 0 ? (change / first.open) * 100 : null
  const activeBar = hoveredIdx !== null ? bars[hoveredIdx] : last
  const suffix = unit ? ` ${unit}` : ''

  const upColor = 'var(--aurora-done)'
  const dnColor = 'var(--aurora-bad-text)'

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activeBar ? (
          <span className='font-mono text-[12px]'>
            {activeBar.label} · O {activeBar.open} · H {activeBar.high} · L {activeBar.low} · C{' '}
            {activeBar.close}
            {suffix}
            {activeBar.volume !== undefined ? ` · Vol ${compact(activeBar.volume)}` : ''}
          </span>
        ) : undefined
      }
      actions={
        <div className='flex items-center gap-1' role='group' aria-label='Chart style'>
          <button
            type='button'
            aria-pressed={!ohlc}
            onClick={() => setOhlc(false)}
            className={cnTab(!ohlc)}
          >
            Candle
          </button>
          <button
            type='button'
            aria-pressed={ohlc}
            onClick={() => setOhlc(true)}
            className={cnTab(ohlc)}
          >
            OHLC
          </button>
        </div>
      }
      footer={
        <div className='flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
          <div className='flex flex-wrap items-center gap-4'>
            <span className='inline-flex items-center gap-1.5'>
              {ohlc ? (
                <span className='inline-block h-3.5 w-[2px]' style={{ background: upColor }} />
              ) : (
                <span
                  className='inline-block size-3 border-2 bg-[var(--aurora-card)]'
                  style={{ borderColor: upColor }}
                />
              )}
              Up ({ohlc ? 'thin' : 'hollow'})
            </span>
            <span className='inline-flex items-center gap-1.5'>
              {ohlc ? (
                <span className='inline-block h-3.5 w-[4px]' style={{ background: dnColor }} />
              ) : (
                <span
                  className='inline-block size-3 border-2'
                  style={{ borderColor: dnColor, background: dnColor }}
                />
              )}
              Down ({ohlc ? 'thick' : 'filled'})
            </span>
          </div>
          <span
            className={
              change >= 0
                ? 'font-mono text-[var(--aurora-done)]'
                : 'font-mono text-[var(--aurora-bad-text)]'
            }
          >
            {change >= 0 ? '+' : ''}
            {change.toFixed(2)}
            {suffix}
            {pct !== null ? ` (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)` : ''}
          </span>
        </div>
      }
    >
      {yLabel || unit ? (
        <div className='mb-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
          {yLabel}
          {yLabel && unit ? ` (${unit})` : unit}
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${W} ${totalH}`}
        role='img'
        aria-label={`${ohlc ? 'OHLC bar' : 'Candlestick'} chart of ${bars.length} bars from ${first.label} to ${last.label}`}
        className='h-auto w-full max-w-full'
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {priceTicks.map((tick) => {
          const y = yOf(tick)
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke='var(--aurora-line)'
                strokeDasharray='2 3'
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor='end'
                fontSize={10}
                fill='var(--aurora-text3)'
                fontFamily='ui-monospace, monospace'
              >
                {compact(tick)}
              </text>
            </g>
          )
        })}

        <line x1={padL} y1={padT} x2={padL} y2={padT + priceH} stroke='var(--aurora-line2)' />

        {bars.map((bar, idx) => {
          const cx = xOf(bar.ms)
          const up = bar.close >= bar.open
          const strokeCol = up ? upColor : dnColor
          const yHi = yOf(bar.high)
          const yLo = yOf(bar.low)
          const yOpen = yOf(bar.open)
          const yClose = yOf(bar.close)
          const bodyTop = Math.min(yOpen, yClose)
          const bodyH = Math.max(2, Math.abs(yClose - yOpen))
          const isHovered = hoveredIdx === idx
          const tickHalf = Math.min(barWidth / 2, 10)

          return (
            <g key={idx} onMouseEnter={() => setHoveredIdx(idx)} className='cursor-pointer'>
              {isHovered ? (
                <line
                  x1={cx}
                  y1={padT}
                  x2={cx}
                  y2={padT + priceH + volGap + volH}
                  stroke='var(--aurora-line2)'
                  strokeDasharray='2 2'
                />
              ) : null}

              {ohlc ? (
                <>
                  <line
                    x1={cx}
                    y1={yHi}
                    x2={cx}
                    y2={yLo}
                    stroke={strokeCol}
                    strokeWidth={up ? 1.8 : 3.2}
                  />
                  <line
                    x1={cx - tickHalf}
                    y1={yOpen}
                    x2={cx}
                    y2={yOpen}
                    stroke={strokeCol}
                    strokeWidth={up ? 1.8 : 3.2}
                  />
                  <line
                    x1={cx}
                    y1={yClose}
                    x2={cx + tickHalf}
                    y2={yClose}
                    stroke={strokeCol}
                    strokeWidth={up ? 1.8 : 3.2}
                  />
                </>
              ) : (
                <>
                  <line x1={cx} y1={yHi} x2={cx} y2={yLo} stroke={strokeCol} strokeWidth={1.5} />
                  <rect
                    x={cx - barWidth / 2}
                    y={bodyTop}
                    width={barWidth}
                    height={bodyH}
                    fill={up ? 'var(--aurora-card)' : strokeCol}
                    stroke={strokeCol}
                    strokeWidth={bars.length <= 60 ? 1.6 : 1}
                    rx={1}
                  />
                </>
              )}

              {hasVol && bar.volume !== undefined ? (
                <rect
                  x={cx - barWidth / 2}
                  y={padT + priceH + volGap + volH - (bar.volume / maxVol) * volH}
                  width={barWidth}
                  height={Math.max(1, (bar.volume / maxVol) * volH)}
                  fill={up ? 'var(--aurora-card)' : strokeCol}
                  stroke={strokeCol}
                  strokeWidth={1}
                  opacity={0.85}
                />
              ) : null}

              <rect
                x={cx - Math.max(barWidth / 2, 4)}
                y={padT}
                width={Math.max(barWidth, 8)}
                height={priceH + volGap + volH}
                fill='transparent'
              >
                <title>{`${bar.label}: O ${bar.open}, H ${bar.high}, L ${bar.low}, C ${bar.close}`}</title>
              </rect>
            </g>
          )
        })}

        {hasVol ? (
          <g>
            <line
              x1={padL}
              y1={padT + priceH + volGap}
              x2={padL + plotW}
              y2={padT + priceH + volGap}
              stroke='var(--aurora-line)'
            />
            <line
              x1={padL}
              y1={padT + priceH + volGap}
              x2={padL}
              y2={padT + priceH + volGap + volH}
              stroke='var(--aurora-line2)'
            />
            <text
              x={padL - 8}
              y={padT + priceH + volGap + 8}
              textAnchor='end'
              fontSize={9}
              fill='var(--aurora-text3)'
              fontFamily='ui-monospace, monospace'
            >
              {compact(maxVol)}
            </text>
          </g>
        ) : null}

        <line
          x1={padL}
          y1={padT + priceH + volGap + volH}
          x2={padL + plotW}
          y2={padT + priceH + volGap + volH}
          stroke='var(--aurora-line2)'
        />
        {xTicks.map((ms, i) => {
          const x = xOf(ms)
          const yBase = padT + priceH + volGap + volH
          return (
            <g key={i}>
              <line x1={x} y1={yBase} x2={x} y2={yBase + 4} stroke='var(--aurora-line2)' />
              <text
                x={x}
                y={yBase + 16}
                textAnchor='middle'
                fontSize={10}
                fill='var(--aurora-text3)'
              >
                {formatDateTick(ms, tSpan)}
              </text>
            </g>
          )
        })}
      </svg>

      {leftOut > 0 || beyond > 0 ? (
        <p className='mt-2 text-[11px] text-[var(--aurora-text3)]'>
          {leftOut > 0 ? `${leftOut} invalid bar${leftOut === 1 ? '' : 's'} omitted. ` : ''}
          {beyond > 0 ? `${beyond} bar${beyond === 1 ? '' : 's'} beyond ${MAX_DRAW} omitted.` : ''}
        </p>
      ) : null}
    </AtomCard>
  )
}
