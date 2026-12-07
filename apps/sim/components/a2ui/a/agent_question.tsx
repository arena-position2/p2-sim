'use client'

import { type KeyboardEvent, useState } from 'react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  bool,
  isRec,
  list,
  pick,
  text,
  useAtomValue,
} from '../shared'

type Choice = { label: string; value: string }

export default function AgentQuestion({ props, emit, bindings }: AtomProps<'agent_question'>) {
  const choices: Choice[] = list(props.options)
    .map((item, index): Choice => {
      if (isRec(item)) {
        const value = text(item.value ?? item.label, String(index))
        return { label: pick(item, 'label', 'title', 'value') || value, value }
      }
      const value = text(item)
      return { label: value, value }
    })
    .filter((choice) => choice.value.length > 0)
  const [selected, setSelected] = useAtomValue<string>(
    props.selected ?? undefined,
    bindings?.selected,
    ''
  )
  const [draft, setDraft] = useState('')
  const allowOther = bool(props.allow_other)
  const placeholder = text(props.placeholder, 'Type an answer')

  const choose = (value: string) => {
    setSelected(value)
    emit('select')
  }

  const submitAnswer = () => {
    const answer = draft.trim()
    if (!answer) return
    setDraft('')
    choose(answer)
  }

  const onDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submitAnswer()
    }
  }

  const typedAnswer =
    selected && !choices.some((choice) => choice.value === selected) ? selected : ''

  return (
    <AtomCard eyebrow='Assistant question' title={text(props.question) || undefined}>
      <div className='flex flex-col gap-2.5'>
        {choices.length ? (
          <div role='group' aria-label='Answer choices' className='flex flex-wrap gap-2'>
            {choices.map((choice) => {
              const on = choice.value === selected
              return (
                <button
                  key={choice.value}
                  type='button'
                  aria-pressed={on}
                  onClick={() => choose(choice.value)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 font-medium text-[13px] transition-colors ${
                    on
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
                  }`}
                >
                  {choice.label}
                </button>
              )
            })}
          </div>
        ) : null}
        {allowOther ? (
          <div className='flex items-center gap-2'>
            <input
              type='text'
              value={draft}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onDraftKeyDown}
              className='min-w-0 flex-1 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            />
            <ActionLink
              label='Send'
              variant='secondary'
              onClick={submitAnswer}
              disabled={!draft.trim()}
            />
          </div>
        ) : null}
        {typedAnswer ? (
          <p className='text-[12.5px] text-[var(--aurora-text2)]'>Your answer: {typedAnswer}</p>
        ) : null}
      </div>
    </AtomCard>
  )
}
