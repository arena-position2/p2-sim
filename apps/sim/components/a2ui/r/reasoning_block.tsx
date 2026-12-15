'use client'

import { useState } from 'react'
import { ChevronDown, LoaderCircle } from 'lucide-react'
import { type AtomProps, bool, num, Rich, text } from '../shared'

export default function ReasoningBlock({ props }: AtomProps<'reasoning_block'>) {
  const running = text(props.status) === 'running'
  const title = text(props.title, 'Thinking')
  const seconds = Math.max(0, Math.round(num(props.seconds)))
  const body = text(props.body)
  const [open, setOpen] = useState(bool(props.open))
  const label = running ? `${title}…` : seconds ? `Thought for ${seconds}s` : title

  return (
    <div className='flex flex-col gap-2'>
      <button
        type='button'
        aria-expanded={open}
        disabled={!body}
        onClick={() => setOpen((value) => !value)}
        className='inline-flex w-fit max-w-full cursor-pointer items-center gap-1.5 rounded-lg font-medium text-[13px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] disabled:cursor-default'
      >
        {running ? (
          <LoaderCircle
            aria-hidden
            className='size-3.5 shrink-0 animate-spin text-[var(--aurora-accent)]'
          />
        ) : null}
        <span className={running ? 'animate-pulse' : undefined}>{label}</span>
        {body ? (
          <ChevronDown
            aria-hidden
            className={`size-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        ) : null}
      </button>
      {open && body ? (
        <div className='border-[var(--aurora-line2)] border-l-2 pl-3 text-[13px] text-[var(--aurora-text2)] leading-relaxed'>
          <Rich value={body} />
        </div>
      ) : null}
    </div>
  )
}
