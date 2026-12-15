'use client'

import { type FormEvent, useId, useState } from 'react'
import { CheckCircle2, ChevronDown } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  list,
  num,
  pick,
  type Rec,
  records,
  text,
  useAtomValue,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

type FieldValue = string | boolean | number | string[]

const INPUT_CLASS =
  'w-full min-w-0 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] outline-none transition-colors focus:border-[var(--aurora-accent)] focus:ring-2 focus:ring-[var(--aurora-accent)]/20'

function rulesOf(field: Rec): string[] {
  return list(field.rules)
    .map((r) => text(r).trim())
    .filter(Boolean)
}

function isRequired(field: Rec): boolean {
  if (bool(field.required, false)) return true
  return rulesOf(field).some((r) => r.toLowerCase() === 'required')
}

function initialValues(fields: Rec[]): Record<string, FieldValue> {
  const out: Record<string, FieldValue> = {}
  fields.forEach((field, index) => {
    const name = text(field.name) || `field_${index}`
    const ftype = text(field.type, 'text').toLowerCase()
    const raw = field.default_value ?? field.value
    if (ftype === 'switch') {
      out[name] = bool(raw, false)
    } else if (ftype === 'checkbox') {
      const opts = records(field.options)
      if (opts.length) {
        out[name] = Array.isArray(raw)
          ? raw.map((v) => text(v)).filter(Boolean)
          : opts
              .filter((o) => bool(o.default_checked ?? o.checked, false))
              .map((o) => text(o.value ?? o.name ?? o.label))
      } else {
        out[name] = bool(raw, false)
      }
    } else if (ftype === 'slider') {
      const min = num(field.min, 0)
      out[name] = raw !== undefined && raw !== null && raw !== '' ? num(raw, min) : min
    } else {
      out[name] = text(raw)
    }
  })
  return out
}

function validateField(field: Rec, value: FieldValue): string | null {
  const rules = rulesOf(field)
  const required = isRequired(field)
  const str = typeof value === 'string' ? value.trim() : ''

  if (required) {
    if (typeof value === 'boolean' && !value) return 'This field is required.'
    if (Array.isArray(value) && value.length === 0) return 'Select at least one option.'
    if (typeof value === 'string' && !str) return 'This field is required.'
  }

  for (const rule of rules) {
    const lower = rule.toLowerCase()
    if (lower === 'email' && str && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
      return 'Enter a valid email address.'
    }
    if (lower.startsWith('minlength:')) {
      const minLen = num(rule.split(':')[1], 0)
      if (str && str.length < minLen) return `Must be at least ${minLen} characters.`
    }
    if (lower.startsWith('maxlength:')) {
      const maxLen = num(rule.split(':')[1], 0)
      if (maxLen > 0 && str.length > maxLen) return `Must be at most ${maxLen} characters.`
    }
  }

  return null
}

