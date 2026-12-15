'use client'

import { useId } from 'react'
import {
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  pick,
  records,
  text,
  useAtomValue,
} from '../shared'

function normalizeSwitchValue(raw: unknown): Record<string, boolean> | undefined {
  if (raw === undefined || raw === null) return undefined
  if (isRec(raw)) {
    const out: Record<string, boolean> = {}
    for (const [k, v] of Object.entries(raw)) out[k] = bool(v, false)
    return out
  }
  if (Array.isArray(raw)) {
    const out: Record<string, boolean> = {}
    for (const item of raw) {
      const key = text(item)
      if (key) out[key] = true
    }
    return out
  }
  return undefined
}

export default function FormSwitchGroup({ props, emit, bindings }: AtomProps<'form_switch_group'>) {
  const uid = useId()
  const label = text(props.label)
  const rawItems =
    Array.isArray(props.items) && props.items.length ? props.items : (props.options ?? props.items)
  const items = records(rawItems).map((item, index) => {
    const key = text(item.name ?? item.value ?? item.label, `sw_${index}`)
    const itemLabel = pick(item, 'label', 'title', 'name', 'value') || key
    const description = pick(item, 'description', 'hint', 'subtitle')
    const defaultChecked = bool(item.default_checked ?? item.enabled ?? item.checked, false)
    return { key, label: itemLabel, description, defaultChecked }
  })

  const initial: Record<string, boolean> = {}
  for (const item of items) initial[item.key] = item.defaultChecked

  const propValue = normalizeSwitchValue(props.value)
  const [checkedMap, setCheckedMap] = useAtomValue<Record<string, boolean>>(
    propValue,
    bindings?.value,
    initial
  )

  if (!items.length && !label) {
    return <EmptyNote>No switches configured.</EmptyNote>
  }

  const toggle = (key: string) => {
    const current = checkedMap ?? initial
    const next = { ...current, [key]: !current[key] }
    setCheckedMap(next)
    emit('change')
  }

  return (
    <section
      aria-label={label || 'Switch group'}
      className='min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
    >
      {label ? (
        <div className='border-[var(--aurora-line)] border-b px-4 py-3 font-semibold text-[13px] text-[var(--aurora-text)]'>
          {label}
        </div>
      ) : null}
      {items.length ? (
        <div className='divide-y divide-[var(--aurora-line)]'>
          {items.map((item, index) => {
            const on = Boolean((checkedMap ?? initial)[item.key])
            const labelId = `${uid}-${index}`
            return (
              <div
                key={`${item.key}-${index}`}
                className='flex items-center justify-between gap-4 px-4 py-3'
              >
                <div className='flex min-w-0 flex-col gap-0.5'>
                  <span
                    id={labelId}
                    className='font-semibold text-[13px] text-[var(--aurora-text)]'
                  >
                    {item.label}
                  </span>
                  {item.description ? (
                    <span className='text-[12px] text-[var(--aurora-text2)]'>
                      {item.description}
                    </span>
                  ) : null}
                </div>
                <button
                  type='button'
                  role='switch'
                  aria-checked={on}
                  aria-labelledby={labelId}
                  onClick={() => toggle(item.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                    on
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent)]'
                      : 'border-[var(--aurora-line2)] bg-[var(--aurora-track)]'
                  }`}
                >
                  <span
                    aria-hidden='true'
                    className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-sm transition-transform ${
                      on ? 'translate-x-[22px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div className='p-4'>
          <EmptyNote>No toggle items provided.</EmptyNote>
        </div>
      )}
    </section>
  )
}
