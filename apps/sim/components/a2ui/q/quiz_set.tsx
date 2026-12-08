'use client'

import { useState } from 'react'
import { ArrowRight, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  isRec,
  list,
  Meter,
  num,
  pick,
  Rich,
  rec,
  records,
  safeUrl,
  TONE,
  text,
  useAtomValue,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

interface NormalizedQuestion {
  question: string
  options: string[]
  correct: number
  explanation: string
}

function normalizeQuestion(item: Record<string, unknown>, index: number): NormalizedQuestion {
  const rawOptions = list(item.options)
  const options = rawOptions
    .map((opt) =>
      typeof opt === 'string' ? opt : isRec(opt) ? pick(opt, 'label', 'text', 'value') : text(opt)
    )
    .filter(Boolean)

  const rawCorrect = item.correct ?? item.answer
  let correct = 0
  if (typeof rawCorrect === 'number' && Number.isFinite(rawCorrect)) {
    correct = clamp(Math.round(rawCorrect), 0, Math.max(0, options.length - 1))
  } else if (typeof rawCorrect === 'string') {
    const asNum = Number(rawCorrect)
    if (Number.isInteger(asNum) && asNum >= 0 && asNum < options.length) {
      correct = asNum
    } else {
      const idx = options.findIndex((opt) => opt.toLowerCase() === rawCorrect.trim().toLowerCase())
      correct = idx >= 0 ? idx : 0
    }
  }

  return {
    question: pick(item, 'question', 'text', 'title') || `Question ${index + 1}`,
    options,
    correct,
    explanation: text(item.explanation),
  }
}

export default function QuizSet({ props, emit, bindings }: AtomProps<'quiz_set'>) {
  const raw = rec(props)
  const title = text(props.title, 'Knowledge Check')
  const passScore = clamp(Math.round(num(props.pass_score, 70)), 0, 100)
  const accent = color(props.accent)
  const questions = records(props.questions)
    .map(normalizeQuestion)
    .filter((q) => q.options.length > 0)

  const initialAnswers: Record<string, number> = isRec(raw.value)
    ? (raw.value as Record<string, number>)
    : {}
  const [answers, setAnswers] = useAtomValue<Record<string, number>>(
    initialAnswers,
    bindings?.value,
    {}
  )
  const [step, setStep] = useState(0)
  const [finished, setFinished] = useState(false)

  if (!questions.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No quiz questions provided.</EmptyNote>
      </AtomCard>
    )
  }

  const currentIdx = Math.min(step, questions.length - 1)
  const current = questions[currentIdx]
  const selected = answers[String(currentIdx)]
  const answered =
    typeof selected === 'number' && selected >= 0 && selected < current.options.length
  const progressPct = finished
    ? 100
    : Math.round(((currentIdx + (answered ? 1 : 0)) / questions.length) * 100)

  const choose = (optionIndex: number) => {
    if (answered) return
    setAnswers({ ...answers, [String(currentIdx)]: optionIndex })
    emit('select')
  }

  const next = () => {
    if (currentIdx + 1 < questions.length) {
      setStep(currentIdx + 1)
    } else {
      setFinished(true)
      emit('submit')
    }
  }

  const retry = () => {
    setAnswers({})
    setStep(0)
    setFinished(false)
    emit('change')
  }

  if (finished) {
    const score = questions.reduce(
      (acc, q, idx) => (answers[String(idx)] === q.correct ? acc + 1 : acc),
      0
    )
    const pct = Math.round((score / questions.length) * 100)
    const passed = pct >= passScore
    const outcomeRaw = passed ? props.on_pass : props.on_fail
    const outcome = isRec(outcomeRaw) ? outcomeRaw : {}
    const outcomeTitle = text(outcome.title) || (passed ? 'Well done!' : 'Keep going!')
    const outcomeMessage = text(outcome.message)
    const outcomeBadge = text(outcome.badge)
    const outcomeUrl = safeUrl(outcome.url)
    const tone = passed ? TONE.success : TONE.error

    return (
      <AtomCard eyebrow={title} bodyClassName='flex flex-col items-center gap-4 text-center'>
        <Meter value={100} color={tone.solid} label='Quiz progress' />

        <div
          className={`mt-2 flex size-28 flex-col items-center justify-center rounded-full border-2 ${tone.border} ${tone.bg} ${tone.text}`}
        >
          <span className='font-extrabold text-[28px] leading-none'>{pct}%</span>
        </div>

        <div>
          <h4 className='font-bold text-[18px] text-[var(--aurora-text)]'>{outcomeTitle}</h4>
          <p className='mt-1 text-[13px] text-[var(--aurora-text2)]'>
            {score} of {questions.length} correct · {passed ? 'Passed' : `${passScore}% needed`}
          </p>
        </div>

        {outcomeMessage ? (
          <div className='w-full rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3 text-left'>
            <Rich value={outcomeMessage} className='text-[13px]' />
          </div>
        ) : null}

        {passed && outcomeBadge ? (
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-semibold text-[13px] ${tone.border} ${tone.bg} ${tone.text}`}
          >
            <Award aria-hidden className='size-4' />
            <span>{outcomeBadge}</span>
          </div>
        ) : null}

        {hasBlocks(outcomeRaw) ? (
          <div className='w-full text-left'>
            <AtomBlocks blocks={outcomeRaw} />
          </div>
        ) : null}

        <div className='flex flex-wrap justify-center gap-2.5 pt-1'>
          {outcomeUrl ? (
            <ActionLink
              href={outcomeUrl}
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
          <button
            type='button'
            onClick={retry}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-2 font-semibold text-[13px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <RotateCcw aria-hidden className='size-3.5' />
            Try again
          </button>
        </div>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      eyebrow={title}
      actions={
        <span className='font-mono font-semibold text-[11px] text-[var(--aurora-text3)]'>
          {currentIdx + 1} / {questions.length}
        </span>
      }
      bodyClassName='flex flex-col gap-3'
    >
      <Meter value={progressPct} color={accent} label='Quiz progress' />

      <div className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
        {current.question}
      </div>

      <div role='radiogroup' aria-label={current.question} className='flex flex-col gap-2'>
        {current.options.map((option, oi) => {
          const letter = String.fromCharCode(65 + (oi % 26))
          const isThisCorrect = answered && oi === current.correct
          const isThisWrong = answered && oi === selected && oi !== current.correct
          const dimmed = answered && !isThisCorrect && !isThisWrong

          let stateClasses =
            'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)]'
          if (isThisCorrect) {
            stateClasses = `${TONE.success.border} ${TONE.success.bg} ${TONE.success.text}`
          } else if (isThisWrong) {
            stateClasses = `${TONE.error.border} ${TONE.error.bg} ${TONE.error.text}`
          } else if (dimmed) {
            stateClasses =
              'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)] opacity-50'
          }

          return (
            <button
              key={oi}
              type='button'
              role='radio'
              aria-checked={selected === oi}
              disabled={answered}
              onClick={() => choose(oi)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${answered ? 'cursor-default' : 'cursor-pointer'} ${stateClasses}`}
            >
              <span className='inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-current/25 font-bold text-[11px]'>
                {letter}
              </span>
              <span className='min-w-0 flex-1'>{option}</span>
              {isThisCorrect ? <CheckCircle2 aria-hidden className='size-4 shrink-0' /> : null}
              {isThisWrong ? <XCircle aria-hidden className='size-4 shrink-0' /> : null}
            </button>
          )
        })}
      </div>

      {answered && current.explanation ? (
        <div
          role='status'
          className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 text-[13px] text-[var(--aurora-text2)]'
          style={{ borderLeftWidth: 3, borderLeftColor: accent }}
        >
          <Rich value={current.explanation} className='text-[13px]' />
        </div>
      ) : null}

      {answered ? (
        <div className='flex justify-end pt-1'>
          <button
            type='button'
            onClick={next}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 font-semibold text-[13px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            style={{ background: accent }}
          >
            <span>{currentIdx + 1 === questions.length ? 'See Results' : 'Next'}</span>
            <ArrowRight aria-hidden className='size-3.5' />
          </button>
        </div>
      ) : null}
    </AtomCard>
  )
}
