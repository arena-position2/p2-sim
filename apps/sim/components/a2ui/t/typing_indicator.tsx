'use client'

import { type AtomProps, Avatar, animation, color, MotionStyles, pick, rec, text } from '../shared'

const TYPING_KEYFRAMES = `
@keyframes a2ui-typing_indicator-bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.55; }
  40% { transform: translateY(-5px); opacity: 1; }
}
`

export default function TypingIndicator({ props }: AtomProps<'typing_indicator'>) {
  const raw = rec(props)
  const name = pick(raw, 'name', 'label', 'text') || 'Agent'
  const variant = text(props.variant).trim().toLowerCase()
  const isDark = variant === 'dark'
  const isLight = variant === 'light'

  const customDot = pick(raw, 'color', 'accent')
  const dotColor = customDot
    ? color(customDot, 'var(--aurora-accent)')
    : isDark
      ? '#94a3b8'
      : isLight
        ? '#64748b'
        : 'var(--aurora-text3)'

  const bubbleClass = isDark
    ? 'border-slate-700/70 bg-slate-800/95'
    : isLight
      ? 'border-slate-200 bg-slate-100'
      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'

  return (
    <div
      data-a2ui-motion
      role='status'
      aria-live='polite'
      className='inline-flex max-w-full items-end gap-2.5'
    >
      <MotionStyles />
      <style href='a2ui-typing_indicator' precedence='default'>
        {TYPING_KEYFRAMES}
      </style>
      <Avatar name={name} size={28} />
      <div className='min-w-0'>
        <div className='mb-1 truncate font-medium text-[11px] text-[var(--aurora-text3)]'>
          {name}
          <span className='sr-only'> is typing</span>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-[18px] rounded-bl-[4px] border px-3.5 py-2.5 ${bubbleClass}`}
        >
          {[0, 180, 360].map((delayMs) => (
            <span
              key={delayMs}
              aria-hidden
              className='size-2 rounded-full'
              style={{
                background: dotColor,
                animation: animation(
                  'a2ui-typing_indicator-bounce',
                  1200,
                  delayMs,
                  'ease-in-out infinite'
                ),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
