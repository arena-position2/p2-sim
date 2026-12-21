'use client'

import { useId } from 'react'
import {
  type AtomProps,
  bool,
  color,
  EmptyNote,
  itemsOf,
  pick,
  rec,
  text,
  useAtomValue,
} from '../shared'

interface VariantOption {
  value: string
  title: string
  description: string
  swatch: string
  disabled: boolean
}

export default function VariantSelector({ props, emit, bindings }: AtomProps<'variant_selector'>) {
  const raw = rec(props)
  const groupId = useId()
  const groupName = text(props.name).trim() || `variant-${groupId}`
  const label = text(props.label).trim()
  const rawItems = itemsOf(raw, 'items', 'variants', 'options').slice(0, 100)

  const options: VariantOption[] = rawItems
    .map((item, idx) => {
      const title = pick(item, 'title', 'label', 'name', 'value') || `Option ${idx + 1}`
      const value = pick(item, 'value', 'id') || title
      const description = pick(item, 'description', 'subtitle', 'hint')
      const rawColor = text(item.color).trim()
      const swatch = rawColor ? color(rawColor, '') : ''
      const disabled = bool(item.disabled, false)
      return { value, title, description, swatch, disabled }
    })
    .filter((o) => Boolean(o.title))

  const defaultVal =
    text(props.default_value).trim() || (options.find((o) => !o.disabled)?.value ?? '')
  const controlledProp = raw.value !== undefined && raw.value !== null ? text(raw.value) : undefined
  const [selected, setSelected] = useAtomValue<string>(controlledProp, bindings?.value, defaultVal)

  if (!options.length) {
    return <EmptyNote>No variant options available.</EmptyNote>
  }

  const handleChange = (val: string) => {
    setSelected(val)
    emit('change')
  }

  return (
    <fieldset className='min-w-0 border-0 p-0'>
      {label ? (
        <legend className='mb-2.5 font-semibold text-[13px] text-[var(--aurora-text)]'>
          {label}
        </legend>
      ) : null}
      <div role='radiogroup' aria-label={label || groupName} className='flex flex-wrap gap-2'>
        {options.map((opt, idx) => {
          const isChecked = selected === opt.value
          const inputId = `${groupId}-opt-${idx}`
          return (
            <label
              key={`${opt.value}-${idx}`}
              htmlFor={inputId}
              className={`relative flex min-w-0 items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-within:ring-2 focus-within:ring-[var(--aurora-accent)] focus-within:ring-offset-1 ${
                opt.disabled
                  ? 'cursor-not-allowed border-[var(--aurora-line)] bg-[var(--aurora-glass2)] opacity-45'
                  : isChecked
                    ? 'cursor-pointer border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                    : 'cursor-pointer border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-line2)]'
              }`}
            >
              <input
                id={inputId}
                type='radio'
                name={groupName}
                value={opt.value}
                checked={isChecked}
                disabled={opt.disabled}
                onChange={() => handleChange(opt.value)}
                className='sr-only'
              />
              {opt.swatch ? (
                <span
                  aria-hidden
                  className='mt-0.5 size-4 shrink-0 rounded-full border border-white/60 shadow-sm'
                  style={{ background: opt.swatch }}
                />
              ) : null}
              <span className='min-w-0 flex-1'>
                <span className='block font-semibold text-[13px] text-[var(--aurora-text)]'>
                  {opt.title}
                </span>
                {opt.description ? (
                  <span className='mt-0.5 block text-[12px] text-[var(--aurora-text2)]'>
                    {opt.description}
                  </span>
                ) : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
