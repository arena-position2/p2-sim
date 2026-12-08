'use client'

import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  rec,
  TONE,
  type Tone,
  text,
} from '../shared'

type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'maintenance'

const STATUS_META: Record<ServiceStatus, { label: string; tone: Tone; overall: string }> = {
  operational: {
    label: 'Operational',
    tone: 'success',
    overall: 'All systems operational',
  },
  degraded: {
    label: 'Degraded',
    tone: 'warning',
    overall: 'Some systems are experiencing degraded performance',
  },
  outage: {
    label: 'Outage',
    tone: 'error',
    overall: 'One or more systems are experiencing an outage',
  },
  maintenance: {
    label: 'Maintenance',
    tone: 'accent',
    overall: 'Scheduled maintenance in progress',
  },
}

function normalizeStatus(raw: unknown): ServiceStatus | null {
  const key = text(raw).trim().toLowerCase()
  if (key === 'operational' || key === 'degraded' || key === 'outage' || key === 'maintenance') {
    return key
  }
  return null
}

interface StatusRow {
  name: string
  description: string
  statusKey: ServiceStatus | null
  badgeLabel: string
  customColor?: string
}

export default function StatusDashboard({ props }: AtomProps<'status_dashboard'>) {
  const raw = rec(props)
  const title = text(props.title, 'System Status')

  const rows: StatusRow[] = []
  for (const entry of list(props.items ?? raw.services)) {
    if (!isRec(entry)) continue
    const statusKey = normalizeStatus(entry.status) ?? 'operational'
    const meta = STATUS_META[statusKey]
    rows.push({
      name: pick(entry, 'name', 'label', 'title') || 'Service',
      description: pick(entry, 'description', 'desc', 'text'),
      statusKey,
      badgeLabel: normalizeStatus(entry.status) ? meta.label : text(entry.status, meta.label),
    })
  }

  for (const metric of list(raw.metrics)) {
    if (!isRec(metric)) continue
    rows.push({
      name: pick(metric, 'label', 'name', 'title') || 'Metric',
      description: pick(metric, 'description', 'desc'),
      statusKey: null,
      badgeLabel: text(metric.value, '—'),
      customColor: metric.color ? color(metric.color) : undefined,
    })
  }

  if (!rows.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No status items provided.</EmptyNote>
      </AtomCard>
    )
  }

  const present = new Set(
    rows.map((r) => r.statusKey).filter((s): s is ServiceStatus => s !== null)
  )
  const overall: ServiceStatus = present.has('outage')
    ? 'outage'
    : present.has('degraded')
      ? 'degraded'
      : present.has('maintenance')
        ? 'maintenance'
        : 'operational'
  const overallMeta = STATUS_META[overall]
  const overallTone = TONE[overallMeta.tone]

  return (
    <AtomCard className='!p-0 overflow-hidden' bodyClassName='flex flex-col'>
      <div
        className={`flex items-center gap-3 border-b px-4 py-3.5 sm:px-5 ${overallTone.bg} ${overallTone.border}`}
      >
        <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${overallTone.dot}`} />
        <div className='min-w-0'>
          {title ? (
            <div className={`font-semibold text-[15px] leading-snug ${overallTone.text}`}>
              {title}
            </div>
          ) : null}
          <div className='text-[12px] text-[var(--aurora-text2)]'>{overallMeta.overall}</div>
        </div>
      </div>

      <ul className='divide-y divide-[var(--aurora-line)]'>
        {rows.map((row, index) => {
          const tone: Tone = row.statusKey ? STATUS_META[row.statusKey].tone : 'neutral'
          const t = TONE[tone]
          return (
            <li
              key={index}
              className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-5'
            >
              <div className='flex min-w-0 flex-1 items-start gap-2.5'>
                <span
                  aria-hidden
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${row.customColor ? '' : t.dot}`}
                  style={row.customColor ? { background: row.customColor } : undefined}
                />
                <div className='min-w-0 flex-1'>
                  <div className='break-words font-medium text-[14px] text-[var(--aurora-text)] leading-snug'>
                    {row.name}
                  </div>
                  {row.description ? (
                    <div className='mt-0.5 break-words text-[12px] text-[var(--aurora-text3)] leading-snug'>
                      {row.description}
                    </div>
                  ) : null}
                </div>
              </div>
              {row.customColor ? (
                <span
                  className='inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-semibold text-[11px]'
                  style={{
                    color: row.customColor,
                    background: `color-mix(in srgb, ${row.customColor} 14%, transparent)`,
                    borderColor: `color-mix(in srgb, ${row.customColor} 32%, transparent)`,
                  }}
                >
                  {row.badgeLabel}
                </span>
              ) : (
                <Pill tone={tone} className='shrink-0'>
                  {row.badgeLabel}
                </Pill>
              )}
            </li>
          )
        })}
      </ul>
    </AtomCard>
  )
}