export default function FormAtom({ props, bindings, emit, children }: AtomProps<'form'>) {
  const uid = useId()
  const raw = props as Rec
  const title = text(props.title)
  const description = text(props.description)
  const submitLabel = text(props.submit_label, 'Submit')
  const cancelLabel = text(props.cancel_label)
  const fields = records(props.fields)
  const nestedBlocks = props.blocks

  const [defaults] = useState(() => initialValues(fields))
  const [boundValues, setValues] = useAtomValue<Record<string, FieldValue>>(
    isRec(raw.value) ? (raw.value as Record<string, FieldValue>) : undefined,
    bindings?.value,
    defaults
  )
  const values = { ...defaults, ...(isRec(boundValues) ? boundValues : {}) }
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const hasContent = fields.length > 0 || hasBlocks(nestedBlocks) || Boolean(children)
  if (!hasContent && !title) {
    return <EmptyNote>No form fields configured.</EmptyNote>
  }

  const updateValue = (name: string, next: FieldValue) => {
    setValues({ ...values, [name]: next })
    emit('change')
    setErrors((prev) => {
      if (!prev[name]) return prev
      const copy = { ...prev }
      delete copy[name]
      return copy
    })
    setSubmitted(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    fields.forEach((field, index) => {
      const name = text(field.name) || `field_${index}`
      const err = validateField(field, values[name] ?? '')
      if (err) nextErrors[name] = err
    })
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    setSubmitted(true)
    emit('submit')
  }

  const handleCancel = () => {
    setValues(defaults)
    setErrors({})
    setSubmitted(false)
    emit('cancel')
  }

  return (
    <AtomCard title={title || undefined} subtitle={description || undefined}>
      <form onSubmit={handleSubmit} noValidate className='flex min-w-0 flex-col gap-4'>
        {fields.map((field, index) => {
          const name = text(field.name) || `field_${index}`
          const ftype = text(field.type, 'text').toLowerCase()
          const label = pick(field, 'label', 'title', 'name')
          const placeholder = text(field.placeholder)
          const required = isRequired(field)
          const fieldId = `${uid}-${index}`
          const current = values[name]
          const error = errors[name]
          const options = records(field.options)

          return (
            <div key={name} className='flex min-w-0 flex-col gap-1.5'>
              {label && ftype !== 'switch' ? (
                <label
                  htmlFor={fieldId}
                  className='font-semibold text-[13px] text-[var(--aurora-text)]'
                >
                  {label}
                  {required ? (
                    <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span>
                  ) : null}
                </label>
              ) : null}

              {ftype === 'textarea' ? (
                <textarea
                  id={fieldId}
                  name={name}
                  rows={num(field.rows, 3)}
                  placeholder={placeholder}
                  required={required}
                  value={typeof current === 'string' ? current : ''}
                  onChange={(e) => updateValue(name, e.target.value)}
                  className={`${INPUT_CLASS} resize-y`}
                />
              ) : ftype === 'select' ? (
                <div className='relative'>
                  <select
                    id={fieldId}
                    name={name}
                    required={required}
                    value={typeof current === 'string' ? current : ''}
                    onChange={(e) => updateValue(name, e.target.value)}
                    className={`${INPUT_CLASS} appearance-none pr-9`}
                  >
                    <option value=''>{placeholder || 'Select…'}</option>
                    {options.map((opt, oi) => {
                      const val = text(opt.value ?? opt.name ?? opt.label)
                      const lbl = pick(opt, 'label', 'title', 'value', 'name')
                      return (
                        <option key={`${val}-${oi}`} value={val}>
                          {lbl}
                        </option>
                      )
                    })}
                  </select>
                  <ChevronDown
                    aria-hidden='true'
                    className='-translate-y-1/2 pointer-events-none absolute top-1/2 right-3 size-4 text-[var(--aurora-text3)]'
                  />
                </div>
              ) : ftype === 'radio' ? (
                <div role='radiogroup' aria-label={label || name} className='flex flex-col gap-2'>
                  {options.map((opt, oi) => {
                    const val = text(opt.value ?? opt.name ?? opt.label)
                    const lbl = pick(opt, 'label', 'title', 'value', 'name')
                    const checked = current === val
                    return (
                      <label
                        key={`${val}-${oi}`}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] transition-colors ${
                          checked
                            ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)]'
                            : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)]'
                        }`}
                      >
                        <input
                          type='radio'
                          name={name}
                          value={val}
                          checked={checked}
                          onChange={() => updateValue(name, val)}
                          className='accent-[var(--aurora-accent)]'
                        />
                        <span className='font-medium text-[var(--aurora-text)]'>{lbl}</span>
                      </label>
                    )
                  })}
                </div>
              ) : ftype === 'checkbox' && options.length > 0 ? (
                <div className='flex flex-col gap-2'>
                  {options.map((opt, oi) => {
                    const val = text(opt.value ?? opt.name ?? opt.label)
                    const lbl = pick(opt, 'label', 'title', 'value', 'name')
                    const selectedList = Array.isArray(current) ? current : []
                    const checked = selectedList.includes(val)
                    return (
                      <label
                        key={`${val}-${oi}`}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-[13px] transition-colors ${
                          checked
                            ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)]'
                            : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)]'
                        }`}
                      >
                        <input
                          type='checkbox'
                          name={name}
                          value={val}
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? selectedList.filter((item) => item !== val)
                              : [...selectedList, val]
                            updateValue(name, next)
                          }}
                          className='accent-[var(--aurora-accent)]'
                        />
                        <span className='font-medium text-[var(--aurora-text)]'>{lbl}</span>
                      </label>
                    )
                  })}
                </div>
              ) : ftype === 'checkbox' || ftype === 'switch' ? (
                <label className='flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5'>
                  <span className='font-medium text-[13px] text-[var(--aurora-text)]'>
                    {label || name}
                    {required ? (
                      <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span>
                    ) : null}
                  </span>
                  <input
                    id={fieldId}
                    type='checkbox'
                    name={name}
                    checked={Boolean(current)}
                    onChange={(e) => updateValue(name, e.target.checked)}
                    className='size-4 accent-[var(--aurora-accent)]'
                  />
                </label>
              ) : ftype === 'slider' ? (
                (() => {
                  const min = num(field.min, 0)
                  const max = num(field.max, 100)
                  const step = num(field.step, 1)
                  const val = typeof current === 'number' ? current : min
                  return (
                    <div className='flex flex-col gap-1'>
                      <div className='flex justify-end font-semibold text-[12px] text-[var(--aurora-accent)]'>
                        {val}
                      </div>
                      <input
                        id={fieldId}
                        type='range'
                        name={name}
                        min={min}
                        max={max}
                        step={step}
                        value={val}
                        onChange={(e) => updateValue(name, Number(e.target.value))}
                        className='w-full accent-[var(--aurora-accent)]'
                      />
                    </div>
                  )
                })()
              ) : (
                <input
                  id={fieldId}
                  name={name}
                  type={
                    ftype === 'email' ||
                    ftype === 'password' ||
                    ftype === 'number' ||
                    ftype === 'url' ||
                    ftype === 'date'
                      ? ftype
                      : 'text'
                  }
                  placeholder={placeholder}
                  required={required}
                  value={typeof current === 'string' ? current : ''}
                  onChange={(e) => updateValue(name, e.target.value)}
                  className={INPUT_CLASS}
                />
              )}

              {error ? (
                <p role='alert' className='text-[12px] text-[var(--aurora-bad-text)]'>
                  {error}
                </p>
              ) : null}
            </div>
          )
        })}

        {hasBlocks(nestedBlocks) ? <AtomBlocks blocks={nestedBlocks} /> : null}
        {children}

        <div className='flex flex-wrap items-center justify-end gap-2 pt-2'>
          {submitted ? (
            <span className='mr-auto inline-flex items-center gap-1.5 font-medium text-[12px] text-[var(--aurora-done)]'>
              <CheckCircle2 aria-hidden='true' className='size-3.5' />
              Submitted
            </span>
          ) : null}
          {cancelLabel ? (
            <button
              type='button'
              onClick={handleCancel}
              className='cursor-pointer rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-4 py-2 font-semibold text-[13px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {cancelLabel}
            </button>
          ) : null}
          <button
            type='submit'
            className='cursor-pointer rounded-full bg-[image:var(--aurora-grad-primary)] px-5 py-2 font-semibold text-[13px] text-white shadow-[0_4px_14px_rgba(var(--aurora-glow),0.28)] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </AtomCard>
  )
}
