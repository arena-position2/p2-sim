'use client'

import {
  Download,
  ExternalLink,
  FileArchive,
  FileCode,
  FileSpreadsheet,
  FileText,
  Paperclip,
} from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'

function FileTypeIcon({ type }: { type: string }) {
  const normalized = type.toLowerCase()
  if (/zip|tar|gz|rar|7z/.test(normalized)) return <FileArchive aria-hidden className='size-4' />
  if (/csv|xls|xlsx|sheet/.test(normalized))
    return <FileSpreadsheet aria-hidden className='size-4' />
  if (/json|yaml|yml|ts|js|py|sql|code|html|xml/.test(normalized))
    return <FileCode aria-hidden className='size-4' />
  return <FileText aria-hidden className='size-4' />
}

export default function ResourcesList({ props, emit }: AtomProps<'resources_list'>) {
  const raw = rec(props)
  const items = itemsOf(raw, 'items')
  const title = pick(raw, 'title', 'heading') || 'Resources'

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Paperclip aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{title}</span>
        </span>
      }
      actions={items.length ? <Pill tone='neutral'>{items.length}</Pill> : undefined}
    >
      {items.length ? (
        <ul className='flex flex-col divide-y divide-[var(--aurora-line)]'>
          {items.map((item, index) => {
            const label = pick(item, 'title', 'label', 'name') || `Resource ${index + 1}`
            const description = pick(item, 'description', 'summary')
            const size = text(item.size)
            const fileType = text(item.type ?? item.format)
            const href = safeUrl(item.url ?? item.href)
            const external = href ? /^https:/i.test(href) : false

            const rowContent = (
              <>
                <div className='flex min-w-0 items-center gap-3'>
                  <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]'>
                    <FileTypeIcon type={fileType} />
                  </span>
                  <div className='min-w-0'>
                    <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)] group-hover:text-[var(--aurora-accent)]'>
                      {label}
                    </div>
                    {description ? (
                      <div className='truncate text-[12px] text-[var(--aurora-text3)]'>
                        {description}
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className='flex shrink-0 items-center gap-2'>
                  {size ? (
                    <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>{size}</span>
                  ) : null}
                  {fileType ? <Pill tone='neutral'>{fileType.toUpperCase()}</Pill> : null}
                  {href && href !== '#' ? (
                    external ? (
                      <ExternalLink
                        aria-hidden
                        className='size-3.5 text-[var(--aurora-text3)] group-hover:text-[var(--aurora-accent)]'
                      />
                    ) : (
                      <Download
                        aria-hidden
                        className='size-3.5 text-[var(--aurora-text3)] group-hover:text-[var(--aurora-accent)]'
                      />
                    )
                  ) : null}
                </div>
              </>
            )

            const rowClass =
              'group flex w-full min-w-0 items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

            return (
              <li key={index} className='first:pt-0 last:pb-0'>
                {href && href !== '#' ? (
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={() => emit('press')}
                    className={rowClass}
                  >
                    {rowContent}
                  </a>
                ) : (
                  <button
                    type='button'
                    onClick={() => emit('press')}
                    className={`${rowClass} cursor-pointer`}
                  >
                    {rowContent}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyNote>No resources listed.</EmptyNote>
      )}
    </AtomCard>
  )
}
