'use client'

import { type AtomProps, clamp, color, MotionStyles, num, Rich, text } from '../shared'

const METEOR_CSS = `
@keyframes a2ui-meteor_shower-fall {
  0% { opacity: 0; transform: translate3d(0, -80px, 0) rotate(35deg); }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(160px, 420px, 0) rotate(35deg); }
}
`

export default function MeteorShower({ props, children }: AtomProps<'meteor_shower'>) {
  const count = clamp(Math.round(num(props.count, 20)), 1, 40)
  const streakColor = color(props.color, '#38bdf8')
  const speedWord = text(props.speed, 'normal').toLowerCase()
  const base = speedWord === 'slow' ? 220 : speedWord === 'fast' ? 60 : 120
  const bg = color(props.background, 'var(--aurora-panel)')
  const title = text(props.title).trim()
  const body = text(props.body).trim()
  const hasContent = Boolean(title || body || children)

  const meteors = Array.from({ length: count }, (_, i) => {
    const left = (i * 41 + 11) % 100
    const delay = ((i * 21) % 400) / 100
    const dur = (base + (i % 7) * 18) / 100
    const len = 40 + (i % 5) * 20
    const thick = 1 + (i % 2)
    return { left, delay, dur, len, thick }
  })

  return (
    <section
      data-a2ui-motion
      className={`relative min-w-0 overflow-hidden rounded-2xl border border-[var(--aurora-line)] ${hasContent ? 'px-6 py-9 sm:px-9' : 'py-14'}`}
      style={{ backgroundColor: bg, minHeight: hasContent ? 150 : 130 }}
    >
      <MotionStyles />
      <style href='a2ui-meteor-shower' precedence='default'>
        {METEOR_CSS}
      </style>

      <div aria-hidden='true' className='pointer-events-none absolute inset-0 overflow-hidden'>
        {meteors.map((m, idx) => (
          <span
            key={idx}
            className='absolute rounded-full'
            style={{
              left: `${m.left}%`,
              top: `-${m.len}px`,
              width: `${m.thick}px`,
              height: `${m.len}px`,
              background: `linear-gradient(transparent, ${streakColor})`,
              transform: 'rotate(35deg)',
              animation: `a2ui-meteor_shower-fall ${m.dur.toFixed(2)}s linear ${m.delay.toFixed(2)}s infinite`,
              willChange: 'transform, opacity',
            }}
          />
        ))}
      </div>

      {hasContent ? (
        <div className='relative z-10 flex min-w-0 flex-col gap-2'>
          {title ? (
            <h3 className='font-bold text-[19px] text-[var(--aurora-text)] leading-snug sm:text-[22px]'>
              {title}
            </h3>
          ) : null}
          {body ? (
            <Rich value={body} className='text-[14px] text-[var(--aurora-text2)] leading-relaxed' />
          ) : null}
          {children}
        </div>
      ) : null}
    </section>
  )
}
