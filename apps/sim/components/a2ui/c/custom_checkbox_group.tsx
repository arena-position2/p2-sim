'use client'

import { useId } from 'react'
import { Check } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  pick,
  text,
  useAtomValue,
} from '../shared'

export default function CustomCheckboxGroup({
  props,
  emit,
  bindings,
}: AtomProps<'custom_checkbox_group'>) {
  const groupLabel = pick(props, 'group_label', 'label', 'title')
  const name = text(props.name, 'checkbox-group')
  const options = itemsOf(props, 'options', 'items')
  const baseId = useId()

  const normalized = options.map((opt, index) => {
    const label = pick(opt, 'label', 'title', 'name') || pick(opt, 'value') || `Option ${index + 1}`
    const value = text(opt.value) || label
    const isChecked = bool(opt.is_checked ?? opt.checked, false)
    return { label, value, isChecked }
  })

  const initialSelected = normalized.filter((o) => o.isChecked).map((o) => o.value)
  const propValue = Array.isArray((props as Record<string, unknown>).value)
    ? ((props as Record<string, unknown>).value as unknown[]).map((v) => text(v)).filter(Boolean)
    : undefined

  const [selected, setSelected] = useAtomValue<string[]>(
    propValue,
    bindings?.value,
    initialSelected
  )
  const selectedSet = new Set(Array.isArray(selected) ? selected : [])

  const toggle = (val: string) => {
    const next = selectedSet.has(val)
      ? Array.from(selectedSet).filter((item) => item !== val)
      : [...Array.from(selectedSet), val]
    setSelected(next)
    emit('change')
  }

  return (
    <AtomCard as='section'>
      <fieldset className='flex flex-col gap-2'>
        {groupLabel ? (
          <legend className='mb-2 font-semibold text-[13px] text-[var(--aurora-text)]'>
            {groupLabel}
          </legend>
        ) : null}
        {normalized.length ? (
          normalized.map((opt, index) => {
            const checked = selectedSet.has(opt.value)
            const id = `${baseId}-${index}`
            return (
              <label
                key={id}
                htmlFor={id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[14px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--aurora-accent)] ${
                  checked
                    ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)]'
                    : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)]'
                }`}
              >
                <input
                  id={id}
                  type='checkbox'
                  name={name}
                  value={opt.value}
                  checked={checked}
                  onChange={() => toggle(opt.value)}
                  className='sr-only'
                />
                <span
                  aria-hidden
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                    checked
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)] text-white'
                      : 'border-[var(--aurora-line2)] bg-[var(--aurora-inset)]'
                  }`}
                >
                  {checked ? <Check className='size-3 stroke-[3]' /> : null}
                </span>
                <span className='min-w-0 flex-1 font-medium'>{opt.label}</span>
              </label>
            )
          })
        ) : (
          <EmptyNote>No options available.</EmptyNote>
        )}
      </fieldset>
    </AtomCard>
  )
}
