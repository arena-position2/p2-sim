'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import {
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  type Rec,
  records,
  safeUrl,
  seriesColor,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function Hub({ props, children, emit }: AtomProps<'hub'>) {
  const subjects = records(props.subjects)
  const [subjectIdx, setSubjectIdx] = useState(0)
  const [slideIndices, setSlideIndices] = useState<Record<number, number>>({})

  if (!subjects.length) {
    return (
      <section className='aurora-g !rounded-2xl min-w-0 p-4 sm:p-5'>
        <EmptyNote>No hub subjects provided.</EmptyNote>
        {children}
      </section>
    )
  }

  const safeSubjectIdx = Math.min(subjectIdx, subjects.length - 1)
  const activeSubject = subjects[safeSubjectIdx] as Rec
  const activeAccent = color(activeSubject.color, seriesColor(safeSubjectIdx))
  const slides = records(activeSubject.slides)
  const activeSlideIdx = Math.min(slideIndices[safeSubjectIdx] ?? 0, Math.max(0, slides.length - 1))
  const activeSlide = slides[activeSlideIdx] as Rec | undefined

  const header = isRec(props.header) ? props.header : null
  const headerUrl = header ? safeUrl(header.url) : undefined
  const headerAuthor = header ? text(header.author) : ''
  const headerPublished = header ? text(header.published) : ''

  const selectSubject = (idx: number) => {
    setSubjectIdx(idx)
    emit('change')
  }

  const selectSlide = (idx: number) => {
    setSlideIndices((prev) => ({ ...prev, [safeSubjectIdx]: idx }))
    emit('change')
  }

  return (
    <section className='aurora-g !rounded-2xl flex min-w-0 flex-col overflow-hidden border border-[var(--aurora-line)]'>
      {header && (headerUrl || headerAuthor || headerPublished) ? (
        <div className='flex flex-wrap items-center justify-between gap-2 border-[var(--aurora-line)] border-b bg-[var(--aurora-inset)] px-4 py-2 text-[12px] text-[var(--aurora-text2)]'>
          {headerUrl ? (
            <a
              href={headerUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => emit('press')}
              className='inline-flex min-w-0 items-center gap-1.5 font-medium text-[var(--aurora-text)] hover:underline'
            >
              <ExternalLink aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
              <span className='truncate'>{headerUrl}</span>
            </a>
          ) : null}
          {headerAuthor || headerPublished ? (
            <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>
              {[headerAuthor, headerPublished].filter(Boolean).join(' · ')}
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role='tablist'
        aria-label='Hub subjects'
        className='flex gap-1.5 overflow-x-auto border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3 py-2.5'
      >
        {subjects.map((subj, idx) => {
          const isCurrent = idx === safeSubjectIdx
          const accent = color(subj.color, seriesColor(idx))
          return (
            <button
              key={text(subj.id) || idx}
              type='button'
              role='tab'
              aria-selected={isCurrent}
              onClick={() => selectSubject(idx)}
              className='shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 font-bold text-[12px] tracking-[0.01em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={
                isCurrent
                  ? { backgroundColor: accent, borderColor: accent, color: '#ffffff' }
                  : {
                      backgroundColor: 'transparent',
                      borderColor: 'var(--aurora-line2)',
                      color: 'var(--aurora-text2)',
                    }
              }
            >
              {text(subj.label, `Subject ${idx + 1}`)}
            </button>
          )
        })}
      </div>

      <div role='tabpanel' className='flex min-w-0 flex-col gap-4 p-4 sm:p-5'>
        {activeSlide && hasBlocks(activeSlide.blocks) ? (
          <AtomBlocks blocks={activeSlide.blocks} />
        ) : (
          <EmptyNote>This slide has no blocks yet.</EmptyNote>
        )}
        {children}
      </div>

      {slides.length > 0 ? (
        <div className='flex items-center justify-between gap-2 border-[var(--aurora-line)] border-t bg-[var(--aurora-glass2)] px-3 py-2'>
          <div className='flex min-w-0 flex-1 gap-1.5 overflow-x-auto'>
            {slides.map((slide, idx) => {
              const isCurrent = idx === activeSlideIdx
              return (
                <button
                  key={text(slide.id) || idx}
                  type='button'
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => selectSlide(idx)}
                  className='shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 font-semibold text-[11px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  style={
                    isCurrent
                      ? { backgroundColor: activeAccent, color: '#ffffff' }
                      : { backgroundColor: 'var(--aurora-inset)', color: 'var(--aurora-text2)' }
                  }
                >
                  {text(slide.label, `Slide ${idx + 1}`)}
                </button>
              )
            })}
          </div>
          {slides.length > 1 ? (
            <div className='flex shrink-0 items-center gap-1'>
              <button
                type='button'
                aria-label='Previous slide'
                disabled={activeSlideIdx === 0}
                onClick={() => selectSlide(Math.max(0, activeSlideIdx - 1))}
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text2)] disabled:cursor-not-allowed disabled:opacity-40'
              >
                <ChevronLeft className='size-4' />
              </button>
              <button
                type='button'
                aria-label='Next slide'
                disabled={activeSlideIdx >= slides.length - 1}
                onClick={() => selectSlide(Math.min(slides.length - 1, activeSlideIdx + 1))}
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text2)] disabled:cursor-not-allowed disabled:opacity-40'
              >
                <ChevronRight className='size-4' />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
