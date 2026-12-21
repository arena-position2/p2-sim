'use client'

import { CheckCircle2, Lightbulb, XCircle } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  list,
  num,
  optNum,
  Rich,
  rec,
  TONE,
  text,
  useAtomValue,
} from '../shared'

export default function KnowledgeCheck({ props, emit, bindings }: AtomProps<'knowledge_check'>) {
  const raw = rec(props)
  const question = text(props.question)
  const options = list(props.options)
    .map((item) => text(item))
    .filter(Boolean)
  const correct = Math.max(0, Math.min(options.length - 1, Math.round(num(props.correct, 0))))
  const explanation = text(props.explanation)

  const [selected, setSelected] = useAtomValue<number | null>(
    optNum(raw.value) ?? null,
    bindings?.value,
    null
  )

  if (!question && !options.length) {
    return (
      <AtomCard eyebrow='Knowledge check'>
        <EmptyNote>No question configured.</EmptyNote>
      </AtomCard>
    )
  }

  const answered = selected !== null && selected >= 0 && selected < options.length
  const isCorrect = answered && selected === correct

  const choose = (index: number) => {
    if (answered) return
    setSelected(index)
    emit('select')
    emit('change')
  }

  return (
    <AtomCard
      eyebrow={
        <span className='inline-flex items-center gap-1.5 text-[var(--aurora-accent)]'>
          <Lightbulb aria-hidden className='size-3.5' />
          Knowledge check
        </span>
      }
      title={question || 'Comprehension check'}
      bodyClassName='flex flex-col gap-2'
    >
      <div
        role='radiogroup'
        aria-label={question || 'Knowledge check options'}
        className='flex flex-col gap-2'
      >
        {options.map((option, index) => {
          const letter = String.fromCharCode(65 + (index % 26))
          const isThisCorrect = answered && index === correct
          const isThisWrong = answered && index === selected && index !== correct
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
              <span className='min-w-0 flex-1'>{option}</span>
              {isThisCorrect ? <CheckCircle2 aria-hidden className='size-4 shrink-0' /> : null}
              {isThisWrong ? <XCircle aria-hidden className='size-4 shrink-0' /> : null}
            </button>
          )
        })}
      </div>

      {answered ? (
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
      ) : null}
    </AtomCard>
  )
}
