'use client'

import { Cloud, Gauge, Plane, Thermometer, Wind } from 'lucide-react'
import { AtomCard, type AtomProps, num, Pill, pick, text } from '../shared'

type DecodedMetar = {
  station: string
  observed: string
  wind: string
  temp: string
  dewpoint: string
  qnh: string
  visibility: string
  clouds: string
}

function decodeMetar(raw: string, fallbackStation: string): DecodedMetar {
  const cleaned = raw.trim().replace(/\s+/g, ' ')
  const stMatch = cleaned.match(/^(?:METAR\s+|SPECI\s+)?([A-Z]{4})\b/)
  const timeMatch = cleaned.match(/\b(\d{2})(\d{2})(\d{2})Z\b/)
  const windMatch = cleaned.match(/\b(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)\b/)
  const tempMatch = cleaned.match(/\s(M?\d{2})\/(M?\d{2})(?:\s|$)/)
  const qnhMatch = cleaned.match(/\bQ(\d{4})\b/)
  const altMatch = cleaned.match(/\bA(\d{4})\b/)
  const visMatch = cleaned.match(/\b(CAVOK|\d{4}|(?:\d+\s)?\d+\/\d+SM|\d+SM)\b/)
  const cloudMatches = cleaned.match(/\b(?:FEW|SCT|BKN|OVC)\d{3}(?:CB|TCU)?\b/g)

  const wind = windMatch
    ? `${windMatch[1] === 'VRB' ? 'VRB' : `${windMatch[1]}°`} / ${windMatch[2]}${windMatch[4].toLowerCase()}${windMatch[3] ? ` G${windMatch[3]}` : ''}`
    : '—'

  const temp = tempMatch ? `${tempMatch[1].replace(/^M/, '-')}°C` : '—'
  const dewpoint = tempMatch ? `${tempMatch[2].replace(/^M/, '-')}°C` : '—'
  const qnh = qnhMatch
    ? `${qnhMatch[1]} hPa`
    : altMatch
      ? `${(Number(altMatch[1]) / 100).toFixed(2)} inHg`
      : '—'

  const observed = timeMatch ? `${timeMatch[2]}:${timeMatch[3]}Z` : ''
  const visibility = visMatch ? (visMatch[1] === '9999' ? '10+ km' : visMatch[1]) : '—'
  const clouds = cloudMatches?.length
    ? cloudMatches.join(' ')
    : cleaned.includes('CAVOK')
      ? 'CAVOK'
      : '—'

  return {
    station: stMatch?.[1] ?? fallbackStation,
    observed,
    wind,
    temp,
    dewpoint,
    qnh,
    visibility,
    clouds,
  }
}

export default function MetarFeed({ props }: AtomProps<'metar_feed'>) {
  const feedName = text(props.name, 'metar').trim() || 'metar'
  const stationProp = (text(props.station, 'LFBO').trim() || 'LFBO').toUpperCase()
  const refresh = Math.max(0, Math.round(num(props.refresh, 60)))
  const rawMetar = pick(props, 'raw', 'metar', 'report')

  const decoded = rawMetar ? decodeMetar(rawMetar, stationProp) : null
  const station = decoded?.station ?? stationProp
  const wind = pick(props, 'wind') || decoded?.wind || '—'
  const temp = pick(props, 'temp', 'temperature') || decoded?.temp || '—'
  const dewpoint = pick(props, 'dewpoint') || decoded?.dewpoint || ''
  const qnh = pick(props, 'qnh', 'pressure') || decoded?.qnh || '—'
  const visibility = pick(props, 'visibility') || decoded?.visibility || ''
  const clouds = pick(props, 'clouds', 'sky') || decoded?.clouds || ''
  const observed = pick(props, 'observed', 'time') || decoded?.observed || ''

  const hasData = Boolean(rawMetar || wind !== '—' || temp !== '—' || qnh !== '—')

  return (
    <AtomCard
      eyebrow={`METAR · ${feedName}`}
      title={
        <span className='inline-flex items-center gap-2 font-mono'>
          <Plane aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{station}</span>
        </span>
      }
      actions={
        <div className='flex items-center gap-1.5'>
          {observed ? <Pill tone='info'>{observed}</Pill> : null}
          {refresh > 0 ? <Pill tone='neutral'>{refresh}s</Pill> : null}
        </div>
      }
    >
      <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'>
          <div className='flex items-center gap-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
            <Wind aria-hidden className='size-3' />
            Wind
          </div>
          <div className='mt-1 font-mono font-semibold text-[14px] text-[var(--aurora-text)]'>
            {wind}
          </div>
        </div>

        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'>
          <div className='flex items-center gap-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
            <Thermometer aria-hidden className='size-3' />
            Temp{dewpoint && dewpoint !== '—' ? ' / Dew' : ''}
          </div>
          <div className='mt-1 font-mono font-semibold text-[14px] text-[var(--aurora-text)]'>
            {temp}
            {dewpoint && dewpoint !== '—' ? (
              <span className='text-[var(--aurora-text3)]'> / {dewpoint}</span>
            ) : null}
          </div>
        </div>

        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'>
          <div className='flex items-center gap-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
            <Gauge aria-hidden className='size-3' />
            QNH
          </div>
          <div className='mt-1 font-mono font-semibold text-[14px] text-[var(--aurora-text)]'>
            {qnh}
          </div>
        </div>

        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'>
          <div className='flex items-center gap-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
            <Cloud aria-hidden className='size-3' />
            Sky / Vis
          </div>
          <div className='mt-1 truncate font-mono font-semibold text-[13px] text-[var(--aurora-text)]'>
            {clouds && clouds !== '—' ? clouds : visibility || '—'}
          </div>
        </div>
      </div>

      {rawMetar ? (
        <pre className='mt-3 overflow-x-auto rounded-xl bg-[var(--aurora-inset)] px-3 py-2 font-mono text-[12px] text-[var(--aurora-text2)]'>
          {rawMetar}
        </pre>
      ) : !hasData ? (
        <p className='mt-3 text-[12px] text-[var(--aurora-text3)]'>
          Static feed snapshot for{' '}
          <span className='font-mono font-semibold text-[var(--aurora-text2)]'>{station}</span> —
          provide a raw METAR string or observation fields in the payload to display decoded
          weather.
        </p>
      ) : null}
    </AtomCard>
  )
}
