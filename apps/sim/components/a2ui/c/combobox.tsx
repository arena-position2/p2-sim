'use client'

import { useId, useMemo, useState } from 'react'
import { cn } from '@sim/emcn'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  list,
  pick,
  records,
  text,
  useAtomValue,
} from '../shared'

type Option = { value: string; label: string; description: string }

export default function Combobox({ props, bindings, emit }: AtomProps<'combobox'>) {
  const id = useId()
  const label = text(props.label)
  const placeholder = text(props.placeholder, 'Search options…')
  const required = list(props.rules).some((r) => text(r).toLowerCase() === 'required')

  const options = useMemo<Option[]>(
    () =>
      records(props.options)
        .map((o, i) => {
          const val = pick(o, 'value', 'id', 'label', 'name') || `opt-${i}`
          const lbl = pick(o, 'label', 'name', 'title', 'value') || val
          return { value: val, label: lbl, description: pick(o, 'description', 'hint', 'subtitle') }
        })
        .filter((o) => o.label),
    [props.options]
  )

  const [selected, setSelected] = useAtomValue<string>(
    text(props.selected) || undefined,
    bindings?.selected ?? bindings?.value,
    text(props.selected)
  )
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)

  const selectedOption = options.find((o) => o.value === selected)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
    )
  }, [options, query])

  const selectOption = (opt: Option) => {
    setSelected(opt.value)
    setQuery('')
    emit('change')
  }

  if (!options.length) {
    return (
      <AtomCard title={label || undefined}>
        <EmptyNote>No options available.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-2'>
      {label ? (
        <label
          htmlFor={`${id}-input`}
          className='block font-semibold text-[13px] text-[var(--aurora-text)]'
        >
          {label}
          {required ? <span className='ml-1 text-[var(--aurora-bad-text)]'>*</span> : null}
        </label>
      ) : null}
      <div className='overflow-hidden rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-panel)]'>
        <div className='flex items-center gap-2 border-[var(--aurora-line)] border-b px-3 py-2'>
          <Search className='size-4 shrink-0 text-[var(--aurora-text3)]' aria-hidden />
          <input
            id={`${id}-input`}
            type='text'
            role='combobox'
            aria-expanded={open}
            aria-controls={`${id}-listbox`}
            aria-autocomplete='list'
            value={query}
            placeholder={selectedOption ? selectedOption.label : placeholder}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
              setOpen(true)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setOpen(true)
                setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActiveIndex((prev) => Math.max(0, prev - 1))
              } else if (e.key === 'Enter' && open && filtered[activeIndex]) {
                e.preventDefault()
                selectOption(filtered[activeIndex])
              } else if (e.key === 'Escape') {
                setOpen(false)
              }
            }}
            className='min-w-0 flex-1 bg-transparent text-[13px] text-[var(--aurora-text)] outline-none placeholder:text-[var(--aurora-text3)]'
          />
          {selected && !query ? (
            <button
              type='button'
              aria-label='Clear selection'
              onClick={() => {
                setSelected('')
                emit('change')
              }}
              className='rounded p-0.5 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)] focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <X className='size-3.5' />
            </button>
          ) : null}
          <button
            type='button'
            aria-label={open ? 'Collapse options' : 'Expand options'}
            onClick={() => setOpen((prev) => !prev)}
            className='rounded p-0.5 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)] focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
        </div>

        {open ? (
          <ul id={`${id}-listbox`} className='max-h-60 overflow-y-auto py-1'>
            {filtered.length ? (
              filtered.map((opt, index) => {
                const isSelected = opt.value === selected
                const isActive = index === activeIndex
                return (
                  <li key={opt.value} aria-selected={isSelected}>
                    <button
                      type='button'
                      onClick={() => selectOption(opt)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        'flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] transition-colors',
                        isSelected
                          ? 'bg-[var(--aurora-selected)] font-semibold text-[var(--aurora-accent)]'
                          : isActive
                            ? 'bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
                            : 'text-[var(--aurora-text)] hover:bg-[var(--aurora-glass2)]'
                      )}
                    >
                      <span className='flex size-4 shrink-0 items-center justify-center'>
                        {isSelected ? (
                          <Check className='size-3.5 text-[var(--aurora-accent)]' />
                        ) : null}
                      </span>
                      <span className='min-w-0 flex-1 truncate'>{opt.label}</span>
                      {opt.description ? (
                        <span className='truncate text-[11px] text-[var(--aurora-text3)]'>
                          {opt.description}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })
            ) : (
              <li className='px-3 py-4 text-center text-[12px] text-[var(--aurora-text3)]'>
                No matching options
              </li>
            )}
          </ul>
        ) : null}
      </div>
      {selectedOption ? (
        <div className='text-[12px] text-[var(--aurora-text3)]'>
          Selected:{' '}
          <span className='font-medium text-[var(--aurora-text)]'>{selectedOption.label}</span>
        </div>
      ) : null}
    </AtomCard>
  )
}
