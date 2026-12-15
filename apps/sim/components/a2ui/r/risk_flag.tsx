'use client'

import { AlertCircle, AlertTriangle, CheckCircle2, Lightbulb, ShieldAlert } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  Rich,
  rec,
  TONE,
  type Tone,
  text,
} from '../shared'

type SeveritySpec = {
  label: string
  tone: Tone
  border: string
}

const SEVERITY_MAP: Record<string, SeveritySpec> = {
  critical: { label: 'Critical', tone: 'error', border: 'var(--aurora-bad-text)' },
  high: { label: 'High', tone: 'error', border: '#f97316' },
  medium: { label: 'Medium', tone: 'warning', border: 'var(--aurora-warn-text)' },
  low: { label: 'Low', tone: 'success', border: 'var(--aurora-done)' },
}

function SeverityIcon({ level }: { level: string }) {
  if (level === 'critical')
    return <ShieldAlert aria-hidden className='size-4 shrink-0 text-[var(--aurora-bad-text)]' />
  if (level === 'high')
    return <AlertTriangle aria-hidden className='size-4 shrink-0 text-[#f97316]' />
  if (level === 'low')
    return <CheckCircle2 aria-hidden className='size-4 shrink-0 text-[var(--aurora-done)]' />
  return <AlertCircle aria-hidden className='size-4 shrink-0 text-[var(--aurora-warn-text)]' />
}

export default function RiskFlag({ props }: AtomProps<'risk_flag'>) {
  const raw = rec(props)
  const title = text(props.title)
  const risks = itemsOf(raw, 'risks')

  return (
    <AtomCard
      eyebrow={title || 'Risk Flags'}
      actions={
        risks.length ? (
          <Pill tone='neutral'>
            {risks.length} {risks.length === 1 ? 'risk' : 'risks'}
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-2.5'
    >
      {risks.length ? (
        risks.map((risk, index) => {
          const levelKey = pick(risk, 'level', 'severity').toLowerCase()
          const spec = SEVERITY_MAP[levelKey] ?? SEVERITY_MAP.medium
          const riskTitle = pick(risk, 'title', 'label', 'name') || `Risk ${index + 1}`
          const description = pick(risk, 'description', 'body', 'text', 'detail')
          const mitigation = pick(risk, 'mitigation', 'action', 'remediation')
          const palette = TONE[spec.tone]

          return (
            <div
              key={index}
              className={`flex min-w-0 flex-col gap-1.5 rounded-r-xl rounded-l-sm border border-[var(--aurora-line)] border-l-4 px-4 py-3 ${palette.bg}`}
              style={{ borderLeftColor: spec.border }}
            >
              <div className='flex flex-wrap items-center gap-2'>
                <SeverityIcon level={levelKey || 'medium'} />
                <Pill tone={spec.tone}>{spec.label}</Pill>
                <span className='min-w-0 font-semibold text-[14px] text-[var(--aurora-text)]'>
                  {riskTitle}
                </span>
              </div>

              {description ? (
                <Rich
                  value={description}
                  className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                />
              ) : null}

              {mitigation ? (
                <div className='mt-0.5 flex items-start gap-1.5 text-[12px] text-[var(--aurora-text3)]'>
                  <Lightbulb
                    aria-hidden
                    className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-warn-text)]'
                  />
                  <span className='min-w-0 italic'>{mitigation}</span>
                </div>
              ) : null}
            </div>
          )
        })
      ) : (
        <EmptyNote>No risks flagged.</EmptyNote>
      )}
    </AtomCard>
  )
}
