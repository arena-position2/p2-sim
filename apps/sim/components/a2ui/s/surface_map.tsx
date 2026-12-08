'use client'

import { ArrowRight } from 'lucide-react'
import { AtomCard, type AtomProps, color, isRec, list, pick, text } from '../shared'
import { AtomIcon } from '../shared/icon'

interface SurfaceEntry {
  name: string
  icon: string
  desc: string
  color: string
}

const DEFAULT_SURFACES: SurfaceEntry[] = [
  {
    name: 'GAS Web App',
    icon: '⚡',
    desc: 'Live web app · GAS runtime · URL = content',
    color: '#6366f1',
  },
  {
    name: 'Meet Stage',
    icon: '📺',
    desc: 'Full-screen · Live demos · Audience view',
    color: '#8b5cf6',
  },
  {
    name: 'Google Sites HTML',
    icon: '📄',
    desc: 'Blog / docs · SEO · Static publish',
    color: '#3b82f6',
  },
  { name: 'Google Chat', icon: '💬', desc: 'Cards · Bots · Workspace native', color: '#06b6d4' },
]

function SurfaceBadge({ name, icon }: { name: string; icon: string }) {
  if (name === 'GAS Web App' || name === 'Google Apps Script') {
    return (
      <svg viewBox='0 0 28 28' width='28' height='28' aria-hidden className='shrink-0'>
        <rect width='14' height='14' rx='3' fill='#4285F4' />
        <rect x='14' width='14' height='14' rx='3' fill='#EA4335' />
        <rect y='14' width='14' height='14' rx='3' fill='#FBBC04' />
        <rect x='14' y='14' width='14' height='14' rx='3' fill='#34A853' />
        <path
          d='M10 9L6 14l4 5M18 9l4 5-4 5'
          stroke='white'
          strokeWidth='2.2'
          strokeLinecap='round'
          fill='none'
        />
      </svg>
    )
  }
  if (name === 'Meet Stage' || name === 'Google Meet') {
    return (
      <svg viewBox='0 0 28 28' width='28' height='28' aria-hidden className='shrink-0'>
        <rect width='28' height='28' rx='6' fill='#FBBC04' />
        <rect x='4' y='9' width='14' height='10' rx='2' fill='white' />
        <path d='M18 12.5l6-3.5v10l-6-3.5z' fill='white' />
      </svg>
    )
  }
  if (name === 'Google Sites HTML' || name === 'Google Sites' || name === 'Web Article') {
    return (
      <svg viewBox='0 0 28 28' width='28' height='28' aria-hidden className='shrink-0'>
        <rect width='28' height='28' rx='6' fill='#4758B5' />
        <rect x='6' y='6' width='7' height='7' rx='1' fill='white' />
        <rect x='15' y='6' width='7' height='7' rx='1' fill='white' />
        <rect x='6' y='15' width='7' height='7' rx='1' fill='white' />
        <rect x='15' y='15' width='7' height='7' rx='1' fill='white' />
      </svg>
    )
  }
  if (name === 'Google Chat') {
    return (
      <svg viewBox='0 0 28 28' width='28' height='28' aria-hidden className='shrink-0'>
        <rect width='28' height='28' rx='6' fill='#34A853' />
        <path
          d='M5 9a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-8l-4 3v-3H7a2 2 0 01-2-2z'
          fill='white'
        />
      </svg>
    )
  }
  return <AtomIcon name={icon || 'layers'} size={24} />
}

export default function SurfaceMap({ props }: AtomProps<'surface_map'>) {
  const title = text(props.title, 'One schema. Three surfaces.')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const rawSurfaces = list(props.surfaces)

  const surfaces: SurfaceEntry[] = rawSurfaces.length
    ? rawSurfaces.slice(0, 12).map((entry) => {
        if (isRec(entry)) {
          return {
            name: pick(entry, 'name', 'title', 'label') || 'Surface',
            icon: text(entry.icon, '●'),
            desc: pick(entry, 'desc', 'description', 'text'),
            color: color(entry.color, accent),
          }
        }
        return {
          name: text(entry, 'Surface'),
          icon: '●',
          desc: '',
          color: accent,
        }
      })
    : DEFAULT_SURFACES

  return (
    <AtomCard bodyClassName='flex flex-col gap-4'>
      {title ? (
        <div className='text-center font-bold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.12em]'>
          {title}
        </div>
      ) : null}

      <div className='flex flex-col items-center gap-3 md:flex-row md:items-stretch'>
        <div className='flex shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-4 py-3 text-center'>
          <span className='font-bold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.1em]'>
            Schema
          </span>
          <code className='mt-1 font-mono text-[12px] text-[var(--aurora-text)]'>
            {'{ blocks: […] }'}
          </code>
        </div>

        <div className='flex shrink-0 items-center justify-center' style={{ color: accent }}>
          <ArrowRight className='size-4 rotate-90 md:rotate-0' aria-hidden />
        </div>

        <div className='grid min-w-0 flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4'>
          {surfaces.map((surface, index) => (
            <div
              key={index}
              className='flex min-w-0 flex-col items-center rounded-xl border px-3.5 py-4 text-center'
              style={{
                background: `color-mix(in srgb, ${surface.color} 9%, var(--aurora-glass2))`,
                borderColor: `color-mix(in srgb, ${surface.color} 32%, transparent)`,
              }}
            >
              <div className='mb-2 flex items-center justify-center'>
                <SurfaceBadge name={surface.name} icon={surface.icon} />
              </div>
              <div className='font-bold text-[13px] leading-snug' style={{ color: surface.color }}>
                {surface.name}
              </div>
              {surface.desc ? (
                <p className='mt-1 text-[11px] text-[var(--aurora-text2)] leading-relaxed'>
                  {surface.desc}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </AtomCard>
  )
}
