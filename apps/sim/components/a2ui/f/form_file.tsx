'use client'

import { useId, useState } from 'react'
import { type AtomProps, bool, list, text, useAtomValue } from '../shared'

/** Largest file the app keeps in form state, matching the test-run inline limit. */
const MAX_FILE_BYTES = 10 * 1024 * 1024

export default function FormFile({ props, emit, bindings }: AtomProps<'form_file'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `file_${uid}`)
  const placeholder = text(props.placeholder)
  const hint = text(props.hint)
  const error = text(props.error)
  const rules = list(props.rules).map((rule) => text(rule).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')
  const [value, setValue] = useAtomValue<string>(
    props.value !== undefined && props.value !== null ? text(props.value) : undefined,
    bindings?.value,
    ''
  )
  const [sizeError, setSizeError] = useState('')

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
        name={name}
        type='file'
        aria-label={label || placeholder || 'File'}
        aria-invalid={error ? true : undefined}
        required={required}
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (!file) {
            setValue('')
            emit('change')
            return
          }
          if (file.size > MAX_FILE_BYTES) {
            setValue('')
            setSizeError('This file is larger than 10 MB.')
            emit('change')
            return
          }
          setSizeError('')
          const reader = new FileReader()
          reader.onload = () => {
            setValue(typeof reader.result === 'string' ? reader.result : '')
            emit('change')
          }
          reader.readAsDataURL(file)
        }}
        className='w-full min-w-0 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)]'
      />
      {value ? (
        <p className='truncate text-[12px] text-[var(--aurora-text3)]'>
          {placeholder || 'File selected'}
        </p>
      ) : null}
      {hint && !error ? <p className='text-[12px] text-[var(--aurora-text3)]'>{hint}</p> : null}
      {error || sizeError ? (
        <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
          {error || sizeError}
        </p>
      ) : null}
    </div>
  )
}
