'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import { Lightbulb, RotateCcw } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  text,
  useAtomValue,
} from '../shared'

function parseAccepted(raw: unknown): string[][] {
  const arr = list(raw)
  return arr.map((entry) => {
    if (Array.isArray(entry)) return entry.map((v) => text(v).trim()).filter(Boolean)
    if (isRec(entry)) {
      const val = pick(entry, 'answer', 'text', 'value', 'label')
      return val ? [val.trim()] : []
    }
    const s = text(entry).trim()
    return s ? [s] : []
  })
}

const BLANK_RE = /\{blank\}|\{\{[^}]+\}\}|_{3,}/g

export default function FillInBlank({ props, emit, bindings }: AtomProps<'fill_in_blank'>) {
  const template = pick(props, 'template', 'text', 'sentence')
  const title = pick(props, 'title', 'label') || 'Fill in the blank'
  const hint = text(props.hint)
  const caseSensitive = bool(props.case_sensitive, false)
  const accepted = parseAccepted(props.answers)

  const parts = template ? template.split(BLANK_RE) : []
  const blankCount = Math.max(0, parts.length - 1)

  const [values, setValues] = useAtomValue<string[]>(
    Array.isArray(props.value) ? props.value.map((v) => text(v)) : undefined,
    bindings?.value,
    Array.from({ length: blankCount }, () => '')
  )
  const [checked, setChecked] = useState(false)

  if (!template) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No exercise template provided.</EmptyNote>
      </AtomCard>
    )
  }

  const normalizedValues = Array.from({ length: blankCount }, (_, i) => values[i] ?? '')

  const isBlankCorrect = (idx: number): boolean => {
    const userVal = normalizedValues[idx]?.trim() ?? ''
    const options = accepted[idx] ?? []
    if (!options.length) return userVal.length > 0
    return options.some((opt) =>
      caseSensitive ? opt === userVal : opt.toLowerCase() === userVal.toLowerCase()
    )
  }

  const correctCount = checked ? normalizedValues.filter((_, i) => isBlankCorrect(i)).length : 0

  const updateBlank = (idx: number, val: string) => {
    const next = [...normalizedValues]
    next[idx] = val
    setValues(next)
    if (checked) setChecked(false)
    emit('change')
  }

  const handleCheck = () => {
    setChecked(true)
    emit('submit')
  }

  const handleReset = () => {
    setValues(Array.from({ length: blankCount }, () => ''))
    setChecked(false)
    emit('change')
  }

  return (
    <AtomCard
      title={title}
      actions={
        checked && blankCount > 0 ? (
          <Pill
            tone={correctCount === blankCount ? 'success' : correctCount > 0 ? 'warning' : 'error'}
          >
            {correctCount} / {blankCount} correct
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3.5'
    >
      <p className='text-[14px] text-[var(--aurora-text)] leading-9'>
        {parts.map((segment, idx) => (
          <span key={idx}>
            {segment}
            {idx < blankCount ? (
              <input
                type='text'
                value={normalizedValues[idx]}
                onChange={(e) => updateBlank(idx, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheck()
                }}
                aria-label={`Blank ${idx + 1}`}
                placeholder='…'
                autoComplete='off'
                className={cn(
                  'mx-1 inline-block w-28 rounded-lg border px-2.5 py-0.5 font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] sm:w-32',
                  !checked
                    ? 'border-[var(--aurora-line2)] bg-[var(--aurora-inset)] text-[var(--aurora-text)]'
                    : isBlankCorrect(idx)
                      ? 'border-[var(--aurora-done)] bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                      : 'border-[var(--aurora-bad-text)] bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]'
                )}
              />
            ) : null}
          </span>
        ))}
      </p>

      {hint ? (
        <div className='flex items-start gap-2 rounded-xl bg-[var(--aurora-glass2)] px-3 py-2 text-[12px] text-[var(--aurora-text2)]'>
          <Lightbulb className='mt-0.5 size-3.5 shrink-0 text-[var(--aurora-warn-text)]' />
          <span>{hint}</span>
        </div>
      ) : null}

      {blankCount > 0 ? (
        <div className='flex flex-wrap items-center gap-2'>
          <button
            type='button'
            onClick={handleCheck}
            className='cursor-pointer rounded-full bg-[image:var(--aurora-grad-primary)] px-4 py-1.5 font-semibold text-[12px] text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            Check answers
          </button>
          <button
            type='button'
            onClick={handleReset}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <RotateCcw className='size-3' />
            Reset
          </button>
        </div>
      ) : null}
    </AtomCard>
  )
}
