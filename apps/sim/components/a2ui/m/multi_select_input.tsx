'use client'

import { useId, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  pick,
  rec,
  text,
  useAtomValue,
} from '../shared'

interface SelectOption {
  value: string
  label: string
}

export default function MultiSelectInput({
  props,
  emit,
  bindings,
}: AtomProps<'multi_select_input'>) {
  const inputId = useId()
  const raw = rec(props)
  const label = text(props.label)
  const placeholder = text(props.placeholder) || 'Filter or add option…'

  const options: SelectOption[] = list(props.options)
    .map((o) => {
      if (isRec(o)) {
        const val = pick(o, 'value', 'id', 'label', 'name')
        const lbl = pick(o, 'label', 'name', 'value', 'id')
        return val ? { value: val, label: lbl || val } : null
      }
      const s = text(o).trim()
      return s ? { value: s, label: s } : null
    })
    .filter((o): o is SelectOption => o !== null)

  const labelByValue = new Map(options.map((o) => [o.value, o.label]))
  const valueByLabel = new Map(options.map((o) => [o.label.toLowerCase(), o.value]))

  const normalizeSelected = (src: unknown): string[] => {
    const out: string[] = []
    for (const item of list(src)) {
      const s = text(item).trim()
      if (!s) continue
      const mapped = labelByValue.has(s) ? s : (valueByLabel.get(s.toLowerCase()) ?? s)
      if (!out.includes(mapped)) out.push(mapped)
    }
    return out
  }

  const propVal = Array.isArray(raw.value) ? normalizeSelected(raw.value) : undefined
  const initialSelected = normalizeSelected(raw.value ?? props.selected)
  const [selected, setSelected] = useAtomValue<string[]>(propVal, bindings?.value, initialSelected)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const selectedSet = new Set(selected)
  const q = query.trim().toLowerCase()
  const filtered = options.filter(
    (o) => !q || o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
  )

  const updateSelected = (next: string[]) => {
    setSelected(next)
    emit('change')
  }

  const toggleValue = (val: string) => {
    if (selectedSet.has(val)) {
      updateSelected(selected.filter((v) => v !== val))
    } else {
      updateSelected([...selected, val])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered.length > 0) {
      e.preventDefault()
      const target = filtered[Math.min(activeIndex, filtered.length - 1)]
      if (target) toggleValue(target.value)
    } else if (e.key === 'Backspace' && !query && selected.length > 0) {
      updateSelected(selected.slice(0, -1))
    } else if (e.key === 'Escape') {
      setQuery('')
    }
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-2.5'>
      {label ? (
        <label htmlFor={inputId} className='font-semibold text-[13px] text-[var(--aurora-text)]'>
          {label}
        </label>
      ) : null}

      {!options.length && !selected.length ? (
        <EmptyNote>No options provided.</EmptyNote>
      ) : (
        <div className='overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'>
          <div className='flex min-h-[42px] flex-wrap items-center gap-1.5 border-[var(--aurora-line)] border-b bg-[var(--aurora-panel)] px-2.5 py-2'>
            {selected.map((val) => {
              const chipLabel = labelByValue.get(val) ?? val
              return (
                <span
                  key={val}
                  className='inline-flex h-6 max-w-full items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] pr-1 pl-2.5 font-medium text-[12px] text-[var(--aurora-text)]'
                >
                  <span className='truncate'>{chipLabel}</span>
                  <button
                    type='button'
                    onClick={() => toggleValue(val)}
                    aria-label={`Remove ${chipLabel}`}
                    className='inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--aurora-text3)] hover:bg-[var(--aurora-line)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    <X className='size-3' />
                  </button>
                </span>
              )
            })}

            <div className='flex min-w-[110px] flex-1 items-center gap-1.5 px-1'>
              <Search className='size-3.5 shrink-0 text-[var(--aurora-text3)]' aria-hidden='true' />
              <input
                id={inputId}
                type='search'
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleKeyDown}
                placeholder={selected.length ? 'Filter options…' : placeholder}
                aria-label={label || 'Filter options'}
                className='w-full min-w-0 bg-transparent text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus:outline-none'
              />
            </div>
          </div>

          <div
            role='listbox'
            aria-multiselectable='true'
            aria-label={label || 'Options'}
            className='max-h-56 divide-y divide-[var(--aurora-line)] overflow-y-auto'
          >
            {filtered.length ? (
              filtered.map((opt, idx) => {
                const isSelected = selectedSet.has(opt.value)
                const isActive = idx === activeIndex
                return (
                  <button
                    key={opt.value}
                    type='button'
                    role='option'
                    aria-selected={isSelected}
                    onClick={() => toggleValue(opt.value)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset ${
                      isActive ? 'bg-[var(--aurora-inset)]' : ''
                    }`}
                  >
                    <span
                      aria-hidden='true'
                      className={`inline-flex size-4 shrink-0 items-center justify-center rounded border ${
                        isSelected
                          ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white'
                          : 'border-[var(--aurora-line2)] bg-transparent'
                      }`}
                    >
                      {isSelected ? <Check className='size-3' /> : null}
                    </span>
                    <span className='min-w-0 flex-1 truncate text-[var(--aurora-text)]'>
                      {opt.label}
                    </span>
                  </button>
                )
              })
            ) : (
              <div className='px-3 py-4 text-center text-[12px] text-[var(--aurora-text3)]'>
                No matching options.
              </div>
            )}
          </div>
        </div>
      )}
    </AtomCard>
  )
}
