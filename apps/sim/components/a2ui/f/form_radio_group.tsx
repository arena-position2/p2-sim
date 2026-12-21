'use client'

import { useId } from 'react'
import { type AtomProps, bool, EmptyNote, list, pick, records, text, useAtomValue } from '../shared'

export default function FormRadioGroup({ props, emit, bindings }: AtomProps<'form_radio_group'>) {
  const uid = useId()
  const label = text(props.label)
  const name = text(props.name, `radio_${uid}`)
  const options = records(props.options).map((opt, index) => {
    const value = text(opt.value ?? opt.name ?? opt.label, `opt_${index}`)
    const optLabel = pick(opt, 'label', 'title', 'value', 'name') || value
    const description = pick(opt, 'description', 'hint', 'subtitle')
    return { value, label: optLabel, description }
  })

  const rules = list(props.rules).map((r) => text(r).trim().toLowerCase())
  const required = bool(props.required, false) || rules.includes('required')

  const propValue =
    props.value !== undefined && props.value !== null ? text(props.value) : undefined
  const initial = text(props.default_value ?? props.selected_value)
  const [selected, setSelected] = useAtomValue<string>(propValue, bindings?.value, initial)

  if (!options.length && !label) {
    return <EmptyNote>No radio options configured.</EmptyNote>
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
        <div role='radiogroup' aria-label={label || name} className='flex flex-col gap-2'>
          {options.map((opt, index) => {
            const checked = selected === opt.value
            const id = `${uid}-${index}`
            return (
              <label
                key={`${opt.value}-${index}`}
                htmlFor={id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  checked
                    ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                    : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-line2)]'
                }`}
              >
                <input
                  id={id}
                  type='radio'
                  name={name}
                  value={opt.value}
                  checked={checked}
                  required={required}
                  onChange={() => {
                    setSelected(opt.value)
                    emit('change')
                  }}
                  className='sr-only'
                />
                <span
                  aria-hidden='true'
                  className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    checked
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)]'
                      : 'border-[var(--aurora-line2)] bg-[var(--aurora-inset)]'
                  }`}
                >
                  {checked ? <span className='size-1.5 rounded-full bg-white' /> : null}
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
