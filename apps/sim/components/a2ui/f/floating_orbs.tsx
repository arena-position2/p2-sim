'use client'

import { type AtomProps, bool, clamp, color, num, type Rec, records, seriesColor } from '../shared'

const DEFAULT_ORBS: Rec[] = [
  { colour: '#6366f1', size: 280, x: 18, y: 28 },
  { colour: '#8b5cf6', size: 220, x: 76, y: 52 },
  { colour: '#ec4899', size: 200, x: 48, y: 78 },
]

const ORB_CSS = `
@keyframes a2ui-floating_orbs-drift {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  33% { transform: translate(calc(-50% + 26px), calc(-50% - 20px)) scale(1.06); }
  66% { transform: translate(calc(-50% - 18px), calc(-50% + 22px)) scale(0.94); }
}
@media (prefers-reduced-motion: reduce) {
  [data-a2ui-motion], [data-a2ui-motion] * { animation: none !important; }
}
`

export default function FloatingOrbs({ props, children }: AtomProps<'floating_orbs'>) {
  const rawOrbs = records(props.orbs)
  const orbs = rawOrbs.length > 0 ? rawOrbs.slice(0, 8) : DEFAULT_ORBS
  const blur = clamp(Math.round(num(props.blur, 56)), 8, 160)
  const opacity = clamp(num(props.opacity, 0.35), 0.05, 1)
  const animate = bool(props.animate, true)

  return (
    <div
      data-a2ui-motion
      aria-hidden={children ? undefined : true}
      className='relative min-h-[180px] w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[#0b0f1f]'
    >
      {animate ? (
        <style href='a2ui-floating-orbs' precedence='default'>
          {ORB_CSS}
        </style>
      ) : null}
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        {orbs.map((orb, idx) => {
          const orbColor = color(orb.colour ?? orb.color, seriesColor(idx))
          const size = clamp(Math.round(num(orb.size, 240)), 60, 640)
          const x = clamp(num(orb.x, 50), 0, 100)
          const y = clamp(num(orb.y, 50), 0, 100)
          const dur = (7 + idx * 2.3).toFixed(1)
          const delay = (idx * 1.4).toFixed(1)

          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: `${size}px`,
                height: `${size}px`,
                left: `${x}%`,
                top: `${y}%`,
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle at 40% 40%, ${orbColor} 0%, transparent 68%)`,
                filter: `blur(${blur}px)`,
                opacity,
                animation: animate
                  ? `a2ui-floating_orbs-drift ${dur}s ease-in-out ${delay}s infinite`
                  : undefined,
              }}
            />
          )
        })}
      </div>
      {children ? <div className='relative z-10 p-5'>{children}</div> : null}
    </div>
  )
}
