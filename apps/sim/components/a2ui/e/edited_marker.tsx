'use client'

import { type AtomProps, num, text } from '../shared'

export default function EditedMarker({ props, emit }: AtomProps<'edited_marker'>) {
  const label = text(props.label, 'Edited')
  const versions = Math.max(0, Math.round(num(props.versions)))

  if (versions < 2) {
    return <span className='font-medium text-[11px] text-[var(--aurora-text3)]'>{label}</span>
  }

  return (
    <button
      type='button'
      onClick={() => emit('history')}
      className='inline-flex cursor-pointer items-center gap-1 rounded-md font-medium text-[11px] text-[var(--aurora-text3)] transition-colors hover:text-[var(--aurora-accent)]'
    >
      {label}
      <span aria-hidden>·</span>
      <span>{versions} versions</span>
    </button>
  )
}
