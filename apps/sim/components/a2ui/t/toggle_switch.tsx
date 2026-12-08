'use client'

import { useId } from 'react'
import { Switch } from '@/components/app-builder/ui/switch'
import { type AtomProps, bool, color, pick, rec, useAtomValue } from '../shared'

export default function ToggleSwitch({ props, bindings, emit }: AtomProps<'toggle_switch'>) {
  const raw = rec(props)
  const id = useId()
  const label = pick(raw, 'label', 'title', 'name')
  const description = pick(raw, 'description', 'hint', 'subtitle')
  const propChecked =
    raw.value !== undefined
      ? bool(raw.value)
      : props.is_checked !== undefined && props.is_checked !== null
        ? bool(props.is_checked)
        : raw.checked !== undefined
          ? bool(raw.checked)
          : undefined

  const [checked, setChecked] = useAtomValue<boolean>(propChecked, bindings?.value, false)
  const accent = raw.accent ? color(raw.accent, 'var(--aurora-accent)') : 'var(--aurora-accent)'

  const handleCheckedChange = (next: boolean) => {
    setChecked(next)
    emit('change')
  }

  return (
    <div className='flex min-w-0 items-center gap-3'>
      <Switch
        id={id}
        name={pick(raw, 'name') || undefined}
        checked={checked}
        onCheckedChange={handleCheckedChange}
        aria-label={label || 'Toggle switch'}
        className='focus-visible:ring-[var(--aurora-accent)] data-[state=unchecked]:bg-[var(--aurora-track)]'
        style={checked ? { backgroundColor: accent } : undefined}
      />
      {label || description ? (
        <label htmlFor={id} className='min-w-0 cursor-pointer select-none'>
          {label ? (
            <div className='font-medium text-[14px] text-[var(--aurora-text)]'>{label}</div>
          ) : null}
          {description ? (
            <div className='text-[12px] text-[var(--aurora-text3)]'>{description}</div>
          ) : null}
        </label>
      ) : null}
    </div>
  )
}
