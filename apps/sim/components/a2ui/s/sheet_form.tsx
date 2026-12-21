'use client'

import { type FormEvent, useId, useState } from 'react'
import { CheckCircle2, RotateCcw, Table2 } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  EmptyNote,
  list,
  num,
  Pill,
  pick,
  records,
  text,
} from '../shared'

const ALLOWED_INPUT_TYPES = new Set(['text', 'email', 'number', 'tel', 'url', 'date'])

export default function SheetForm({ props, emit }: AtomProps<'sheet_form'>) {
  const formId = useId()
  const title = text(props.title)
  const sheet = text(props.sheet)
  const submitLabel = text(props.submit_label, 'Submit')
  const accent = color(props.accent)
  const fields = Array.isArray(props.fields) ? records(props.fields) : []

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    fields.forEach((f, idx) => {
      const key = pick(f, 'name', 'label') || `field_${idx}`
      const fType = text(f.type, 'text').toLowerCase()
      if (fType === 'select') {
        const opts = list(f.options)
          .map((o) => text(o))
          .filter(Boolean)
        init[key] = opts[0] ?? ''
      } else {
        init[key] = text(f.defaultValue ?? f.value)
      }
    })
    return init
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submittedValues, setSubmittedValues] = useState<Record<string, string> | null>(null)

  if (!fields.length) {
    return (
      <AtomCard
        title={title || 'Sheet Form'}
        actions={
          sheet ? (
            <Pill tone='neutral'>
              <Table2 aria-hidden className='size-3' />
              {sheet}
            </Pill>
          ) : undefined
        }
      >
        <EmptyNote>No form fields defined.</EmptyNote>
      </AtomCard>
    )
  }

  const updateField = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    emit('change')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    fields.forEach((f, idx) => {
      const key = pick(f, 'name', 'label') || `field_${idx}`
      const label = pick(f, 'label', 'name') || `Field ${idx + 1}`
      const val = (values[key] ?? '').trim()
      const isRequired = bool(f.required, false)
      const fType = text(f.type, 'text').toLowerCase()

      if (isRequired && !val) {
        nextErrors[key] = `${label} is required.`
      } else if (val && fType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        nextErrors[key] = 'Enter a valid email address.'
      }
    })

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmittedValues({ ...values })
    emit('submit')
  }

  const handleReset = () => {
    setSubmittedValues(null)
    setErrors({})
  }

  const inputBase =
    'w-full rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2 text-[14px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

  return (
    <AtomCard
      title={title || undefined}
      actions={
        sheet ? (
          <Pill tone='neutral'>
            <Table2 aria-hidden className='size-3' />
            {sheet}
          </Pill>
        ) : undefined
      }
    >
      {submittedValues ? (
        <div className='flex flex-col gap-3 rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] p-4'>
          <div className='flex items-center gap-2 font-semibold text-[14px] text-[var(--aurora-done)]'>
            <CheckCircle2 aria-hidden className='size-4 shrink-0' />
            Submitted{sheet ? ` for "${sheet}"` : ''}
          </div>
          <dl className='grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13px]'>
            {fields.map((f, idx) => {
              const key = pick(f, 'name', 'label') || `field_${idx}`
              const label = pick(f, 'label', 'name') || `Field ${idx + 1}`
              return (
                <div key={key} className='contents'>
                  <dt className='text-[var(--aurora-text3)]'>{label}</dt>
                  <dd className='min-w-0 break-words text-[var(--aurora-text)]'>
                    {submittedValues[key] || '—'}
                  </dd>
                </div>
              )
            })}
          </dl>
          <div>
            <button
              type='button'
              onClick={handleReset}
              className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-3 py-1.5 font-medium text-[12px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <RotateCcw aria-hidden className='size-3.5' />
              Edit or submit another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className='flex flex-col gap-3.5'>
          {fields.map((f, idx) => {
            const key = pick(f, 'name', 'label') || `field_${idx}`
            const label = pick(f, 'label', 'name') || `Field ${idx + 1}`
            const fType = text(f.type, 'text').toLowerCase()
            const isRequired = bool(f.required, false)
            const placeholder = text(f.placeholder)
            const hint = text(f.hint)
            const fieldId = `${formId}-${idx}`
            const err = errors[key]
            const val = values[key] ?? ''

            return (
              <div key={key} className='flex flex-col gap-1'>
                <label
                  htmlFor={fieldId}
                  className='font-medium text-[13px] text-[var(--aurora-text)]'
                >
                  {label}
                  {isRequired ? (
                    <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span>
                  ) : null}
                </label>

                {fType === 'textarea' ? (
                  <textarea
                    id={fieldId}
                    name={key}
                    rows={clamp(Math.round(num(f.rows, 3)), 2, 12)}
                    placeholder={placeholder}
                    required={isRequired}
                    aria-invalid={Boolean(err)}
                    value={val}
                    onChange={(e) => updateField(key, e.target.value)}
                    className={`${inputBase} resize-y`}
                  />
                ) : fType === 'select' ? (
                  <select
                    id={fieldId}
                    name={key}
                    required={isRequired}
                    aria-invalid={Boolean(err)}
                    value={val}
                    onChange={(e) => updateField(key, e.target.value)}
                    className={inputBase}
                  >
                    {list(f.options)
                      .map((o) => text(o))
                      .filter(Boolean)
                      .map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                  </select>
                ) : (
                  <input
                    id={fieldId}
                    name={key}
                    type={ALLOWED_INPUT_TYPES.has(fType) ? fType : 'text'}
                    placeholder={placeholder}
                    required={isRequired}
                    aria-invalid={Boolean(err)}
                    value={val}
                    onChange={(e) => updateField(key, e.target.value)}
                    className={inputBase}
                  />
                )}

                {err ? (
                  <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
                    {err}
                  </p>
                ) : hint ? (
                  <p className='text-[12px] text-[var(--aurora-text3)]'>{hint}</p>
                ) : null}
              </div>
            )
          })}

          <div className='pt-1'>
            <button
              type='submit'
              className='inline-flex cursor-pointer items-center justify-center rounded-xl px-5 py-2.5 font-semibold text-[14px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'
              style={{ background: accent }}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      )}
    </AtomCard>
  )
}
