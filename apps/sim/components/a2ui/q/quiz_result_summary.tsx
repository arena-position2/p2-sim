'use client'

import { ArrowRight, BookOpen, Check, Clock, RotateCcw, Target, Trophy, X } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  num,
  optNum,
  Pill,
  pick,
  records,
  safeUrl,
  TONE,
} from '../shared'

function formatDuration(totalSecs: number): string {
  const s = Math.max(0, Math.round(totalSecs))
  const mins = Math.floor(s / 60)
  const secs = s % 60
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

export default function QuizResultSummary({ props, emit }: AtomProps<'quiz_result_summary'>) {
  const score = Math.max(0, Math.round(num(props.score, 0)))
  const total = Math.max(1, Math.round(num(props.total, 10)))
  const passMark = clamp(Math.round(num(props.pass_mark, 70)), 0, 100)
  const timeSecs = optNum(props.time_secs)
  const questions = records(props.questions).slice(0, 200)
  const nextUrl = safeUrl(props.next_url)
  const retryUrl = safeUrl(props.retry_url)

  const pct = clamp(Math.round((score / total) * 100), 0, 100)
  const passed = pct >= passMark
  const tone = passed ? TONE.success : TONE.error

  return (
    <AtomCard
      className={`border ${tone.border} ${tone.bg}`}
      bodyClassName='flex flex-col items-center gap-5 text-center'
    >
      <div className='flex flex-col items-center gap-2'>
        <div
          className={`inline-flex size-12 items-center justify-center rounded-2xl border ${tone.border} ${tone.bg} ${tone.text}`}
        >
          {passed ? (
            <Trophy aria-hidden className='size-6' />
          ) : (
            <BookOpen aria-hidden className='size-6' />
          )}
        </div>
        <Pill tone={passed ? 'success' : 'error'}>{passed ? 'Passed' : 'Keep going'}</Pill>
        <p className='max-w-[24rem] text-[13px] text-[var(--aurora-text2)]'>
          {passed
            ? 'Well done — you cleared the pass mark.'
            : `You need ${passMark}% to pass. Review the material and try again.`}
        </p>
      </div>

      <div className='flex flex-wrap items-center justify-center gap-6'>
        <div className='text-center'>
          <div
            className={`font-extrabold text-[42px] leading-none tracking-[-0.03em] ${tone.text}`}
          >
            {pct}
            <span className='font-bold text-[20px]'>%</span>
          </div>
          <div className='mt-1 text-[12px] text-[var(--aurora-text3)]'>
            {score} / {total} correct
          </div>
        </div>

        <div className='flex flex-col items-start gap-1.5 text-[13px] text-[var(--aurora-text2)]'>
          {timeSecs !== undefined ? (
            <div className='inline-flex items-center gap-1.5'>
              <Clock aria-hidden className='size-3.5 text-[var(--aurora-text3)]' />
              <span>
                Time:{' '}
                <strong className='text-[var(--aurora-text)]'>{formatDuration(timeSecs)}</strong>
              </span>
            </div>
          ) : null}
          <div className='inline-flex items-center gap-1.5'>
            <Target aria-hidden className='size-3.5 text-[var(--aurora-text3)]' />
            <span>
              Pass mark: <strong className='text-[var(--aurora-text)]'>{passMark}%</strong>
            </span>
          </div>
        </div>
      </div>

      {questions.length > 0 ? (
        <div className='w-full border-[var(--aurora-line)] border-t pt-4'>
          <div className='mb-2 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            Question breakdown
          </div>
          <div className='flex flex-wrap justify-center gap-1.5'>
            {questions.map((q, index) => {
              const ok = bool(q.correct, false)
              const qLabel = pick(q, 'label', 'title', 'question') || `Q${index + 1}`
              return (
                <span
                  key={index}
                  title={qLabel}
                  aria-label={`${qLabel}: ${ok ? 'correct' : 'incorrect'}`}
                  className={`inline-flex size-6 items-center justify-center rounded-full border font-bold text-[11px] ${
                    ok
                      ? `${TONE.success.bg} ${TONE.success.border} ${TONE.success.text}`
                      : `${TONE.error.bg} ${TONE.error.border} ${TONE.error.text}`
                  }`}
                >
                  {ok ? (
                    <Check aria-hidden className='size-3' />
                  ) : (
                    <X aria-hidden className='size-3' />
                  )}
                </span>
              )
            })}
          </div>
        </div>
      ) : null}

      {retryUrl || nextUrl ? (
        <div className='flex flex-wrap justify-center gap-2.5 pt-1'>
          {retryUrl ? (
            <ActionLink
              href={retryUrl}
              variant='secondary'
              onClick={() => emit('press')}
              label={
                <span className='inline-flex items-center gap-1.5'>
                  <RotateCcw aria-hidden className='size-3.5' />
                  Retry
                </span>
              }
            />
          ) : null}
          {nextUrl ? (
            <ActionLink
              href={nextUrl}
              variant='primary'
              onClick={() => emit('press')}
              label={
                <span className='inline-flex items-center gap-1.5'>
                  Continue
                  <ArrowRight aria-hidden className='size-3.5' />
                </span>
              }
            />
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
