'use client'

import { useId } from 'react'
import { type AtomProps, bool, isRec, list, text, useAtomValue } from '../shared'

const INPUT_CLASS =
  'h-10 w-full min-w-0 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 text-[13px] text-[var(--aurora-text)] outline-none transition-colors focus:border-[var(--aurora-accent)] focus:ring-2 focus:ring-[var(--aurora-accent)]/20'

function normalizeDateValue(raw: unknown): string | undefined {
  if (raw === undefined || raw === null) return undefined
  if (isRec(raw)) {
    const start = text(raw.start ?? raw.from)
    const end = text(raw.end ?? raw.to)
    return start || end ? `${start}..${end}` : ''
  }
  return text(raw)
}

export default function FormDatePicker({ props, emit, bindings }: AtomProps<'form_date_picker'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `date_${uid}`)
  const mode = text(props.mode, 'single').toLowerCase() === 'range' ? 'range' : 'single'
  const placeholder = text(props.placeholder)
  const minDate = text(props.min ?? props.min_date)
  const maxDate = text(props.max ?? props.max_date)
  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')

  const propValue = normalizeDateValue(props.value)
  const initial = normalizeDateValue(props.default_value) ?? ''
  const [value, setValue] = useAtomValue<string>(propValue, bindings?.value, initial)

  if (mode === 'range') {
    const [fromVal = '', toVal = ''] = (value ?? '').split('..')
    const updateRange = (nextFrom: string, nextTo: string) => {
      setValue(nextFrom || nextTo ? `${nextFrom}..${nextTo}` : '')
      emit('change')
    }

    return (
      <div className='flex min-w-0 flex-col gap-1.5'>
        {label ? (
          <div className='font-medium text-[13px] text-[var(--aurora-text2)] leading-5'>
            {label}
            {required ? <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span> : null}
          </div>
        ) : null}
        <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
          <div className='flex min-w-0 flex-col gap-1'>
            <label
              htmlFor={`${uid}-from`}
              className='font-medium text-[11px] text-[var(--aurora-text3)]'
            >
              From
            </label>
            <input
              id={`${uid}-from`}
              type='date'
              name={`${name}_from`}
              aria-label={label ? `${label} From` : 'From date'}
              min={minDate || undefined}
              max={toVal || maxDate || undefined}
              required={required}
              value={fromVal}
              onChange={(e) => updateRange(e.target.value, toVal)}
              className={INPUT_CLASS}
            />
          </div>
          <div className='flex min-w-0 flex-col gap-1'>
            <label
              htmlFor={`${uid}-to`}
              className='font-medium text-[11px] text-[var(--aurora-text3)]'
            >
              To
            </label>
            <input
              id={`${uid}-to`}
              type='date'
              name={`${name}_to`}
              aria-label={label ? `${label} To` : 'To date'}
              min={fromVal || minDate || undefined}
              max={maxDate || undefined}
              required={required}
              value={toVal}
              onChange={(e) => updateRange(fromVal, e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='flex min-w-0 flex-col gap-1.5'>
      {label ? (
        <label
          htmlFor={uid}
          className='font-medium text-[13px] text-[var(--aurora-text2)] leading-5'
        >
          {label}
          {required ? <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span> : null}
        </label>
      ) : null}
      <input
        id={uid}
        type='date'
        name={name}
        aria-label={label || placeholder || 'Date'}
        placeholder={placeholder || undefined}
        min={minDate || undefined}
        max={maxDate || undefined}
        required={required}
        value={value ?? ''}
        onChange={(e) => {
          setValue(e.target.value)
          emit('change')
        }}
        className={INPUT_CLASS}
      />
    </div>
  )
}
