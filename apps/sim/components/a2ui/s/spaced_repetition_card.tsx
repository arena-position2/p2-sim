'use client'

import { type KeyboardEvent, useState } from 'react'
import { RotateCcw, RotateCw } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, Pill, Rich, type Tone, text } from '../shared'

type GradeOption = {
  rating: number
  label: string
  days: number
  tone: Tone
}

const GRADES: GradeOption[] = [
  { rating: 1, label: 'Forgot', days: 1, tone: 'error' },
  { rating: 2, label: 'Hard', days: 2, tone: 'warning' },
  { rating: 3, label: 'Okay', days: 4, tone: 'neutral' },
  { rating: 4, label: 'Good', days: 7, tone: 'info' },
  { rating: 5, label: 'Easy', days: 14, tone: 'success' },
]

export default function SpacedRepetitionCard({ props, emit }: AtomProps<'spaced_repetition_card'>) {
  const front = text(props.front)
  const back = text(props.back)
  const accent = color(props.accent, 'var(--aurora-accent)')

  const [flipped, setFlipped] = useState(false)
  const [graded, setGraded] = useState<GradeOption | null>(null)

  if (!front && !back) {
    return (
      <AtomCard>
        <EmptyNote>No flashcard content provided.</EmptyNote>
      </AtomCard>
    )
  }

  const toggleFlip = () => {
    setFlipped((prev) => !prev)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggleFlip()
    }
  }

  const handleRate = (option: GradeOption) => {
    setGraded(option)
    emit('select')
  }

  const handleReset = () => {
    setGraded(null)
    setFlipped(false)
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-4'>
      <div
        role='button'
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? 'Flashcard answer shown. Activate to flip back.'
            : 'Flashcard question. Activate to reveal answer.'
        }
        onClick={toggleFlip}
        onKeyDown={handleKeyDown}
        data-a2ui-motion
        className='group relative min-h-[184px] w-full cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        style={{ perspective: '1000px' }}
      >
        <div
          className='relative grid min-h-[184px] w-full transition-transform duration-500 ease-out'
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          <div
            className='col-start-1 row-start-1 flex flex-col items-center justify-center rounded-2xl border p-6 text-center'
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: `color-mix(in srgb, ${accent} 10%, var(--aurora-glass2))`,
              borderColor: `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
            }}
          >
            <div
              className='mb-2.5 inline-flex items-center gap-1.5 font-semibold text-[11px] uppercase tracking-[0.08em]'
              style={{ color: accent }}
            >
              <RotateCw aria-hidden className='size-3' />
              <span>Tap to reveal</span>
            </div>
            <div className='font-semibold text-[16px] text-[var(--aurora-text)] leading-relaxed'>
              <Rich value={front || 'Term or question'} />
            </div>
          </div>

          <div
            className='col-start-1 row-start-1 flex flex-col items-center justify-center rounded-2xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] p-6 text-center'
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className='mb-2.5 font-semibold text-[11px] text-[var(--aurora-done)] uppercase tracking-[0.08em]'>
              Answer
            </div>
            <div className='text-[14px] text-[var(--aurora-text)] leading-relaxed'>
              <Rich value={back || 'Answer or definition'} />
            </div>
          </div>
        </div>
      </div>

      {flipped ? (
        <div className='flex flex-col items-center gap-2.5'>
          <div className='font-medium text-[12px] text-[var(--aurora-text3)]'>
            {graded ? 'Review scheduled' : 'How well did you know this?'}
          </div>
          <div className='flex w-full flex-wrap justify-center gap-1.5'>
            {GRADES.map((option) => {
              const selected = graded?.rating === option.rating
              return (
                <button
                  key={option.rating}
                  type='button'
                  disabled={graded !== null && !selected}
                  aria-pressed={selected}
                  onClick={() => handleRate(option)}
                  className={`flex min-w-[64px] flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-xl border px-2.5 py-2 font-semibold text-[12px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                    selected
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-line2)] hover:bg-[var(--aurora-inset)] disabled:cursor-default disabled:opacity-40'
                  }`}
                >
                  <span>{option.label}</span>
                  <span className='font-mono font-normal text-[11px] text-[var(--aurora-text3)]'>
                    {option.days}d
                  </span>
                </button>
              )
            })}
          </div>
          {graded ? (
            <div className='mt-1 flex flex-wrap items-center justify-center gap-2'>
              <Pill tone={graded.tone}>
                Next review: {graded.days} {graded.days === 1 ? 'day' : 'days'} from now
              </Pill>
              <button
                type='button'
                onClick={handleReset}
                className='inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--aurora-line)] px-2.5 py-0.5 font-semibold text-[11px] text-[var(--aurora-text2)] hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <RotateCcw aria-hidden className='size-3' />
                Review again
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
