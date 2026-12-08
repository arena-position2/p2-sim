'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  Eyebrow,
  pick,
  Rich,
  records,
  safeUrl,
  TONE,
  type Tone,
  text,
} from '../shared'

function outcomeMeta(raw: string): { tone: Tone; label: string; Icon: typeof CheckCircle2 } {
  const w = raw.toLowerCase()
  if (w === 'good' || w === 'positive' || w === 'success') {
    return { tone: 'success', label: 'Good outcome', Icon: CheckCircle2 }
  }
  if (w === 'bad' || w === 'negative' || w === 'error') {
    return { tone: 'error', label: 'Poor outcome', Icon: XCircle }
  }
  return { tone: 'warning', label: 'Outcome', Icon: AlertTriangle }
}

export default function ScenarioBranch({ props, emit }: AtomProps<'scenario_branch'>) {
  const scenario = pick(props, 'scenario', 'situation', 'title')
  const context = text(props.context)
  const choices = records(props.choices)
  const accent = color(props.accent, '#f59e0b')
  const [selected, setSelected] = useState<number | null>(null)

  if (!scenario && !choices.length) {
    return (
      <AtomCard>
        <EmptyNote>No scenario or choices provided.</EmptyNote>
      </AtomCard>
    )
  }

  const activeChoice = selected !== null ? choices[selected] : null
  const meta = activeChoice ? outcomeMeta(text(activeChoice.outcome, 'neutral')) : null
  const nextHref = activeChoice ? safeUrl(activeChoice.next_url ?? activeChoice.next) : undefined

  return (
    <AtomCard className='overflow-hidden p-0 sm:p-0' bodyClassName='flex flex-col'>
      <div
        className='border-[var(--aurora-line)] border-b px-5 py-4'
        style={{ background: `color-mix(in srgb, ${accent} 8%, transparent)` }}
      >
        <Eyebrow className='mb-1.5'>
          <span style={{ color: accent }}>Scenario</span>
        </Eyebrow>
        {context ? (
          <p className='mb-2 text-[12px] text-[var(--aurora-text3)] italic leading-relaxed'>
            {context}
          </p>
        ) : null}
        {scenario ? (
          <div className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
            {scenario}
          </div>
        ) : null}
      </div>

      <div className='flex flex-col gap-2 px-5 py-4'>
        <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
          What do you do?
        </div>
        {choices.map((choice, idx) => {
          const letter = String.fromCharCode(65 + (idx % 26))
          const isChosen = selected === idx
          const isDimmed = selected !== null && !isChosen
          return (
            <button
              key={idx}
              type='button'
              disabled={selected !== null}
              onClick={() => {
                setSelected(idx)
                emit('select')
              }}
              className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left font-medium text-[13px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                isChosen
                  ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)]'
                  : isDimmed
                    ? 'cursor-default border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)] opacity-45'
                    : 'cursor-pointer border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-line2)]'
              }`}
            >
              <span
                className='mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md font-bold text-[11px]'
                style={{
                  color: accent,
                  background: `color-mix(in srgb, ${accent} 14%, transparent)`,
                }}
              >
                {letter}
              </span>
              <span className='min-w-0 flex-1'>
                {pick(choice, 'label', 'text', 'title') || `Option ${idx + 1}`}
              </span>
            </button>
          )
        })}
      </div>

      {activeChoice && meta ? (
        <div
          role='status'
          className={`border-[var(--aurora-line)] border-t px-5 py-4 ${TONE[meta.tone].bg}`}
        >
          <div
            className={`mb-1.5 flex items-center gap-1.5 font-bold text-[12px] ${TONE[meta.tone].text}`}
          >
            <meta.Icon className='size-4 shrink-0' aria-hidden />
            <span>{meta.label}</span>
          </div>
          <Rich
            value={pick(activeChoice, 'consequence', 'result', 'feedback') || 'Choice recorded.'}
            className='text-[13px] text-[var(--aurora-text)]'
          />
          <div className='mt-3'>
            {nextHref && nextHref !== '#' ? (
              <ActionLink label='Continue →' href={nextHref} variant='primary' />
            ) : (
              <button
                type='button'
                onClick={() => setSelected(null)}
                className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] px-3 py-1.5 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <RotateCcw className='size-3.5' aria-hidden />
                Try again
              </button>
            )}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
