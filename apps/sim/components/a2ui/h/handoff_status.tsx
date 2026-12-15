'use client'

import { Check, Clock, type LucideIcon, Sparkles, UserCheck } from 'lucide-react'
import { ActionLink, type AtomProps, type Tone, text } from '../shared'

type HandoffState = { icon: LucideIcon; tone: Tone; title: string }

const STATES: Record<string, HandoffState> = {
  ai: { icon: Sparkles, tone: 'info', title: 'The assistant is answering' },
  waiting: { icon: Clock, tone: 'warning', title: 'Connecting you to a teammate' },
  connected: { icon: UserCheck, tone: 'success', title: 'Connected' },
  closed: { icon: Check, tone: 'neutral', title: 'Conversation closed' },
}

const TONE_CLASS: Record<Tone, string> = {
  neutral: 'bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] border-[var(--aurora-line)]',
  info: 'bg-[var(--aurora-running-bg)] text-[var(--aurora-running-text)] border-[var(--aurora-line)]',
  success: 'bg-[var(--aurora-done-bg)] text-[var(--aurora-done)] border-[var(--aurora-line)]',
  warning: 'bg-[var(--aurora-warn-bg)] text-[var(--aurora-warn-text)] border-[var(--aurora-line)]',
  error: 'bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)] border-[var(--aurora-line)]',
  accent: 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)] border-[var(--aurora-line)]',
}

export default function HandoffStatus({ props, emit }: AtomProps<'handoff_status'>) {
  const state = text(props.state, 'ai')
  const config = STATES[state] ?? STATES.ai
  const Icon = config.icon
  const agent = text(props.agent)
  const eta = text(props.eta)
  const detail = text(props.detail)
  const title = state === 'connected' && agent ? `Connected to ${agent}` : config.title

  return (
    <div
      role='status'
      className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 ${TONE_CLASS[config.tone]}`}
    >
      <Icon aria-hidden className='mt-0.5 size-4 shrink-0' />
      <div className='min-w-0 flex-1'>
        <div className='font-semibold text-[13px] text-[var(--aurora-text)]'>{title}</div>
        {detail ? (
          <div className='mt-0.5 text-[12.5px] text-[var(--aurora-text2)] leading-snug'>
            {detail}
          </div>
        ) : null}
        {eta && state === 'waiting' ? (
          <div className='mt-0.5 text-[12px] text-[var(--aurora-text3)]'>
            Usually replies in {eta}
          </div>
        ) : null}
      </div>
      {state === 'waiting' ? (
        <ActionLink label='Cancel' variant='tertiary' onClick={() => emit('cancel')} />
      ) : null}
    </div>
  )
}
