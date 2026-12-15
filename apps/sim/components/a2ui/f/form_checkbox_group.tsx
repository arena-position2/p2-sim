'use client'

import { useId } from 'react'
import { Check } from 'lucide-react'
import { type AtomProps, bool, EmptyNote, list, pick, records, text, useAtomValue } from '../shared'

export default function FormCheckboxGroup({
  props,
  emit,
  bindings,
}: AtomProps<'form_checkbox_group'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `cb_${uid}`)
  const rawOptions =
    Array.isArray(props.items) && props.items.length ? props.items : (props.options ?? props.items)
  const options = records(rawOptions).map((opt, index) => {
    const key = text(opt.name ?? opt.value ?? opt.label, `opt_${index}`)
    const optLabel = pick(opt, 'label', 'title', 'name', 'value') || key
    const description = pick(opt, 'description', 'hint', 'subtitle')
    const defaultChecked = bool(opt.default_checked ?? opt.checked, false)
    return { key, label: optLabel, description, defaultChecked }
  })

  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')

  const initial = options.filter((o) => o.defaultChecked).map((o) => o.key)
  const propValue = Array.isArray(props.value)
    ? props.value.map((v) => text(v)).filter(Boolean)
    : undefined
  const [selected, setSelected] = useAtomValue<string[]>(propValue, bindings?.value, initial)

  if (!options.length && !label) {
    return <EmptyNote>No checkbox options configured.</EmptyNote>
  }

  const toggle = (key: string) => {
    const current = Array.isArray(selected) ? selected : []
    const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
    setSelected(next)
    emit('change')
  }

  return (
    <fieldset className='flex min-w-0 flex-col gap-2'>
      {label ? (
        <legend className='mb-1 font-semibold text-[13px] text-[var(--aurora-text)]'>
          {label}
          {required ? <span className='ml-0.5 text-[var(--aurora-bad-text)]'>*</span> : null}
        </legend>
      ) : null}
      {options.length ? (
        <div className='flex flex-col gap-2'>
          {options.map((opt, index) => {
            const checked = Array.isArray(selected) && selected.includes(opt.key)
            const id = `${uid}-${index}`
            return (
              <label
                key={`${opt.key}-${index}`}
                htmlFor={id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  checked
                    ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                    : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-line2)]'
                }`}
              >
                <input
                  id={id}
                  type='checkbox'
                  name={`${name}[]`}
                  value={opt.key}
                  checked={checked}
                  onChange={() => toggle(opt.key)}
                  className='sr-only'
                />
                <span
                  aria-hidden='true'
                  className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white'
                      : 'border-[var(--aurora-line2)] bg-[var(--aurora-inset)] text-transparent'
                  }`}
                >
                  <Check className='size-3 stroke-[3]' />
                </span>
                <span className='flex min-w-0 flex-col'>
                  <span className='font-semibold text-[13px] text-[var(--aurora-text)]'>
                    {opt.label}
                  </span>
                  {opt.description ? (
                    <span className='mt-0.5 text-[12px] text-[var(--aurora-text2)]'>
                      {opt.description}
                    </span>
                  ) : null}
                </span>
              </label>
            )
          })}
        </div>
      ) : (
        <EmptyNote>No options provided.</EmptyNote>
      )}
    </fieldset>
  )
}
