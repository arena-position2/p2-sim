'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'
import { formatDriveTime, resolveDriveFileType } from './_de2-drive'

const CARD_STEP = 222

export default function DriveRecentFiles({ props, emit }: AtomProps<'drive_recent_files'>) {
  const raw = rec(props)
  const title = text(props.title, 'Recent Files')
  const source = text(props.source, 'Drive')
  const count = clamp(Math.round(num(props.count, 10)), 1, 20)
  const accent = color(props.accent)
  const files = itemsOf(raw, 'items', 'files').slice(0, count)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const scrollToIndex = (index: number) => {
    const next = clamp(index, 0, Math.max(0, files.length - 1))
    setActiveIndex(next)
    trackRef.current?.scrollTo({ left: next * CARD_STEP, behavior: 'smooth' })
    emit('change')
  }

  const handleScroll = () => {
    const el = trackRef.current
    if (!el || files.length === 0) return
    const idx = clamp(Math.round(el.scrollLeft / CARD_STEP), 0, files.length - 1)
    setActiveIndex(idx)
  }

  return (
    <AtomCard
      eyebrow={source}
      title={
        <span className='inline-flex items-center gap-2'>
          <Clock className='size-4 shrink-0' style={{ color: accent }} />
          <span className='truncate'>{title}</span>
        </span>
      }
      actions={
        files.length > 1 ? (
          <div className='flex items-center gap-1'>
            <button
              type='button'
              aria-label='Previous recent files'
              disabled={activeIndex <= 0}
              onClick={() => scrollToIndex(activeIndex - 1)}
              className='inline-flex size-7 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] transition-opacity hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:opacity-35'
            >
              <ChevronLeft className='size-4' />
            </button>
            <button
              type='button'
              aria-label='Next recent files'
              disabled={activeIndex >= files.length - 1}
              onClick={() => scrollToIndex(activeIndex + 1)}
              className='inline-flex size-7 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] transition-opacity hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:opacity-35'
            >
              <ChevronRight className='size-4' />
            </button>
          </div>
        ) : undefined
      }
    >
      {files.length === 0 ? (
        <EmptyNote>No recent files.</EmptyNote>
      ) : (
        <>
          <div
            ref={trackRef}
            onScroll={handleScroll}
            className='flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          >
            {files.map((file, index) => {
              const name = pick(file, 'name', 'title', 'label') || `File ${index + 1}`
              const typeInfo = resolveDriveFileType(file.mime ?? file.mimeType ?? file.type, name)
              const modified = formatDriveTime(file.modified ?? file.timestamp ?? file.updated)
              const owner = text(file.owner)
              const url = safeUrl(file.url ?? file.href ?? file.link)

              const cardContent = (
                <>
                  <div className='flex items-center justify-between gap-2'>
                    <span
                      aria-hidden
                      className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg font-extrabold text-[10px] text-white tracking-wide'
                      style={{ background: typeInfo.color }}
                    >
                      {typeInfo.label}
                    </span>
                    {modified ? (
                      <span className='truncate text-[11px] text-[var(--aurora-text3)]'>
                        {modified}
                      </span>
                    ) : null}
                  </div>
                  <div className='line-clamp-2 font-semibold text-[13px] text-[var(--aurora-text)] leading-snug'>
                    {name}
                  </div>
                  <div className='mt-auto flex items-center justify-between gap-2 text-[11px] text-[var(--aurora-text3)]'>
                    <span className='truncate'>{owner || '\u00A0'}</span>
                    {url && url !== '#' ? <ExternalLink className='size-3 shrink-0' /> : null}
                  </div>
                </>
              )

              const cardClass =
                'flex w-[210px] shrink-0 snap-start flex-col gap-2.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--aurora-line2)] hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

              return url && url !== '#' ? (
                <a
                  key={index}
                  href={url}
                  target={/^https:/i.test(url) ? '_blank' : undefined}
                  rel={/^https:/i.test(url) ? 'noopener noreferrer' : undefined}
                  onClick={() => emit('press')}
                  className={cardClass}
                >
                  {cardContent}
                </a>
              ) : (
                <div key={index} className={cardClass}>
                  {cardContent}
                </div>
              )
            })}
          </div>
          {files.length > 1 ? (
            <div
              className='mt-3 flex items-center justify-center gap-1.5'
              role='tablist'
              aria-label='Recent files pages'
            >
              {files.map((_, index) => {
                const isActive = index === activeIndex
                return (
                  <button
                    key={index}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    aria-label={`Show file ${index + 1}`}
                    onClick={() => scrollToIndex(index)}
                    className='h-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                    style={{
                      width: isActive ? 20 : 6,
                      background: isActive ? accent : 'var(--aurora-line2)',
                    }}
                  />
                )
              })}
            </div>
          ) : null}
        </>
      )}
    </AtomCard>
  )
}
