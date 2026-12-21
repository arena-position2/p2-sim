'use client'

import {
  AtomCard,
  type AtomProps,
  animation,
  itemsOf,
  MotionStyles,
  pick,
  Rich,
  rec,
  statusLabel,
  TONE,
  type Tone,
  text,
  toneOf,
} from '../shared'

function statusTone(raw: unknown): { tone: Tone; isActive: boolean } {
  const key = text(raw, 'pending').trim().toLowerCase()
  if (key === 'done' || key === 'completed' || key === 'complete')
    return { tone: 'success', isActive: false }
  if (key === 'active' || key === 'running' || key === 'in_progress' || key === 'in-progress') {
    return { tone: 'info', isActive: true }
  }
  if (key === 'error' || key === 'failed') return { tone: 'error', isActive: false }
  if (key === 'warning' || key === 'warn') return { tone: 'warning', isActive: false }
  if (key === 'pending' || key === 'upcoming') return { tone: 'neutral', isActive: false }
  return { tone: toneOf(key, 'neutral'), isActive: false }
}

export default function StatusTimeline({ props }: AtomProps<'status_timeline'>) {
  const raw = rec(props)
  const title = text(props.title)
  const events = itemsOf(raw, 'events', 'items')

  if (!events.length) return null

  return (
    <AtomCard title={title || undefined} className='p-3 sm:p-3'>
      <MotionStyles />
      <ol data-a2ui-motion className='relative flex flex-col'>
        {events.map((ev, index) => {
          const { tone, isActive } = statusTone(ev.status)
          const t = TONE[tone]
          const isLast = index === events.length - 1
          const evTitle = pick(ev, 'title', 'label', 'name')
          const evDate = pick(ev, 'date', 'timestamp', 'time')
          const evText = pick(ev, 'detail', 'text', 'description', 'body', 'message', 'summary')
          const statusText = statusLabel(ev.status)
          const description = evText || statusText
          const showStatus = Boolean(statusText) && Boolean(evText) && statusText !== evText

          return (
            <li
              key={index}
              className='flex gap-3.5'
              style={{
                animation: animation(
                  'a2ui-fade-right',
                  400,
                  Math.min(index * 110, 1100),
                  'both ease-out'
                ),
              }}
            >
              <div className='flex w-4 shrink-0 flex-col items-center'>
                <span
                  aria-hidden
                  className={`mt-2 size-3 shrink-0 rounded-full ${t.dot}`}
                  style={
                    isActive
                      ? { boxShadow: `0 0 0 4px color-mix(in srgb, ${t.solid} 28%, transparent)` }
                      : undefined
                  }
                />
                {!isLast ? <span className='my-1 w-0.5 flex-1 bg-[var(--aurora-line2)]' /> : null}
              </div>

              <div
                className={`min-w-0 flex-1 rounded-xl border px-3 py-1.5 ${t.bg} ${t.border} ${
                  isLast ? '' : 'mb-1.5'
                }`}
              >
                {evTitle || showStatus ? (
                  <div className='flex items-baseline justify-between gap-3'>
                    {evTitle ? (
                      <div className='min-w-0 font-semibold text-[14px] text-[var(--aurora-text)]'>
                        {evTitle}
                      </div>
                    ) : null}
                    {showStatus ? (
                      <span className={`ml-auto shrink-0 text-[12px] ${t.text}`}>{statusText}</span>
                    ) : null}
                  </div>
                ) : null}
                {evDate ? (
                  <div
                    className={`mt-0.5 font-semibold text-[11px] uppercase tracking-[0.06em] ${t.text}`}
                  >
                    {evDate}
                  </div>
                ) : null}
                {description ? (
                  <Rich
                    value={description}
                    className='mt-0.5 text-[13px] text-[var(--aurora-text2)]'
                  />
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
