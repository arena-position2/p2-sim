'use client'

import { type AtomProps, animation, bool, color, MotionStyles, pick, rec, text } from '../shared'

const VARIANT_COLORS: Record<string, string> = {
  critical: 'var(--aurora-bad-text)',
  success: 'var(--aurora-done)',
  info: 'var(--aurora-c2)',
  warning: 'var(--aurora-warn-text)',
}

const SIZE_MAP: Record<string, number> = {
  sm: 60,
  md: 90,
  lg: 130,
}

const SONAR_KEYFRAMES = `
@keyframes a2ui-sonar_pulse-ring {
  0% {
    transform: scale(0.35);
    opacity: 0.65;
  }
  100% {
    transform: scale(1.15);
    opacity: 0;
  }
}
`

export default function SonarPulse({ props }: AtomProps<'sonar_pulse'>) {
  const raw = rec(props)
  const variantKey = text(props.variant, 'critical').trim().toLowerCase()
  const resolvedVariant = variantKey in VARIANT_COLORS ? variantKey : 'critical'
  const ringColor = color(raw.color, VARIANT_COLORS[resolvedVariant])
  const active = bool(props.active, true)
  const label = pick(raw, 'label', 'title', 'text')
  const body = text(props.body)
  const sizeKey = text(props.size, 'md').trim().toLowerCase()
  const size = SIZE_MAP[sizeKey] ?? SIZE_MAP.md
  const dotSize = Math.max(16, Math.round(size / 4))

  return (
    <div data-a2ui-motion className='flex flex-col items-center py-3'>
      <MotionStyles />
      <style href='a2ui-sonar_pulse' precedence='default'>
        {SONAR_KEYFRAMES}
      </style>

      <div
        className='relative flex items-center justify-center'
        style={{ width: size, height: size }}
      >
        {active
          ? [0, 1000, 2000].map((delayMs, idx) => (
              <span
                key={idx}
                aria-hidden
                className='pointer-events-none absolute inset-0 rounded-full border-2'
                style={{
                  borderColor: ringColor,
                  opacity: 0,
                  animation: animation('a2ui-sonar_pulse-ring', 3000, delayMs, 'ease-out infinite'),
                }}
              />
            ))
          : null}

        <span
          aria-hidden
          className='relative z-10 rounded-full'
          style={{
            width: dotSize,
            height: dotSize,
            background: ringColor,
            boxShadow: `0 0 ${dotSize}px color-mix(in srgb, ${ringColor} 55%, transparent)`,
          }}
        />

        <span className='sr-only'>
          {resolvedVariant}
          {active ? ' active' : ' inactive'}
        </span>
      </div>

      {label ? (
        <div
          className='mt-2 font-semibold text-[13px] tracking-[0.01em]'
          style={{ color: ringColor }}
        >
          {label}
        </div>
      ) : null}

      {body ? (
        <p className='mt-1 max-w-[20rem] text-center text-[12px] text-[var(--aurora-text2)]'>
          {body}
        </p>
      ) : null}
    </div>
  )
}
