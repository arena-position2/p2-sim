'use client'

import { useId, useState } from 'react'
import { Eye, EyeOff, Search } from 'lucide-react'
import { uploadAppBuilderFiles } from '@/lib/app-builder/upload'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { type AtomProps, bool, list, text, useAtomValue } from '../shared'

const VALID_TYPES = new Set(['text', 'email', 'password', 'number', 'url'])

function fileNames(value: unknown): string[] {
  return list(value)
    .map((item) => {
      if (item && typeof item === 'object') {
        const name = 'name' in item ? text(item.name) : ''
        if (name) return name
        return 'id' in item ? text(item.id) : ''
      }
      return text(item)
    })
    .filter((name) => name.length > 0)
}

export default function FormInput({ props, emit, bindings }: AtomProps<'form_input'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `input_${uid}`)
  const rawType = text(props.type, 'text').toLowerCase()
  const inputType = VALID_TYPES.has(rawType) ? rawType : 'text'
  const placeholder = text(props.placeholder)
  const hint = text(props.hint)
  const error = text(props.error)
  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')

  const propValue = props.value !== undefined && props.value !== null ? props.value : undefined
  const initial = rawType === 'file' ? [] : text(props.default_value)
  const [rawValue, setRawValue] = useAtomValue<unknown>(propValue, bindings?.value, initial)
  const [showPassword, setShowPassword] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const value = typeof rawValue === 'string' ? rawValue : ''

  const effectiveType = inputType === 'password' && showPassword ? 'text' : inputType

  if (rawType === 'search') {
    return (
      <div className='min-w-[12rem] flex-1'>
        <div className={AURORA_UI.searchShell}>
          <Search aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
          <input
            id={uid}
            type='search'
            name={name}
            aria-label={label || placeholder || 'Search'}
            placeholder={placeholder || 'Search'}
            value={value}
            onChange={(e) => {
              setRawValue(e.target.value)
              emit('change')
            }}
            className={AURORA_UI.searchInput}
          />
        </div>
      </div>
    )
  }

  if (rawType === 'file') {
    const names = fileNames(rawValue)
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
          type='file'
          name={name}
          multiple
          aria-label={label || placeholder || name}
          aria-invalid={error || uploadError ? true : undefined}
          required={required && names.length === 0}
          onChange={(event) => {
            const files = event.target.files ? Array.from(event.target.files) : []
            event.target.value = ''
            if (files.length === 0) return
            void uploadAppBuilderFiles(files).then((uploaded) => {
              if (uploaded.length === 0) {
                setUploadError('The file could not be uploaded.')
                return
              }
              setUploadError('')
              setRawValue(uploaded)
              emit('change')
            })
          }}
          className='block w-full min-w-0 text-[13px] text-[var(--aurora-text)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--aurora-glass2)] file:px-3 file:py-1.5 file:text-[13px] file:text-[var(--aurora-text)]'
        />
        {names.length > 0 ? (
          <p className='text-[12px] text-[var(--aurora-text2)]'>{names.join(', ')}</p>
        ) : null}
        {hint && !error && !uploadError ? (
          <p className='text-[12px] text-[var(--aurora-text3)]'>{hint}</p>
        ) : null}
        {error || uploadError ? (
          <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
            {error || uploadError}
          </p>
        ) : null}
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
      <div className='relative flex min-w-0 items-center'>
        <input
          id={uid}
          type={effectiveType}
          name={name}
          aria-label={label || placeholder || name}
          aria-invalid={error ? true : undefined}
          placeholder={placeholder || undefined}
          required={required}
          value={value}
          onChange={(e) => {
            setRawValue(e.target.value)
            emit('change')
          }}
          className={`h-10 w-full min-w-0 rounded-xl border bg-[var(--aurora-inset)] px-3 text-[13px] text-[var(--aurora-text)] outline-none transition-colors placeholder:text-[var(--aurora-text3)] focus:ring-2 ${
            inputType === 'password' ? 'pr-9' : ''
          } ${
            error
              ? 'border-[var(--aurora-bad-text)] focus:border-[var(--aurora-bad-text)] focus:ring-[var(--aurora-bad-text)]/20'
              : 'border-[var(--aurora-line2)] focus:border-[var(--aurora-accent)] focus:ring-[var(--aurora-accent)]/20'
          }`}
        />
        {inputType === 'password' ? (
          <button
            type='button'
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword((prev) => !prev)}
            className='absolute right-2.5 inline-flex cursor-pointer items-center justify-center rounded p-1 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {showPassword ? <EyeOff className='size-3.5' /> : <Eye className='size-3.5' />}
          </button>
        ) : null}
      </div>
      {hint && !error ? <p className='text-[12px] text-[var(--aurora-text3)]'>{hint}</p> : null}
      {error ? (
        <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
          {error}
        </p>
      ) : null}
    </div>
  )
}
