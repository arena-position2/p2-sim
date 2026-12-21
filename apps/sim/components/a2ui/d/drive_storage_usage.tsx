'use client'

import { HardDrive } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  Meter,
  optNum,
  Pill,
  type Tone,
  text,
} from '../shared'

function formatGb(gb: number): string {
  return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`
}

export default function DriveStorageUsage({ props }: AtomProps<'drive_storage_usage'>) {
  const label = text(props.label, 'Drive Storage')
  const source = text(props.source, 'Drive')
  const usedRaw = optNum(props.used_gb)
  const totalRaw = optNum(props.total_gb)

  if (usedRaw === undefined && totalRaw === undefined) {
    return (
      <AtomCard
        eyebrow={source}
        title={
          <span className='inline-flex items-center gap-2'>
            <HardDrive className='size-4 shrink-0 text-[var(--aurora-accent)]' />
            <span>{label}</span>
          </span>
        }
      >
        <EmptyNote>No storage usage data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const used = Math.max(0, usedRaw ?? 0)
  const total = Math.max(0, totalRaw ?? 15)
  const pct = total > 0 ? clamp(Math.round((used / total) * 100), 0, 100) : 0
  const remaining = Math.max(0, total - used)

  const barColor =
    pct > 90 ? 'var(--aurora-bad-text)' : pct > 70 ? 'var(--aurora-warn-text)' : color(props.accent)
  const pillTone: Tone = pct > 90 ? 'error' : pct > 70 ? 'warning' : 'accent'

  return (
    <AtomCard
      eyebrow={source}
      title={
        <span className='inline-flex items-center gap-2'>
          <HardDrive className='size-4 shrink-0' style={{ color: barColor }} />
          <span>{label}</span>
        </span>
      }
      actions={<Pill tone={pillTone}>{pct}% used</Pill>}
    >
      <div className='mb-2 flex flex-wrap items-baseline justify-between gap-2 text-[13px]'>
        <span className='font-semibold text-[var(--aurora-text)]'>{formatGb(used)} used</span>
        <span className='text-[var(--aurora-text2)]'>of {formatGb(total)}</span>
      </div>
      <Meter value={pct} color={barColor} label={`${label}: ${pct}% used`} className='h-2.5' />
      <div className='mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
        <span>{formatGb(remaining)} available</span>
        {pct > 90 ? (
          <span className='font-medium text-[var(--aurora-bad-text)]'>Storage nearly full</span>
        ) : pct > 70 ? (
          <span className='font-medium text-[var(--aurora-warn-text)]'>Approaching quota</span>
        ) : null}
      </div>
    </AtomCard>
  )
}
