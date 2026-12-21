'use client'

import { ExternalLink, FileText } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  MediaImage,
  Pill,
  pick,
  safeMediaUrl,
  safeUrl,
  text,
} from '../shared'
import { embeddableUrl, SafeIframe } from '../shared/embed'

export default function PdfPreview({ props, emit }: AtomProps<'pdf_preview'>) {
  const pdfUrl = safeUrl(props.pdf_url ?? (props as Record<string, unknown>).url)
  const thumbUrl = safeMediaUrl(props.thumbnail_url)
  const title = pick(props, 'title', 'label', 'name') || (pdfUrl || thumbUrl ? 'PDF Document' : '')
  const alt = text(props.alt_text, title || 'PDF preview')

  if (!pdfUrl && !thumbUrl && !title) return null

  const canFrame = Boolean(pdfUrl && embeddableUrl(pdfUrl))

  return (
    <AtomCard
      title={title}
      actions={
        pdfUrl ? (
          <a
            href={pdfUrl}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() => emit('press')}
            className='inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)]'
          >
            <span>Open PDF</span>
            <ExternalLink className='size-3.5' aria-hidden />
          </a>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3'
    >
      {canFrame ? (
        <SafeIframe src={pdfUrl} title={title} height={460} fallbackLabel='Open PDF' />
      ) : (
        <div className='flex flex-col gap-3'>
          {thumbUrl ? (
            <div className='relative overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
              <MediaImage src={thumbUrl} alt={alt} className='max-h-72 w-full' fit='cover' />
              <div className='absolute top-2.5 left-2.5'>
                <Pill tone='error'>PDF</Pill>
              </div>
            </div>
          ) : null}

          {pdfUrl ? (
            <a
              href={pdfUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => emit('press')}
              className='group flex items-center gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3 transition-colors hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <span className='inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'>
                <FileText className='size-5' aria-hidden />
              </span>
              <div className='min-w-0 flex-1'>
                <div className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                  {title}
                </div>
                <div className='truncate text-[12px] text-[var(--aurora-text3)]'>
                  Click to open PDF document
                </div>
              </div>
              <ExternalLink
                className='size-4 shrink-0 text-[var(--aurora-text3)] transition-colors group-hover:text-[var(--aurora-accent)]'
                aria-hidden
              />
            </a>
          ) : !thumbUrl ? (
            <div className='flex items-center gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3'>
              <span className='inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'>
                <FileText className='size-5' aria-hidden />
              </span>
              <div className='min-w-0 text-[13px] text-[var(--aurora-text2)]'>{title}</div>
            </div>
          ) : null}
        </div>
      )}
    </AtomCard>
  )
}
