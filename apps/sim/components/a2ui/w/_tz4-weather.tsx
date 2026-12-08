'use client'

import { text } from '../shared'
import { AtomIcon } from '../shared/icon'

type WeatherMeta = {
  icon: string
  color: string
  bg: string
}

const WEATHER_MAP: Record<string, WeatherMeta> = {
  sun: { icon: 'sun', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' },
  sunny: { icon: 'sun', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' },
  clear: { icon: 'sun', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' },
  partly: { icon: 'cloud-sun', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.14)' },
  partly_cloudy: { icon: 'cloud-sun', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.14)' },
  cloud: { icon: 'cloud', color: 'var(--aurora-c2)', bg: 'rgba(96, 165, 250, 0.14)' },
  cloudy: { icon: 'cloud', color: 'var(--aurora-c2)', bg: 'rgba(96, 165, 250, 0.14)' },
  overcast: { icon: 'cloud', color: 'var(--aurora-c2)', bg: 'rgba(96, 165, 250, 0.14)' },
  rain: { icon: 'cloud-rain', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  rainy: { icon: 'cloud-rain', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  showers: { icon: 'cloud-rain', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' },
  storm: { icon: 'cloud-lightning', color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.16)' },
  thunderstorm: { icon: 'cloud-lightning', color: '#a78bfa', bg: 'rgba(167, 139, 250, 0.16)' },
  snow: { icon: 'snowflake', color: '#7dd3fc', bg: 'rgba(125, 211, 252, 0.15)' },
  fog: { icon: 'cloud-fog', color: 'var(--aurora-text3)', bg: 'var(--aurora-glass2)' },
  wind: { icon: 'wind', color: 'var(--aurora-c3)', bg: 'rgba(45, 212, 191, 0.14)' },
}

export function weatherMeta(code: unknown): WeatherMeta {
  const key = text(code, 'sun')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  return WEATHER_MAP[key] ?? WEATHER_MAP.sun
}

export function WeatherGlyph({ code, size = 40 }: { code: unknown; size?: number }) {
  const meta = weatherMeta(code)
  const pad = Math.round(size * 0.35)
  return (
    <span
      className='inline-flex shrink-0 items-center justify-center rounded-2xl border border-[var(--aurora-line)]'
      style={{
        width: size + pad * 2,
        height: size + pad * 2,
        background: meta.bg,
        color: meta.color,
      }}
    >
      <AtomIcon name={meta.icon} size={size} />
    </span>
  )
}
