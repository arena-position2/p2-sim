'use client'

import { useId, useState } from 'react'
import { Check, PenLine } from 'lucide-react'
import { AtomCard, type AtomProps, color, rec, text, useAtomValue } from '../shared'

export default function ReflectionPrompt({
  props,
  emit,
  bindings,
}: AtomProps<'reflection_prompt'>) {
  const raw = rec(props)
  const prompt = text(props.prompt, 'What was the most important thing you learned?')
  const placeholder = text(props.placeholder, 'Write your reflection here…')
  const accent = color(props.accent)
  const initialProp = typeof raw.value === 'string' ? raw.value : undefined
  const [response, setResponse] = useAtomValue<string>(initialProp, bindings?.value, '')
  const [status, setStatus] = useState<'idle' | 'empty' | 'saved'>('idle')
  const fieldId = useId()

  const words = response.trim() ? response.trim().split(/\s+/).length : 0

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!response.trim()) {
      setStatus('empty')
      return
    }
    setStatus('saved')
    emit('submit')
  }

  return (
    <AtomCard
      style={{
        borderColor: `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
        background: `color-mix(in srgb, ${accent} 4%, var(--aurora-card))`,
      }}
      bodyClassName='flex flex-col gap-3'
    >
      <div
        className='flex items-center gap-1.5 font-semibold text-[11px] uppercase tracking-[0.08em]'
        style={{ color: accent }}
      >
        <PenLine aria-hidden className='size-3.5' />
        <span>Reflection</span>
      </div>

      <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
        <label
          htmlFor={fieldId}
          className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'
        >
          {prompt}
        </label>

        <textarea
          id={fieldId}
          value={response}
          placeholder={placeholder}
          rows={4}
          onChange={(event) => {
            setResponse(event.target.value)
            if (status !== 'idle') setStatus('idle')
            emit('change')
          }}
          className='min-h-[96px] w-full resize-y rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 text-[14px] text-[var(--aurora-text)] leading-relaxed transition-colors placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        />

        <div className='flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-3'>
            <button
              type='submit'
              className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-semibold text-[13px] text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2'
              style={{ background: accent }}
            >
              {status === 'saved' ? <Check aria-hidden className='size-3.5' /> : null}
              <span>{status === 'saved' ? 'Submitted' : 'Submit'}</span>
            </button>

            {status === 'empty' ? (
              <span role='alert' className='font-medium text-[12px] text-[var(--aurora-bad-text)]'>
                Please write something first.
              </span>
            ) : status === 'saved' ? (
              <span role='status' className='font-medium text-[12px] text-[var(--aurora-done)]'>
                Saved
              </span>
            ) : null}
          </div>

          <span className='text-[11px] text-[var(--aurora-text3)]'>
            {words} {words === 1 ? 'word' : 'words'}
          </span>
        </div>
      </form>
    </AtomCard>
  )
}
