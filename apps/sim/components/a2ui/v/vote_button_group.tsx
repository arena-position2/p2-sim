'use client'

import { useId } from 'react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  optNum,
  pick,
  rec,
  text,
  useAtomValue,
} from '../shared'

interface VoteOption {
  label: string
  value: string
  selected: boolean
  votes?: number
}

export default function VoteButtonGroup({ props, emit, bindings }: AtomProps<'vote_button_group'>) {
  const raw = rec(props)
  const groupId = useId()
  const title = pick(raw, 'title', 'question', 'label')
  const variant = text(props.style, 'pill').trim().toLowerCase()
  const allowMulti = bool(props.allow_multi, false)

  const options: VoteOption[] = itemsOf(raw, 'options', 'items', 'choices')
    .map((item, idx) => {
      const label = pick(item, 'label', 'title', 'name', 'value') || `Option ${idx + 1}`
      const value = pick(item, 'value', 'id') || label
      const selected = bool(item.selected, false)
      const votes = optNum(item.votes)
      return { label, value, selected, votes }
    })
    .filter((o) => Boolean(o.label))

  const initialSingle = options.find((o) => o.selected)?.value ?? ''
  const initialMulti = options.filter((o) => o.selected).map((o) => o.value)
  const initialValue: string | string[] = allowMulti ? initialMulti : initialSingle

  const controlledProp =
    raw.value !== undefined && raw.value !== null
      ? Array.isArray(raw.value)
        ? raw.value.map((v) => text(v))
        : text(raw.value)
      : undefined

  const [value, setValue] = useAtomValue<string | string[]>(
    controlledProp,
    bindings?.value,
    initialValue
  )

  if (!options.length) {
    return <EmptyNote>No voting options provided.</EmptyNote>
  }

  const selectedSet = new Set(Array.isArray(value) ? value : value ? [value] : [])

  const handleToggle = (optValue: string) => {
    if (allowMulti) {
      const next = new Set(selectedSet)
      if (next.has(optValue)) next.delete(optValue)
      else next.add(optValue)
      setValue(Array.from(next))
    } else {
      setValue(optValue)
    }
    emit('change')
  }

  const isNeon = variant === 'neon'
  const isDefault = variant === 'default'

  const inner = (
    <fieldset className='min-w-0 border-0 p-0'>
      {title ? (
        <legend
          className={`mb-3 font-semibold text-[12px] uppercase tracking-[0.07em] ${
            isNeon ? 'text-slate-400' : 'text-[var(--aurora-text3)]'
          }`}
        >
          {title}
        </legend>
      ) : null}
      <div
        role={allowMulti ? 'group' : 'radiogroup'}
        aria-label={title || 'Vote options'}
        className='flex flex-wrap gap-2'
      >
        {options.map((opt, idx) => {
          const checked = selectedSet.has(opt.value)
          const inputId = `${groupId}-vote-${idx}`
          const voteCount =
            opt.votes !== undefined ? opt.votes + (checked && !opt.selected ? 1 : 0) : undefined

          const optionClass = isNeon
            ? checked
              ? 'rounded-lg border-cyan-400 bg-cyan-950/50 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.28)]'
              : 'rounded-lg border-slate-800 bg-slate-900/90 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200'
            : isDefault
              ? checked
                ? 'rounded-lg border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                : 'rounded-lg border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text)] hover:border-[var(--aurora-line2)]'
              : checked
                ? 'rounded-full border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white'
                : 'rounded-full border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/60'

          return (
            <label
              key={`${opt.value}-${idx}`}
              htmlFor={inputId}
              className={`relative inline-flex cursor-pointer items-center gap-2 border px-4 py-2 font-medium text-[13px] transition-all focus-within:ring-2 focus-within:ring-[var(--aurora-accent)] focus-within:ring-offset-1 ${optionClass}`}
            >
              <input
                id={inputId}
                type={allowMulti ? 'checkbox' : 'radio'}
                name={`vote-${groupId}`}
                value={opt.value}
                checked={checked}
                onChange={() => handleToggle(opt.value)}
                className='sr-only'
              />
              <span>{opt.label}</span>
              {voteCount !== undefined ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-semibold text-[11px] ${
                    checked && !isNeon && !isDefault
                      ? 'bg-white/20 text-white'
                      : isNeon
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-[var(--aurora-inset)] text-[var(--aurora-text3)]'
                  }`}
                >
                  {voteCount}
                </span>
              ) : null}
            </label>
          )
        })}
      </div>
    </fieldset>
  )

  if (isNeon) {
    return (
      <section className='min-w-0 rounded-2xl border border-slate-800 bg-slate-950 p-4 sm:p-5'>
        {inner}
      </section>
    )
  }

  return <AtomCard>{inner}</AtomCard>
}
