'use client'

import { useState } from 'react'
import { Briefcase, ChevronDown, ChevronUp } from 'lucide-react'
import { AtomCard, type AtomProps, color, Eyebrow, isRec, list, pick, Rich, text } from '../shared'

export default function CaseStudyCard({ props, emit }: AtomProps<'case_study_card'>) {
  const title = text(props.title, 'Case Study')
  const situation = text(props.situation)
  const dataPoints = list(props.data_points).filter(isRec)
  const questions = list(props.questions)
    .map((q) => (isRec(q) ? pick(q, 'question', 'text', 'label') : text(q)))
    .filter(Boolean)
  const modelAnswer = text(props.model_answer)
  const accent = color(props.accent)

  const [showAnswer, setShowAnswer] = useState(false)

  return (
    <AtomCard
      eyebrow={
        <span className='inline-flex items-center gap-1.5' style={{ color: accent }}>
          <Briefcase className='size-3.5' aria-hidden />
          Case Study
        </span>
      }
      title={title}
      style={{ boxShadow: `inset 0 2px 0 0 color-mix(in srgb, ${accent} 55%, transparent)` }}
      bodyClassName='flex flex-col divide-y divide-[var(--aurora-line)]'
    >
      {situation ? (
        <div className='pb-4'>
          <Eyebrow>Situation</Eyebrow>
          <Rich value={situation} className='text-[13.5px] text-[var(--aurora-text)] leading-6' />
        </div>
      ) : null}

      {dataPoints.length > 0 ? (
        <div className='py-4'>
          <Eyebrow>Key Data</Eyebrow>
          <div className='mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3'>
            {dataPoints.map((dp, i) => {
              const dpLabel = pick(dp, 'label', 'name', 'title')
              const dpValue = pick(dp, 'value', 'metric')
              const dpNote = pick(dp, 'note', 'subtitle', 'description')
              return (
                <div
                  key={i}
                  className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'
                >
                  {dpLabel ? (
                    <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-wider'>
                      {dpLabel}
                    </div>
                  ) : null}
                  <div className='mt-0.5 font-bold text-[16px]' style={{ color: accent }}>
                    {dpValue || '—'}
                  </div>
                  {dpNote ? (
                    <div className='mt-0.5 text-[11px] text-[var(--aurora-text2)]'>{dpNote}</div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      ) : null}

      {questions.length > 0 ? (
        <div className='py-4'>
          <Eyebrow>Analysis Questions</Eyebrow>
          <ol className='mt-2 flex flex-col gap-2'>
            {questions.map((q, i) => (
              <li
                key={i}
                className='flex gap-2.5 text-[13.5px] text-[var(--aurora-text2)] leading-6'
              >
                <span className='shrink-0 font-bold font-mono' style={{ color: accent }}>
                  {i + 1}.
                </span>
                <span className='min-w-0 flex-1 text-[var(--aurora-text)]'>{q}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {modelAnswer ? (
        <div className='pt-4'>
          <button
            type='button'
            aria-expanded={showAnswer}
            onClick={() => {
              setShowAnswer((prev) => !prev)
              emit('press')
            }}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-[12.5px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {showAnswer ? (
              <>
                Hide model answer <ChevronUp className='size-3.5' aria-hidden />
              </>
            ) : (
              <>
                Show model answer <ChevronDown className='size-3.5' aria-hidden />
              </>
            )}
          </button>
          {showAnswer ? (
            <div
              className='mt-2.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-4 py-3'
              style={{ borderLeftWidth: 3, borderLeftColor: accent }}
            >
              <Rich
                value={modelAnswer}
                className='text-[13px] text-[var(--aurora-text2)] leading-6'
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
