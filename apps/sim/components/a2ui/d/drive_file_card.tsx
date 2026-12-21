'use client'

import { ExternalLink } from 'lucide-react'
import { ActionLink, AtomCard, type AtomProps, EmptyNote, safeUrl, text } from '../shared'

const MIME_BADGES: Record<string, { label: string; color: string }> = {
  'application/vnd.google-apps.document': { label: 'DOC', color: '#4285f4' },
  'application/vnd.google-apps.spreadsheet': { label: 'XLS', color: '#34a853' },
  'application/vnd.google-apps.presentation': { label: 'PPT', color: '#fbbc04' },
  'application/vnd.google-apps.form': { label: 'FORM', color: '#7b1fa2' },
  'application/vnd.google-apps.folder': { label: 'DIR', color: '#f59e0b' },
  'application/pdf': { label: 'PDF', color: '#ef4444' },
}

const SAFE_DRIVE_ID = /^[a-zA-Z0-9_-]{10,}$/

export default function DriveFileCard({ props, emit }: AtomProps<'drive_file_card'>) {
  const name = text(props.name)
  const fileId = text(props.file_id)
  const mime = text(props.mime)
  const description = text(props.description)
  const hasExplicitUrl = Boolean(text(props.url).trim())
  const url = hasExplicitUrl
    ? safeUrl(props.url)
    : SAFE_DRIVE_ID.test(fileId)
      ? `https://drive.google.com/file/d/${fileId}/view`
      : undefined

  if (!name && !fileId && !url) return <EmptyNote>No Drive file details provided.</EmptyNote>

  const badge = MIME_BADGES[mime] ?? { label: 'FILE', color: '#64748b' }

  return (
    <AtomCard bodyClassName='flex items-center gap-3.5'>
      <div
        aria-hidden
        className='flex size-11 shrink-0 items-center justify-center rounded-xl font-extrabold text-[11px] text-white tracking-wide shadow-sm'
        style={{ backgroundColor: badge.color }}
      >
        {badge.label}
      </div>
      <div className='min-w-0 flex-1'>
        <div className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
          {name || 'Untitled file'}
        </div>
        {description ? (
          <p className='mt-0.5 line-clamp-2 text-[12px] text-[var(--aurora-text2)]'>
            {description}
          </p>
        ) : null}
      </div>
      {url ? (
        <ActionLink
          href={url}
          onClick={() => emit('press')}
          variant='secondary'
          className='shrink-0 whitespace-nowrap'
          label={
            <span className='inline-flex items-center gap-1'>
              Open
              <ExternalLink className='size-3' />
            </span>
          }
        />
      ) : (
        <ActionLink
          onClick={() => emit('press')}
          variant='secondary'
          className='shrink-0 whitespace-nowrap'
          label='Open'
        />
      )}
    </AtomCard>
  )
}
