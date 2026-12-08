'use client'

import { Fragment } from 'react'
import { type AtomProps, list, text } from '../shared'

export default function KeyboardShortcut({ props }: AtomProps<'keyboard_shortcut'>) {
  const keys = list(props.keys)
    .map((k) => text(k).trim())
    .filter(Boolean)
  const action = text(props.action)

  if (!keys.length && !action) return null

  return (
    <div className='inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2'>
      {keys.length ? (
        <span
          className='inline-flex flex-wrap items-center gap-1'
          aria-label={`Shortcut ${keys.join(' plus ')}`}
        >
          {keys.map((keyLabel, index) => (
            <Fragment key={index}>
              {index > 0 ? (
                <span aria-hidden className='font-medium text-[11px] text-[var(--aurora-text3)]'>
                  +
                </span>
              ) : null}
              <kbd className='inline-flex min-w-[26px] items-center justify-center rounded-md border border-[var(--aurora-line2)] border-b-2 bg-[var(--aurora-panel)] px-2 py-0.5 font-mono font-semibold text-[12px] text-[var(--aurora-text)] shadow-xs'>
                {keyLabel}
              </kbd>
            </Fragment>
          ))}
        </span>
      ) : null}
      {action ? <span className='text-[13px] text-[var(--aurora-text2)]'>{action}</span> : null}
    </div>
  )
}
