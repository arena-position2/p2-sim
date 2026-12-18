'use client'

import { ExternalLink, Folder } from 'lucide-react'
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
  safeUrl,
  text,
} from '../shared'
import { formatDriveTime, resolveDriveFileType } from './_de2-drive'

export default function DriveFolderContents({ props, emit }: AtomProps<'drive_folder_contents'>) {
  const raw = rec(props)
  const title = text(props.title, 'Folder Contents')
  const source = text(props.source, 'Drive')
  const folderId = text(props.folder_id)
  const count = clamp(Math.round(num(props.count, 12)), 1, 30)
  const entries = itemsOf(raw, 'items', 'files').map((item, index) => {
    const name = pick(item, 'name', 'title', 'label') || `Item ${index + 1}`
    const typeInfo = resolveDriveFileType(item.mime ?? item.mimeType ?? item.type, name)
    return { item, name, typeInfo, index }
  })

  // Subfolders appear first, preserving relative order within folders and files.
  const sorted = [
    ...entries.filter((entry) => entry.typeInfo.isFolder),
    ...entries.filter((entry) => !entry.typeInfo.isFolder),
  ].slice(0, count)

  return (
    <AtomCard
      eyebrow={source}
      title={
        <span className='inline-flex items-center gap-2'>
          <Folder className='size-4 shrink-0 text-[var(--aurora-warn-text)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      subtitle={folderId && !sorted.length ? `Folder ID: ${folderId}` : undefined}
      actions={sorted.length > 0 ? <Pill tone='neutral'>{sorted.length} items</Pill> : undefined}
    >
      {sorted.length === 0 ? (
        <EmptyNote>No items in this folder.</EmptyNote>
      ) : (
        <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3'>
          {sorted.map(({ item, name, typeInfo, index }) => {
            const url = safeUrl(item.url ?? item.href ?? item.link)
            const modified = formatDriveTime(item.modified ?? item.updated ?? item.timestamp)
            const body = (
              <>
                <span
                  aria-hidden
                  className='inline-flex size-7 shrink-0 items-center justify-center rounded-md font-extrabold text-[10px] text-white tracking-tight'
                  style={{ background: typeInfo.color }}
                >
                  {typeInfo.label}
                </span>
                <span className='min-w-0 flex-1'>
                  <span className='block truncate font-medium text-[13px] text-[var(--aurora-text)]'>
                    {name}
                  </span>
                  {modified ? (
                    <span className='block truncate text-[11px] text-[var(--aurora-text3)]'>
                      {modified}
                    </span>
                  ) : null}
                </span>
                {url && url !== '#' ? (
                  <ExternalLink className='size-3 shrink-0 text-[var(--aurora-text3)]' />
                ) : null}
              </>
            )

            const tileClass =
              'flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5 transition-colors hover:border-[var(--aurora-line2)] hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

            return url && url !== '#' ? (
              <a
                key={index}
                href={url}
                target={/^https:/i.test(url) ? '_blank' : undefined}
                rel={/^https:/i.test(url) ? 'noopener noreferrer' : undefined}
                onClick={() => emit('press')}
                className={tileClass}
              >
                {body}
              </a>
            ) : (
              <div key={index} className={tileClass}>
                {body}
              </div>
            )
          })}
        </div>
      )}
    </AtomCard>
  )
}
