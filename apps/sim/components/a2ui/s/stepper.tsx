'use client'

import {
  AtomCard,
  type AtomProps,
  animation,
  bool,
  clamp,
  color,
  EmptyNote,
  MotionStyles,
  optNum,
  pick,
  rec,
  records,
  text,
  useAtomValue,
} from '../shared'

export default function Stepper({ props, emit, bindings }: AtomProps<'stepper'>) {
  const raw = rec(props)
  const steps = records(props.steps).slice(0, 50)
  const heading = pick(raw, 'label', 'title')
  const accent = color(props.color, 'var(--aurora-accent)')

  const legacyCurrent = steps.findIndex((s) => bool(s.is_current, false))
  const rawActive = optNum(props.active_index)
  const initialIndex =
    rawActive !== undefined ? Math.floor(rawActive) : legacyCurrent >= 0 ? legacyCurrent : 0

  const bindingPath = bindings?.active_index ?? bindings?.value
  const [activeIndex, setActiveIndex] = useAtomValue<number>(
    rawActive !== undefined ? Math.floor(rawActive) : undefined,
    bindingPath,
    initialIndex
  )

  if (!steps.length) {
    return (
      <AtomCard eyebrow={heading || undefined}>
        <EmptyNote>No steps provided.</EmptyNote>
      </AtomCard>
    )
  }

  const followsProp = !bindingPath && rawActive !== undefined
  const currentIdx = clamp(Math.floor(followsProp ? rawActive : activeIndex), 0, steps.length)

  const handleSelect = (idx: number) => {
    setActiveIndex(idx)
    emit('change')
  }

  return (
    <AtomCard eyebrow={heading || undefined}>
      <MotionStyles />
      <ol data-a2ui-motion className='flex flex-col'>
        {steps.map((step, index) => {
          const completed = index < currentIdx
          const active = index === currentIdx
          const label = pick(step, 'label', 'title', 'name') || `Step ${index + 1}`
          const description = pick(
            step,
            'description',
            'detail',
            'body',
            'text',
            'message',
            'summary'
          )
          const isLast = index === steps.length - 1
          const statusSr = completed ? 'completed' : active ? 'current' : 'upcoming'

          return (
            <li key={index} className='flex flex-col'>
              <button
                type='button'
                aria-current={active ? 'step' : undefined}
                onClick={() => handleSelect(index)}
                className='group flex w-full cursor-pointer items-start gap-3 rounded-xl px-1 py-1 text-left transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <div className='relative mt-0.5 flex size-7 shrink-0 items-center justify-center'>
                  {completed ? (
                    <div
                      aria-hidden
                      className='flex size-7 items-center justify-center rounded-full border-2'
                      style={{
                        borderColor: accent,
                        background: `color-mix(in srgb, ${accent} 14%, transparent)`,
                      }}
                    >
                      <svg
                        width='14'
                        height='14'
                        viewBox='0 0 20 20'
                        fill='none'
                        stroke={accent}
                        strokeWidth='2.5'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        aria-hidden
                      >
                        <path
                          d='M4,10 L8,14 L16,6'
                          strokeDasharray='18'
                          strokeDashoffset='18'
                          style={{
                            animation: animation(
                              'a2ui-draw',
                              350,
                              Math.min(index * 80, 600),
                              'forwards ease-out'
                            ),
                          }}
                        />
                      </svg>
                    </div>
                  ) : active ? (
                    <div aria-hidden className='relative flex size-7 items-center justify-center'>
                      <span
                        className='absolute inset-0 rounded-full border-2 opacity-60'
                        style={{
                          borderColor: accent,
                          animation: animation('a2ui-ping', 1800, 0, 'infinite ease-out'),
                        }}
                      />
                      <span
                        className='relative flex size-7 items-center justify-center rounded-full border-2'
                        style={{
                          borderColor: accent,
                          background: `color-mix(in srgb, ${accent} 16%, transparent)`,
                        }}
                      >
                        <span
                          className='size-2 rounded-full'
                          style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
                        />
                      </span>
                    </div>
                  ) : (
                    <div
                      aria-hidden
                      className='flex size-7 items-center justify-center rounded-full border-2 border-[var(--aurora-line2)] bg-[var(--aurora-glass2)]'
                    >
                      <span className='size-1.5 rounded-full bg-[var(--aurora-text3)]' />
                    </div>
                  )}
                </div>

                <div className='min-w-0 flex-1 pt-0.5'>
                  <div
                    className={`font-semibold text-[14px] leading-snug ${
                      active
                        ? 'text-[var(--aurora-text)]'
                        : completed
                          ? 'text-[var(--aurora-text2)]'
                          : 'text-[var(--aurora-text3)]'
                    }`}
                  >
                    <span className='sr-only'>{statusSr}: </span>
                    {label}
                  </div>
                  {description ? (
                    <div
                      className={`mt-0.5 text-[12px] leading-relaxed ${
                        active ? 'text-[var(--aurora-text2)]' : 'text-[var(--aurora-text3)]'
                      }`}
                    >
                      {text(description)}
                    </div>
                  ) : null}
                </div>
              </button>

              {!isLast ? (
                <div
                  aria-hidden
                  className='my-0.5 ml-[17px] h-4 w-0.5 rounded-full transition-colors'
                  style={{ background: completed ? accent : 'var(--aurora-line2)' }}
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
