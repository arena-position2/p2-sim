'use client'

import type { CSSProperties } from 'react'
import { type AtomProps, bool, color, isRec, list, pick, Rich, text } from '../shared'
import { AtomIcon } from '../shared/icon'

export default function PageHeader({ props }: AtomProps<'page_header'>) {
  const title = pick(props, 'title', 'heading', 'name')
  const subtitle = pick(props, 'subtitle', 'description', 'lead')
  const icon = text(props.icon).trim()
  const tag = text(props.tag).trim()
  const accent = color(props.accent, 'var(--aurora-accent)')
  const theme = text(props.theme).trim().toLowerCase()
  const dark = theme === 'dark'
  const customBg = color(props.background, '')
  const condensed = bool(props.condensed, false)
  const pane = text(props.variant).trim().toLowerCase() === 'pane'
  const meta = list(props.meta).filter(isRec)

  if (!title && !subtitle && !icon && !tag && !meta.length) return null

  if (pane) {
    return (
      <div className='flex min-w-0 items-baseline gap-2'>
        {title ? (
          <div className='min-w-0 truncate font-medium text-[15px] text-[var(--aurora-text)] leading-tight'>
            {title}
          </div>
        ) : null}
        {subtitle ? (
          <div className='min-w-0 truncate text-[13px] text-[var(--aurora-text3)]'>{subtitle}</div>
        ) : null}
      </div>
    )
  }

  const surfaceStyle: CSSProperties = {
    borderBottom: `3px solid ${accent}`,
    background:
      customBg ||
      (dark
        ? '#0f172a'
        : `linear-gradient(135deg, color-mix(in srgb, ${accent} 12%, var(--aurora-card)) 0%, var(--aurora-card) 65%)`),
  }

  return (
    <header
      className={`min-w-0 rounded-2xl border border-[var(--aurora-line)] px-5 py-4 sm:px-6 ${
        dark ? 'text-slate-50' : 'text-[var(--aurora-text)]'
      }`}
      style={surfaceStyle}
    >
      <div className='flex items-start gap-3.5'>
        {icon ? (
          <div
            className='mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
            style={{ color: accent }}
          >
            <AtomIcon name={icon} size={20} />
          </div>
        ) : null}

        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2.5'>
            {title ? (
              <div
                className={`font-bold text-[20px] leading-tight tracking-[-0.02em] sm:text-[22px] ${
                  condensed ? 'uppercase tracking-[0.04em]' : ''
                } ${dark ? 'text-slate-50' : 'text-[var(--aurora-text)]'}`}
              >
                <Rich value={title} className='text-inherit [&>p]:m-0' />
              </div>
            ) : null}

            {tag ? (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-bold text-[10.5px] text-white uppercase ${
                  condensed ? 'tracking-[0.08em]' : 'tracking-[0.05em]'
                }`}
                style={{ background: accent }}
              >
                {tag}
              </span>
            ) : null}
          </div>

          {subtitle ? (
            <div
              className={`mt-1 text-[13.5px] leading-relaxed ${dark ? 'text-slate-300' : 'text-[var(--aurora-text2)]'}`}
            >
              <Rich value={subtitle} className='text-inherit [&>p]:m-0' />
            </div>
          ) : null}
        </div>
      </div>

      {meta.length > 0 ? (
        <dl
          className={`mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t pt-3 font-mono text-[12px] ${
            dark
              ? 'border-slate-50/20 text-slate-300'
              : 'border-[var(--aurora-line)] text-[var(--aurora-text2)]'
          }`}
        >
          {meta.map((entry, index) => {
            const label = pick(entry, 'label', 'key', 'name')
            const value = pick(entry, 'value', 'text')
            if (!label && !value) return null
            return (
              <div
                key={index}
                className={`flex items-baseline gap-1.5 pr-5 last:border-r-0 last:pr-0 ${
                  dark ? 'border-slate-50/15 border-r' : 'border-[var(--aurora-line)] border-r'
                }`}
              >
                {label ? (
                  <dt
                    className={`font-semibold ${dark ? 'text-slate-50' : 'text-[var(--aurora-text)]'}`}
                  >
                    {label}
                  </dt>
                ) : null}
                {value ? <dd>{value}</dd> : null}
              </div>
            )
          })}
        </dl>
      ) : null}
    </header>
  )
}
