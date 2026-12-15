'use client'

import { type AtomProps, Pill, type Tone, text, toneOf } from '../shared'

const STATUS_TONE: Record<string, Tone> = {
  stable: 'success',
  beta: 'info',
  alpha: 'warning',
  rc: 'accent',
}

export default function VersionBadge({ props }: AtomProps<'version_badge'>) {
  const rawVersion = text(props.version).trim()
  const status = text(props.status, 'stable').trim()
  const statusKey = status.toLowerCase()

  if (!rawVersion && !status) return null

  const formattedVersion = rawVersion
    ? /^v/i.test(rawVersion)
      ? rawVersion
      : `v${rawVersion}`
    : ''
  const tone: Tone = STATUS_TONE[statusKey] ?? toneOf(statusKey, 'neutral')

  return (
    <Pill tone={tone} dot className='px-2.5 py-1 font-mono text-[12px]'>
      {formattedVersion ? <span>{formattedVersion}</span> : null}
      {status && statusKey !== 'stable' ? (
        <span className='font-normal opacity-80'>{formattedVersion ? `· ${status}` : status}</span>
      ) : null}
    </Pill>
  )
}
