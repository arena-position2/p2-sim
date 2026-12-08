'use client'

import {
  type AtomProps,
  bool,
  clamp,
  color,
  Eyebrow,
  length,
  list,
  num,
  rec,
  text,
} from '../shared'
import { formatWorkspaceLabel, STRIP_DEFAULT_APPS, WorkspaceLogoBadge } from './_tz4-workspace'

export default function WorkspaceLogoStrip({ props }: AtomProps<'workspace_logo_strip'>) {
  const raw = rec(props)
  const rawApps = list(props.apps)
    .map((a) => text(a).trim())
    .filter(Boolean)
    .slice(0, 32)
  const apps = rawApps.length ? rawApps : [...STRIP_DEFAULT_APPS]

  const title = text(props.title ?? raw.label)
  const size = Math.round(clamp(num(props.size, 40), 16, 96))
  const gap = length(props.gap, '24px') ?? '24px'
  const greyscale = bool(props.greyscale, true)
  const bgRaw = text(props.bg).trim()
  const bg = bgRaw && bgRaw !== 'transparent' ? color(bgRaw, '') : ''
  const alignRaw = text(props.align, 'flex-start').toLowerCase()
  const justify =
    alignRaw === 'center'
      ? 'justify-center'
      : alignRaw === 'flex-end' || alignRaw === 'right'
        ? 'justify-end'
        : 'justify-start'

  return (
    <div
      className={`min-w-0 rounded-2xl ${bg ? 'border border-[var(--aurora-line)] p-4' : 'py-2'}`}
      style={bg ? { background: bg } : undefined}
    >
      {title ? <Eyebrow className='mb-2.5'>{title}</Eyebrow> : null}
      <div className={`flex flex-wrap items-center ${justify}`} style={{ gap }}>
        {apps.map((app, index) => (
          <span
            key={`${app}-${index}`}
            title={formatWorkspaceLabel(app)}
            className='group inline-flex items-center'
          >
            <WorkspaceLogoBadge app={app} size={size} greyscale={greyscale} />
          </span>
        ))}
      </div>
    </div>
  )
}
