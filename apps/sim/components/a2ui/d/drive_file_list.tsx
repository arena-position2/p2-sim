'use client'

import { ExternalLink, FolderOpen } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  rec,
  records,
  safeUrl,
  text,
} from '../shared'
import { formatDriveTime, resolveDriveFileType } from './_de2-drive'

export default function DriveFileList({ props, emit }: AtomProps<'drive_file_list'>) {
  const raw = rec(props)
  const maxResults = clamp(Math.round(num(props.max_results, 10)), 1, 50)
  const folderId = typeof props.folder_id === 'string' ? props.folder_id.trim() : ''
  const listFromFolderId = Array.isArray(props.folder_id) ? records(props.folder_id) : []
  const allFiles = itemsOf(raw, 'files').length > 0 ? itemsOf(raw, 'files') : listFromFolderId
  const files = allFiles.slice(0, maxResults)
  const title = pick(raw, 'title', 'label') || 'Google Drive Folder'

  return (
    <AtomCard
      eyebrow='Google Drive'
      title={
        <span className='inline-flex items-center gap-2'>
          <FolderOpen className='size-4 shrink-0 text-[var(--aurora-accent)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      subtitle={folderId ? `Folder ID: ${folderId}` : undefined}
      actions={files.length > 0 ? <Pill tone='neutral'>{files.length} files</Pill> : undefined}
    >
      {files.length === 0 ? (
        <EmptyNote>
          {folderId
            ? `No static files provided for folder ${folderId} (max ${maxResults} results).`
            : 'No files in this Drive folder.'}
        </EmptyNote>
      ) : (
        <ul className='divide-y divide-[var(--aurora-line)]'>
          {files.map((file, index) => {
            const name = pick(file, 'name', 'title', 'label') || `File ${index + 1}`
            const typeInfo = resolveDriveFileType(file.mimeType ?? file.mime ?? file.type, name)
            const url = safeUrl(file.url ?? file.href ?? file.link)
            const modified = formatDriveTime(file.modified ?? file.updated ?? file.timestamp)
            const size = text(file.size)

            const content = (
              <>
                <span
                  aria-hidden
                  className='inline-flex h-6 min-w-8 shrink-0 items-center justify-center rounded-md px-1.5 font-bold text-[10px] text-white tracking-wider'
                  style={{ background: typeInfo.color }}
                >
                  {typeInfo.label}
                </span>
                <span className='min-w-0 flex-1'>
                  <span className='block truncate font-medium text-[13px] text-[var(--aurora-text)]'>
                    {name}
                  </span>
                  {modified || size ? (
                    <span className='block truncate text-[11px] text-[var(--aurora-text3)]'>
                      {[size, modified].filter(Boolean).join(' · ')}
                    </span>
                  ) : null}
                </span>
                {url ? (
                  <ExternalLink className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
                ) : null}
              </>
            )

            return (
              <li key={index} className='first:pt-0 last:pb-0'>
                {url && url !== '#' ? (
                  <a
                    href={url}
                    target={/^https:/i.test(url) ? '_blank' : undefined}
                    rel={/^https:/i.test(url) ? 'noopener noreferrer' : undefined}
                    onClick={() => emit('press')}
                    className='flex min-w-0 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    {content}
                  </a>
                ) : (
                  <div className='flex min-w-0 items-center gap-3 px-2 py-2.5'>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
