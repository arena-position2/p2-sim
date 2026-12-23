'use client'

import { useId, useState } from 'react'
import { Eye, EyeOff, Search } from 'lucide-react'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { type AtomProps, bool, list, text, useAtomValue } from '../shared'

const VALID_TYPES = new Set(['text', 'email', 'password', 'number', 'url'])
const MAX_FILE_BYTES = 10 * 1024 * 1024

interface UploadedFile {
  type: 'file'
  name: string
  mime: string
  data: string
}

function readFile(file: File): Promise<UploadedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      resolve({
        type: 'file',
        name: file.name,
        mime: file.type || 'application/octet-stream',
        data: typeof reader.result === 'string' ? reader.result : '',
      })
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'))
    reader.readAsDataURL(file)
  })
}

function uploadedFiles(value: unknown): UploadedFile[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const record = item as Record<string, unknown>
    const name = typeof record.name === 'string' ? record.name : ''
    if (!name) return []
    return [
      {
        type: 'file' as const,
        name,
        mime: typeof record.mime === 'string' ? record.mime : 'application/octet-stream',
        data: typeof record.data === 'string' ? record.data : '',
      },
    ]
  })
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

  const propValue =
    props.value !== undefined && props.value !== null ? text(props.value) : undefined
  const initial = text(props.default_value)
  const [value, setValue] = useAtomValue<string>(propValue, bindings?.value, initial)
  const [files, setFiles] = useAtomValue<unknown[]>(
    Array.isArray(props.value) ? props.value : undefined,
    bindings?.value,
    []
  )
  const [fileError, setFileError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const effectiveType = inputType === 'password' && showPassword ? 'text' : inputType

  if (rawType === 'file') {
    const current = uploadedFiles(files)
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
          required={required && current.length === 0}
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? [])
            event.target.value = ''
            void (async () => {
              const next: UploadedFile[] = []
              for (const file of picked) {
                if (file.size > MAX_FILE_BYTES) {
                  setFileError(`"${file.name}" is larger than 10 MB.`)
                  return
                }
                next.push(await readFile(file))
              }
              setFileError('')
              setFiles([...current, ...next])
              emit('change')
            })()
          }}
          className='block w-full min-w-0 text-[13px] text-[var(--aurora-text)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--aurora-glass2)] file:px-3 file:py-1.5 file:text-[13px] file:text-[var(--aurora-text)]'
        />
        {current.length > 0 ? (
          <ul className='flex flex-col gap-1'>
            {current.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className='flex items-center justify-between gap-2 text-[12px] text-[var(--aurora-text2)]'
              >
                <span className='truncate'>{file.name}</span>
                <button
                  type='button'
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setFiles(current.filter((_, itemIndex) => itemIndex !== index))
                    emit('change')
                  }}
                  className='shrink-0 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)]'
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {fileError || error ? (
          <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
            {fileError || error}
          </p>
        ) : null}
      </div>
    )
  }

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
            value={value ?? ''}
            onChange={(e) => {
              setValue(e.target.value)
              emit('change')
            }}
            className={AURORA_UI.searchInput}
          />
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
      <div className='relative flex min-w-0 items-center'>
        <input
          id={uid}
          type={effectiveType}
          name={name}
          aria-label={label || placeholder || name}
          aria-invalid={error ? true : undefined}
          placeholder={placeholder || undefined}
          required={required}
          value={value ?? ''}
          onChange={(e) => {
            setValue(e.target.value)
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
