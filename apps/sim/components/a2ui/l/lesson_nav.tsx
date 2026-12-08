'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react'
import { AtomCard, type AtomProps, AtomTitle, bool, Eyebrow, safeUrl, text } from '../shared'

export default function LessonNav({ props, emit }: AtomProps<'lesson_nav'>) {
  const moduleLabel = text(props.module_label)
  const currentTitle = text(props.current_title)
  const prevTitle = text(props.prev_title)
  const prevUrl = safeUrl(props.prev_url)
  const nextTitle = text(props.next_title)
  const nextUrl = safeUrl(props.next_url)
  const showCompletion = bool(props.show_completion, false)

  const storageKey = currentTitle ? `a2ui-lesson-complete-${currentTitle}` : ''
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (!showCompletion || !storageKey) return
    try {
      setCompleted(window.localStorage.getItem(storageKey) === 'true')
    } catch {
      // Storage may be unavailable in restricted contexts.
    }
  }, [showCompletion, storageKey])

  const toggleComplete = () => {
    const next = !completed
    setCompleted(next)
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, String(next))
      } catch {
        // Ignore storage write errors.
      }
    }
    emit('change')
  }

  if (!currentTitle && !prevUrl && !nextUrl && !moduleLabel) return null

  const sideLinkClasses =
    'inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[13px] font-medium text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-accent)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  return (
    <AtomCard
      as='nav'
      bodyClassName='grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]'
    >
      <div className='flex min-w-0 justify-start'>
        {prevUrl && prevUrl !== '#' ? (
          <a href={prevUrl} onClick={() => emit('press')} className={sideLinkClasses}>
            <ArrowLeft aria-hidden className='size-4 shrink-0' />
            <span className='truncate'>{prevTitle || 'Previous'}</span>
          </a>
        ) : prevTitle ? (
          <button
            type='button'
            onClick={() => emit('press')}
            className={`${sideLinkClasses} cursor-pointer`}
          >
            <ArrowLeft aria-hidden className='size-4 shrink-0' />
            <span className='truncate'>{prevTitle}</span>
          </button>
        ) : null}
      </div>

      <div className='flex min-w-0 flex-col items-center text-center'>
        {moduleLabel ? <Eyebrow className='mb-0.5'>{moduleLabel}</Eyebrow> : null}
        {currentTitle ? (
          <AtomTitle className='max-w-full truncate'>{currentTitle}</AtomTitle>
        ) : null}
        {showCompletion ? (
          <button
            type='button'
            role='checkbox'
            aria-checked={completed}
            onClick={toggleComplete}
            className={`mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
              completed
                ? 'border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
            }`}
          >
            {completed ? (
              <CheckCircle2 aria-hidden className='size-3.5' />
            ) : (
              <Circle aria-hidden className='size-3.5' />
            )}
            <span>{completed ? 'Completed' : 'Mark as complete'}</span>
          </button>
        ) : null}
      </div>

      <div className='flex min-w-0 justify-end'>
        {nextUrl && nextUrl !== '#' ? (
          <a href={nextUrl} onClick={() => emit('press')} className={sideLinkClasses}>
            <span className='truncate'>{nextTitle || 'Next'}</span>
            <ArrowRight aria-hidden className='size-4 shrink-0' />
          </a>
        ) : nextTitle ? (
          <button
            type='button'
            onClick={() => emit('press')}
            className={`${sideLinkClasses} cursor-pointer`}
          >
            <span className='truncate'>{nextTitle}</span>
            <ArrowRight aria-hidden className='size-4 shrink-0' />
          </button>
        ) : null}
      </div>
    </AtomCard>
  )
}
