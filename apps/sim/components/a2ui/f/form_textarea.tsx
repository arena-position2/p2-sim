'use client'

import { useId } from 'react'
import { type AtomProps, bool, clamp, list, num, text, useAtomValue } from '../shared'

export default function FormTextarea({ props, emit, bindings }: AtomProps<'form_textarea'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `textarea_${uid}`)
  const placeholder = text(props.placeholder)
  const rows = clamp(Math.round(num(props.rows, 4)), 2, 20)
  const hint = text(props.hint)
  const error = text(props.error)
  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')

  const propValue =
    props.value !== undefined && props.value !== null ? text(props.value) : undefined
  const initial = text(props.default_value)
  const [value, setValue] = useAtomValue<string>(propValue, bindings?.value, initial)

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
      <textarea
        id={uid}
        name={name}
        rows={rows}
        aria-label={label || placeholder || 'Text'}
        aria-invalid={error ? true : undefined}
        placeholder={placeholder || undefined}
        required={required}
        value={value ?? ''}
        onChange={(e) => {
          setValue(e.target.value)
          emit('change')
        }}
        className={`w-full min-w-0 resize-y rounded-xl border bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)] leading-relaxed outline-none transition-colors placeholder:text-[var(--aurora-text3)] focus:ring-2 ${
          error
            ? 'border-[var(--aurora-bad-text)] focus:border-[var(--aurora-bad-text)] focus:ring-[var(--aurora-bad-text)]/20'
            : 'border-[var(--aurora-line2)] focus:border-[var(--aurora-accent)] focus:ring-[var(--aurora-accent)]/20'
        }`}
      />
      {hint && !error ? <p className='text-[12px] text-[var(--aurora-text3)]'>{hint}</p> : null}
      {error ? (
        <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
          {error}
        </p>
      ) : null}
    </div>
  )
}
