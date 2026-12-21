'use client'

import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  rec,
  TONE,
  type Tone,
  text,
} from '../shared'

type VerdictConfig = {
  tone: Tone
  label: string
  Icon: typeof CheckCircle2
}

const VERDICT_MAP: Record<string, VerdictConfig> = {
  ok: { tone: 'success', label: 'All Systems Operational', Icon: CheckCircle2 },
  operational: { tone: 'success', label: 'All Systems Operational', Icon: CheckCircle2 },
  warn: { tone: 'warning', label: 'Degraded Performance', Icon: AlertTriangle },
  warning: { tone: 'warning', label: 'Degraded Performance', Icon: AlertTriangle },
  degraded: { tone: 'warning', label: 'Degraded Performance', Icon: AlertTriangle },
  crit: { tone: 'error', label: 'Active Disruption', Icon: AlertOctagon },
  critical: { tone: 'error', label: 'Active Disruption', Icon: AlertOctagon },
  error: { tone: 'error', label: 'Active Disruption', Icon: AlertOctagon },
  outage: { tone: 'error', label: 'Active Outage', Icon: AlertOctagon },
}

type ServiceStateConfig = {
  tone: Tone
  label: string
  Icon: typeof CheckCircle2
}

const SERVICE_STATE_MAP: Record<string, ServiceStateConfig> = {
  operational: { tone: 'success', label: 'Operational', Icon: CheckCircle2 },
  ok: { tone: 'success', label: 'Operational', Icon: CheckCircle2 },
  healthy: { tone: 'success', label: 'Operational', Icon: CheckCircle2 },
  disruption: { tone: 'warning', label: 'Disruption', Icon: AlertTriangle },
  degraded: { tone: 'warning', label: 'Degraded', Icon: AlertTriangle },
  warn: { tone: 'warning', label: 'Warning', Icon: AlertTriangle },
  warning: { tone: 'warning', label: 'Warning', Icon: AlertTriangle },
  information: { tone: 'info', label: 'Information', Icon: Info },
  info: { tone: 'info', label: 'Information', Icon: Info },
  maintenance: { tone: 'info', label: 'Maintenance', Icon: Info },
  critical: { tone: 'error', label: 'Critical', Icon: AlertOctagon },
  outage: { tone: 'error', label: 'Outage', Icon: AlertOctagon },
  down: { tone: 'error', label: 'Down', Icon: AlertOctagon },
}

export default function ServiceStatusBoard({ props }: AtomProps<'service_status_board'>) {
  const title = text(props.title, 'Service Status')
  const stamp = text(props.stamp)
  const verdict = rec(props.verdict)
  const services = itemsOf(props, 'services')

  const hasVerdict = Boolean(text(verdict.text) || text(verdict.level) || text(verdict.detail))
  if (!hasVerdict && !services.length) {
    return (
      <AtomCard
        title={title}
        actions={
          stamp ? (
            <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>{stamp}</span>
          ) : undefined
        }
      >
        <EmptyNote>No service status data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const levelKey = text(verdict.level, 'ok').trim().toLowerCase()
  const verdictCfg = VERDICT_MAP[levelKey] ?? VERDICT_MAP.ok
  const verdictTone = TONE[verdictCfg.tone]
  const VerdictIcon = verdictCfg.Icon
  const verdictHeadline = pick(verdict, 'text', 'title', 'headline', 'label') || verdictCfg.label
  const verdictDetail = pick(verdict, 'detail', 'subtitle', 'description')

  return (
    <AtomCard
      eyebrow={title}
      actions={
        stamp ? (
          <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>{stamp}</span>
        ) : undefined
      }
    >
      {hasVerdict ? (
        <div className='mb-4 flex items-center gap-3.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3.5'>
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${verdictTone.bg} ${verdictTone.border} ${verdictTone.text}`}
          >
            <VerdictIcon aria-hidden className='size-5' />
          </div>
          <div className='min-w-0 flex-1'>
            <div
              className={`font-bold text-[18px] leading-snug tracking-[-0.01em] ${verdictTone.text}`}
            >
              {verdictHeadline}
            </div>
            {verdictDetail ? (
              <p className='mt-0.5 text-[13px] text-[var(--aurora-text2)]'>{verdictDetail}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      {services.length ? (
        <ul className='grid grid-cols-1 gap-x-7 sm:grid-cols-2'>
          {services.map((svc, index) => {
            const name = pick(svc, 'name', 'title', 'label') || `Service ${index + 1}`
            const stateKey = text(svc.state ?? svc.status, 'operational')
              .trim()
              .toLowerCase()
            const cfg = SERVICE_STATE_MAP[stateKey] ?? SERVICE_STATE_MAP.operational
            const tone = TONE[cfg.tone]
            const StateIcon = cfg.Icon
            const isNormal = cfg.tone === 'success'

            return (
              <li
                key={index}
                className='flex min-w-0 items-center justify-between gap-2.5 border-[var(--aurora-line)] border-b py-2.5 last:border-b-0'
              >
                <div className='flex min-w-0 items-center gap-2'>
                  <StateIcon aria-hidden className={`size-4 shrink-0 ${tone.text}`} />
                  <span
                    className={`truncate font-medium text-[14px] ${
                      isNormal ? 'text-[var(--aurora-text)]' : tone.text
                    }`}
                  >
                    {name}
                  </span>
                </div>
                <Pill tone={cfg.tone} className='shrink-0 uppercase tracking-[0.04em]'>
                  {cfg.label}
                </Pill>
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyNote>No tracked services listed.</EmptyNote>
      )}
    </AtomCard>
  )
}
