'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@sim/emcn'
import { Check, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, bool, type Rec, text, useAtomValue } from '../shared'

export default function CommandStep({ props, bindings, emit }: AtomProps<'command_step'>) {
  const raw = props as Rec
  const id = useId()
  const label = text(props.label)
  const command = text(props.command)
  const hint = text(props.hint)
  const initialDone = bool(raw.done, false)

  const [done, setDone] = useAtomValue<boolean>(
    raw.done !== undefined ? initialDone : undefined,
    bindings?.done ?? bindings?.value,
    initialDone
  )
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async () => {
    if (!command) return
    try {
      await navigator.clipboard?.writeText(command)
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable in restricted contexts.
    }
    emit('press')
  }

  if (!command && !label) return null

  return (
    <AtomCard bodyClassName='flex flex-col gap-2.5'>
      {label ? (
        <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>{label}</div>
      ) : null}

      {command ? (
        <div
          className={cn(
            'flex items-stretch overflow-hidden rounded-xl border border-[var(--aurora-line2)] transition-opacity',
            done && 'opacity-55'
          )}
        >
          <pre className='min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-all bg-[#0f172a] px-4 py-3 font-mono text-[13px] text-slate-100'>
            <span className='select-none text-slate-500'>$ </span>
            {command}
          </pre>
          <button
            type='button'
            onClick={handleCopy}
            aria-label='Copy command'
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 px-3.5 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset',
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            )}
          >
            {copied ? <Check className='size-3.5' /> : <Copy className='size-3.5' />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      ) : null}

      <div className='flex flex-col gap-1'>
        <label
          htmlFor={`${id}-done`}
          className='inline-flex w-fit cursor-pointer select-none items-center gap-2'
        >
          <input
            id={`${id}-done`}
            type='checkbox'
            checked={done}
            onChange={(e) => {
              setDone(e.target.checked)
              emit('change')
            }}
            className='size-4 cursor-pointer rounded accent-[var(--aurora-done)]'
          />
          <span
            className={cn(
              'text-[13px]',
              done ? 'font-semibold text-[var(--aurora-done)]' : 'text-[var(--aurora-text2)]'
            )}
          >
            {done ? 'Done' : 'Mark as done'}
          </span>
        </label>
        {hint ? <div className='pl-6 text-[12px] text-[var(--aurora-text3)]'>{hint}</div> : null}
      </div>
    </AtomCard>
  )
}
