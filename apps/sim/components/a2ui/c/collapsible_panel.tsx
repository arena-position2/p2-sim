'use client'

import { useId, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { type AtomProps, pick, Rich, rec, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function CollapsiblePanel({
  props,
  children,
  emit,
}: AtomProps<'collapsible_panel'>) {
  const id = useId()
  const raw = rec(props)
  const label = pick(raw, 'toggle_label', 'label', 'title') || 'Details'
  const initialOpen = text(props.initial_state, 'collapsed').toLowerCase() === 'expanded'
  const [open, setOpen] = useState(initialOpen)
  const body = text(props.content)
  const nestedBlocks = raw.blocks

  const toggle = () => {
    setOpen((prev) => !prev)
    emit('change')
  }

  return (
    <section className='aurora-g !rounded-2xl min-w-0 overflow-hidden'>
      <button
        type='button'
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={toggle}
        className='flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset sm:px-5'
      >
        <span className='min-w-0 font-semibold text-[14.5px] text-[var(--aurora-text)]'>
          {label}
        </span>
        <ChevronRight
          aria-hidden
          className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200 ${
            open ? 'rotate-90 text-[var(--aurora-accent)]' : ''
          }`}
        />
      </button>
      {open ? (
        <div
          id={`${id}-body`}
          className='flex min-w-0 flex-col gap-3 border-[var(--aurora-line)] border-t px-4 py-3.5 sm:px-5'
        >
          {hasBlocks(nestedBlocks) ? <AtomBlocks blocks={nestedBlocks} /> : null}
          {body ? <Rich value={body} /> : null}
          {children}
        </div>
      ) : null}
    </section>
  )
}
