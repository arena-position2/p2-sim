'use client'

import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  num,
  optNum,
  pick,
  Rich,
  rec,
  TONE,
  text,
  useAtomValue,
} from '../shared'

function optionLabel(item: unknown): string {
  if (typeof item === 'string') return item
  if (isRec(item)) return pick(item, 'label', 'text', 'title', 'value')
  return text(item)
}

export default function QuizQuestion({ props, emit, bindings }: AtomProps<'quiz_question'>) {
  const raw = rec(props)
  const question = pick(raw, 'question', 'title', 'text')
  const options = list(props.options).map(optionLabel).filter(Boolean)
  const correct = options.length
    ? Math.max(0, Math.min(options.length - 1, Math.round(num(props.correct, 0))))
    : 0
  const explanation = text(props.explanation)
  const variant = text(props.style, 'default').toLowerCase()

  const [selected, setSelected] = useAtomValue<number | null>(
    optNum(raw.value) ?? null,
    bindings?.value,
    null
  )

  if (!question && !options.length) {
    return (
      <AtomCard eyebrow='Question'>
        <EmptyNote>No quiz question configured.</EmptyNote>
      </AtomCard>
    )
  }

  const answered = selected !== null && selected >= 0 && selected < options.length
  const isCorrect = answered && selected === correct
  const isDark = variant === 'dark'
  const isMinimal = variant === 'minimal'

  const choose = (index: number) => {
    if (answered) return
    setSelected(index)
    emit('select')
    emit('submit')
  }

  const reset = () => {
    setSelected(null)
    emit('change')
  }

  return (
    <AtomCard
      eyebrow={isMinimal ? undefined : 'Question'}
      title={question || 'Quiz question'}
      className={
        isDark
          ? '!border-slate-800 !bg-[#0f172a] !text-slate-100 [&_*]:!border-slate-700'
          : isMinimal
            ? '!border-transparent !bg-transparent !shadow-none !p-0'
            : undefined
      }
      actions={
        answered ? (
          <button
            type='button'
            onClick={reset}
            className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <RotateCcw aria-hidden className='size-3' />
            Retry
          </button>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-2'
    >
      <div
        role='radiogroup'
        aria-label={question || 'Quiz options'}
        className='flex flex-col gap-2'
      >
        {options.map((option, index) => {
          const letter = String.fromCharCode(65 + (index % 26))
          const isThisCorrect = answered && index === correct
          const isThisWrong = answered && index === selected && index !== correct
          const dimmed = answered && !isThisCorrect && !isThisWrong

          let stateClasses = isDark
            ? 'border-slate-700 bg-slate-900/70 text-slate-100 hover:border-indigo-400/60 hover:bg-slate-800/80'
            : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)]'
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
              key={index}
              type='button'
              role='radio'
              aria-checked={selected === index}
              disabled={answered}
              onClick={() => choose(index)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${answered ? 'cursor-default' : 'cursor-pointer'} ${stateClasses}`}
            >
              <span className='inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-current/25 font-bold text-[11px]'>
                {letter}
              </span>
              <span className={`min-w-0 flex-1 ${isThisWrong ? 'line-through' : ''}`}>
                {option}
              </span>
              {isThisCorrect ? <CheckCircle2 aria-hidden className='size-4 shrink-0' /> : null}
              {isThisWrong ? <XCircle aria-hidden className='size-4 shrink-0' /> : null}
            </button>
          )
        })}
      </div>

      {!answered ? (
        <p className='mt-1 text-[12px] text-[var(--aurora-text3)]'>
          Select an option to reveal the answer.
        </p>
      ) : (
        <div
          role='status'
          className={`mt-1 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px] leading-relaxed ${
            isCorrect
              ? `${TONE.success.bg} ${TONE.success.border} ${TONE.success.text}`
              : `${TONE.error.bg} ${TONE.error.border} ${TONE.error.text}`
          }`}
        >
          {isCorrect ? (
            <CheckCircle2 aria-hidden className='mt-0.5 size-4 shrink-0' />
          ) : (
            <XCircle aria-hidden className='mt-0.5 size-4 shrink-0' />
          )}
          <div className='min-w-0 flex-1'>
            <span className='font-semibold'>{isCorrect ? 'Correct!' : 'Not quite.'}</span>
            {explanation ? (
              <Rich
                value={explanation}
                className='mt-0.5 text-[13px] text-current leading-relaxed'
              />
            ) : null}
          </div>
        </div>
      )}
    </AtomCard>
  )
}
