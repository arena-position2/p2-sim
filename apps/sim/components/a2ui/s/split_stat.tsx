'use client'

import { type AtomProps, bool, color, pick, Rich, rec, text } from '../shared'

export default function SplitStat({ props }: AtomProps<'split_stat'>) {
  const raw = rec(props)
  const value = text(props.value, '—') || '—'
  const prefix = text(props.prefix)
  const suffix = text(props.suffix)
  const heading = pick(raw, 'heading', 'title')
  const body = pick(raw, 'body', 'text', 'description')
  const glow = color(props.colour ?? raw.color, '#818cf8')
  const flip = bool(props.flip, false)

  return (
    <section
      className={`flex min-w-0 flex-col items-center gap-6 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-6 text-[var(--aurora-text)] shadow-lg sm:p-7 ${
        flip ? 'sm:flex-row-reverse' : 'sm:flex-row'
      }`}
    >
      <div className='flex shrink-0 flex-col items-center px-4 text-center'>
        <div
          className='font-black text-[clamp(2.75rem,8vw,4.75rem)] text-[var(--aurora-text)] tabular-nums leading-none tracking-[-0.03em]'
          style={{
            textShadow: `0 0 20px ${glow}, 0 0 56px color-mix(in srgb, ${glow} 38%, transparent)`,
          }}
        >
          {prefix ? <span className='align-[0.5em] text-[0.45em] opacity-75'>{prefix}</span> : null}
          {value}
          {suffix ? (
            <span className='ml-0.5 align-[0.55em] text-[0.4em] opacity-75'>{suffix}</span>
          ) : null}
        </div>
        <div
          aria-hidden='true'
          className='mt-3 h-[3px] w-14 rounded-full'
          style={{
            background: glow,
            boxShadow: `0 0 16px ${glow}`,
          }}
        />
      </div>

      {heading || body ? (
        <div
          className={`min-w-0 flex-1 border-[var(--aurora-line)] border-t pt-5 sm:border-t-0 sm:pt-0 ${
            flip ? 'sm:border-r sm:pr-6' : 'sm:border-l sm:pl-6'
          }`}
        >
          {heading ? (
            <h3 className='mb-2 font-bold text-[17px] text-[var(--aurora-text)] leading-snug'>
              {heading}
            </h3>
          ) : null}
          {body ? (
            <Rich value={body} className='text-[14px] text-[var(--aurora-text2)] leading-relaxed' />
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
