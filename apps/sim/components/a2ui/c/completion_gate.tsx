'use client'

import { useState } from 'react'
import { Lock, LockOpen } from 'lucide-react'
import { AtomCard, type AtomProps, Pill, text } from '../shared'

export default function CompletionGate({ props, children, emit }: AtomProps<'completion_gate'>) {
  const requires = text(props.requires)
  const label = text(props.label, 'Locked')
  const message = text(props.message, 'Complete the previous section to unlock this content.')
  const [unlocked, setUnlocked] = useState(false)

  if (unlocked) {
    return (
      <div className='flex min-w-0 flex-col gap-3'>
        <AtomCard className='border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)]'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2 font-semibold text-[13px] text-[var(--aurora-done)]'>
              <LockOpen className='size-4 shrink-0' aria-hidden />
              <span>Unlocked</span>
              {requires ? <Pill tone='success'>{requires}</Pill> : null}
            </div>
            <button
              type='button'
              onClick={() => {
                setUnlocked(false)
                emit('change')
              }}
              className='rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              Lock again
            </button>
          </div>
        </AtomCard>
        {children}
      </div>
    )
  }

  return (
    <AtomCard
      className='border-2 border-[var(--aurora-line2)] border-dashed text-center'
      bodyClassName='flex flex-col items-center gap-2 py-3'
    >
      <div className='flex size-11 items-center justify-center rounded-full bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]'>
        <Lock className='size-5' aria-hidden />
      </div>
      <div className='font-semibold text-[15px] text-[var(--aurora-text)]'>{label}</div>
      <p className='max-w-[28rem] text-[13px] text-[var(--aurora-text2)]'>{message}</p>
      {requires ? (
        <div className='mt-1 flex flex-wrap items-center justify-center gap-2'>
          <Pill tone='warning'>Requires: {requires}</Pill>
          <button
            type='button'
            onClick={() => {
              setUnlocked(true)
              emit('change')
            }}
            className='rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3 py-1 font-medium text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            Mark complete to unlock
          </button>
        </div>
      ) : null}
    </AtomCard>
  )
}
