'use client'

import { AtomCard, type AtomProps, bool, color, MotionStyles, text } from '../shared'

const VOICE_CLASS: Record<string, string> = {
  display: 'font-sans',
  serif: 'font-serif',
  mono: 'font-mono',
}

const CHANGED_MIND_CSS = `
@keyframes a2ui-changed-mind-strike { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes a2ui-changed-mind-land { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
`

export default function ChangedMind({ props }: AtomProps<'changed_mind'>) {
  const before = text(props.before)
  const after = text(props.after)
  const since = text(props.since)
  const voice = VOICE_CLASS[text(props.voice, 'display').toLowerCase()] ?? VOICE_CLASS.display
  const accent = color(props.accent, '#38bdf8')
  const animate = bool(props.animate, true)
  const isDarkTheme = text(props.theme).toLowerCase() === 'dark'

  if (!before && !after) return null

  return (
    <AtomCard
      className={isDarkTheme ? '!border-white/10 !bg-[#0f172a]' : undefined}
      bodyClassName='py-1'
    >
      <div data-a2ui-motion>
        <MotionStyles />
        <style href='a2ui-changed-mind' precedence='default'>
          {CHANGED_MIND_CSS}
        </style>

        <div
          className={`font-semibold text-[11px] uppercase tracking-[0.14em] ${
            isDarkTheme ? 'text-slate-400' : 'text-[var(--aurora-text3)]'
          }`}
        >
          I used to think
        </div>

        <div
          className={`relative mt-2 mb-5 inline-block font-serif text-[20px] italic leading-snug sm:text-[23px] ${
            isDarkTheme ? 'text-slate-400' : 'text-[var(--aurora-text2)]'
          }`}
        >
          {before}
          <span
            aria-hidden
            className='absolute inset-x-0 top-[54%] h-[2px] origin-left'
            style={{
              background: isDarkTheme ? '#94a3b8' : 'var(--aurora-text3)',
              animation: animate ? 'a2ui-changed-mind-strike 500ms ease-out 350ms both' : undefined,
            }}
          />
        </div>

        <div
          className='font-semibold text-[11px] uppercase tracking-[0.14em]'
          style={{ color: accent }}
        >
          Now I think
        </div>

        <div
          className={`mt-1.5 font-extrabold text-[24px] leading-tight tracking-[-0.02em] sm:text-[30px] ${voice} ${
            isDarkTheme ? 'text-slate-50' : 'text-[var(--aurora-text)]'
          }`}
          style={{
            animation: animate
              ? 'a2ui-changed-mind-land 600ms cubic-bezier(0.2,0.8,0.2,1) 850ms both'
              : undefined,
          }}
        >
          {after}
        </div>

        {since ? (
          <div
            className={`mt-4 border-l-2 pl-3 font-mono text-[12px] leading-relaxed ${
              isDarkTheme ? 'text-slate-400' : 'text-[var(--aurora-text2)]'
            }`}
            style={{ borderLeftColor: accent }}
          >
            {since}
          </div>
        ) : null}
      </div>
    </AtomCard>
  )
}
