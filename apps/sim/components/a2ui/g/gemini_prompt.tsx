'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { AtomCard, type AtomProps, color, Pill, text, useAtomValue } from '../shared'

export default function GeminiPrompt({ props, emit, bindings }: AtomProps<'gemini_prompt'>) {
  const label = text(props.label, 'Build a page with AI')
  const placeholder = text(props.placeholder, 'Describe the page you want to build…')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const [prompt, setPrompt] = useAtomValue(undefined, bindings?.value, '')
  const [submittedPrompt, setSubmittedPrompt] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = text(prompt).trim()
    if (!trimmed) return
    setSubmittedPrompt(trimmed)
    emit('submit')
  }

  return (
    <AtomCard
      style={{
        borderColor: `color-mix(in srgb, ${accent} 30%, var(--aurora-line))`,
        background: `color-mix(in srgb, ${accent} 5%, var(--aurora-card))`,
      }}
    >
      <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <span
            aria-hidden
            className='inline-flex size-6 items-center justify-center rounded-md text-white'
            style={{ background: accent }}
          >
            <Sparkles className='size-3.5' />
          </span>
          <span className='font-semibold text-[14px] text-[var(--aurora-text)]'>{label}</span>
        </div>
        <Pill tone='accent'>Vertex AI · gemini-2.5-flash</Pill>
      </div>

      <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
        <textarea
          rows={3}
          value={text(prompt)}
          onChange={(e) => {
            setPrompt(e.target.value)
            emit('change')
          }}
          placeholder={placeholder}
          aria-label={label}
          className='w-full resize-y rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2.5 text-[14px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        />
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <button
            type='submit'
            disabled={!text(prompt).trim()}
            className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 font-semibold text-[13px] text-white transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-50'
            style={{ background: accent }}
          >
            <span>Generate</span>
            <ArrowRight aria-hidden className='size-3.5' />
          </button>
          {submittedPrompt ? (
            <span className='inline-flex items-center gap-1.5 text-[12px] text-[var(--aurora-done)]'>
              <CheckCircle2 aria-hidden className='size-3.5' />
              Prompt submitted
            </span>
          ) : (
            <span className='text-[12px] text-[var(--aurora-text3)]'>
              Offline preview · emits submit event
            </span>
          )}
        </div>
      </form>
    </AtomCard>
  )
}
