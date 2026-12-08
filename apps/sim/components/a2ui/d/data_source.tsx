'use client'

import { Database, ExternalLink } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, optNum, Pill, safeUrl, text } from '../shared'

export default function DataSource({ props, emit }: AtomProps<'data_source'>) {
  const name = text(props.name)
  const url = safeUrl(props.url)
  const format = text(props.format, 'json')
  const path = text(props.path)
  const refresh = optNum(props.refresh)
  const cache = optNum(props.cache)

  if (!name && !url) return <EmptyNote>No data source configured.</EmptyNote>

  return (
    <AtomCard className='border-dashed' bodyClassName='flex items-start gap-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]'>
        <Database className='size-4' />
      </div>
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
            {name || 'Data source'}
          </span>
          {format ? <Pill tone='info'>{format.toUpperCase()}</Pill> : null}
          {refresh && refresh > 0 ? <Pill tone='neutral'>Refresh {refresh}s</Pill> : null}
          {cache && cache > 0 ? <Pill tone='neutral'>Cache {cache}s</Pill> : null}
        </div>
        {url ? (
          <a
            href={url}
            target={/^https:/i.test(url) ? '_blank' : undefined}
            rel={/^https:/i.test(url) ? 'noopener noreferrer' : undefined}
            onClick={() => emit('press')}
            className='mt-1 inline-flex max-w-full items-center gap-1 truncate font-mono text-[12px] text-[var(--aurora-accent)] hover:underline'
          >
            <span className='truncate'>{url}</span>
            <ExternalLink className='size-3 shrink-0' />
          </a>
        ) : null}
        {path ? (
          <div className='mt-1 text-[12px] text-[var(--aurora-text3)]'>
            Path:{' '}
            <code className='rounded bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--aurora-text2)]'>
              {path}
            </code>
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
