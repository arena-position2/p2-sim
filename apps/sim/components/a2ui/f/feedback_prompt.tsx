'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import { CheckCircle2, Star, ThumbsDown, ThumbsUp } from 'lucide-react'
import { AtomCard, type AtomProps, pick, text, useAtomValue } from '../shared'

export default function FeedbackPrompt({ props, emit, bindings }: AtomProps<'feedback_prompt'>) {
  const question = pick(props, 'question', 'prompt_text', 'label', 'title') || 'Was this helpful?'
  const styleMode = pick(props, 'style', 'mode').toLowerCase() === 'stars' ? 'stars' : 'thumbs'
  const placeholder = text(props.placeholder)
  const [rating, setRating] = useAtomValue<string>(
    text(props.value) || undefined,
    bindings?.value,
    ''
  )
  const [hoverStar, setHoverStar] = useState(0)
  const [comment, setComment] = useAtomValue<string>(
    text(props.comment) || undefined,
    bindings?.comment,
    ''
  )
  const [submitted, setSubmitted] = useState(false)

  const selectRating = (val: string) => {
    setRating(val)
    setSubmitted(false)
    emit('change')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating) return
    setSubmitted(true)
    emit('submit')
  }

  const selectedStar = styleMode === 'stars' ? Number(rating) || 0 : 0

  return (
    <AtomCard title={question}>
      <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
        {styleMode === 'stars' ? (
          <div className='flex items-center gap-1' role='radiogroup' aria-label={question}>
            {[1, 2, 3, 4, 5].map((n) => {
              const active = n <= (hoverStar || selectedStar)
              return (
                <button
                  key={n}
                  type='button'
                  role='radio'
                  aria-checked={selectedStar === n}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  onMouseEnter={() => setHoverStar(n)}
                  onMouseLeave={() => setHoverStar(0)}
                  onClick={() => selectRating(String(n))}
                  className={cn(
                    'cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
                    active ? 'text-amber-400' : 'text-[var(--aurora-text3)]/40'
                  )}
                >
                  <Star className='size-6' fill={active ? 'currentColor' : 'none'} />
                </button>
              )
            })}
            {selectedStar > 0 && !placeholder ? (
              <span className='ml-2 font-medium text-[12px] text-[var(--aurora-accent)]'>
                {selectedStar}/5 — Thanks for rating!
              </span>
            ) : null}
          </div>
        ) : (
          <div
            className='flex flex-wrap items-center gap-2'
            role='radiogroup'
            aria-label={question}
          >
            <button
              type='button'
              role='radio'
              aria-checked={rating === 'up'}
              onClick={() => selectRating('up')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
                rating === 'up'
                  ? 'border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                  : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
              )}
            >
              <ThumbsUp className='size-3.5' />
              Yes
            </button>
            <button
              type='button'
              role='radio'
              aria-checked={rating === 'down'}
              onClick={() => selectRating('down')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
                rating === 'down'
                  ? 'border-[var(--aurora-bad-text)]/40 bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'
                  : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
              )}
            >
              <ThumbsDown className='size-3.5' />
              No
            </button>
            {rating && !placeholder ? (
              <span className='ml-1 font-medium text-[12px] text-[var(--aurora-accent)]'>
                Thanks for your feedback!
              </span>
            ) : null}
          </div>
        )}

        {placeholder ? (
          <div className='flex flex-col gap-2'>
            <textarea
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                setSubmitted(false)
                emit('change')
              }}
              placeholder={placeholder}
              rows={2}
              aria-label='Additional feedback'
              className='w-full resize-y rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            />
            <div className='flex items-center justify-between gap-2'>
              {submitted ? (
                <span className='inline-flex items-center gap-1.5 font-medium text-[12px] text-[var(--aurora-done)]'>
                  <CheckCircle2 className='size-3.5' />
                  Feedback recorded. Thank you!
                </span>
              ) : (
                <span />
              )}
              <button
                type='submit'
                disabled={!rating}
                className='cursor-pointer rounded-full bg-[image:var(--aurora-grad-primary)] px-4 py-1.5 font-semibold text-[12px] text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
              >
                Submit
              </button>
            </div>
          </div>
        ) : null}
      </form>
    </AtomCard>
  )
}
