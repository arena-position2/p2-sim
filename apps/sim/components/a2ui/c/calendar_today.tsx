'use client'

import { Calendar, Clock, MapPin } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'

export default function CalendarToday({ props, emit }: AtomProps<'calendar_today'>) {
  const title = text(props.title, "Today's Schedule")
  const maxResults = Math.max(1, Math.round(num(props.max_results, 8)))
  const rawEvents = itemsOf(rec(props), 'events', 'schedule').slice(0, maxResults)

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Calendar className='size-4 text-[var(--aurora-accent)]' aria-hidden />
          {title}
        </span>
      }
      actions={<Pill tone='neutral'>{dateLabel}</Pill>}
    >
      {rawEvents.length === 0 ? (
        <EmptyNote>Nothing scheduled today.</EmptyNote>
      ) : (
        <ul className='flex flex-col divide-y divide-[var(--aurora-line)]'>
          {rawEvents.map((ev, index) => {
            const eventTitle = pick(ev, 'title', 'summary', 'label', 'name') || 'Untitled event'
            const allDay = bool(ev.allDay ?? ev.all_day)
            const timeStr = allDay
              ? 'All day'
              : pick(ev, 'timeStr', 'time', 'start', 'start_time') || '—'
            const location = pick(ev, 'location', 'room', 'where')
            const href = safeUrl(ev.url ?? ev.href ?? ev.link)

            const content = (
              <div className='flex items-start gap-3 py-2.5'>
                <div className='flex w-[68px] shrink-0 items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-1.5 text-center font-mono font-semibold text-[11px] text-[var(--aurora-accent)]'>
                  {timeStr}
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='truncate font-medium text-[14px] text-[var(--aurora-text)]'>
                    {eventTitle}
                  </div>
                  {location ? (
                    <div className='mt-0.5 flex items-center gap-1 text-[12px] text-[var(--aurora-text3)]'>
                      <MapPin className='size-3 shrink-0' aria-hidden />
                      <span className='truncate'>{location}</span>
                    </div>
                  ) : (
                    <div className='mt-0.5 flex items-center gap-1 text-[12px] text-[var(--aurora-text3)]'>
                      <Clock className='size-3 shrink-0' aria-hidden />
                      <span>{allDay ? 'All-day event' : timeStr}</span>
                    </div>
                  )}
                </div>
              </div>
            )

            return (
              <li key={index} className='first:pt-0 last:pb-0'>
                {href ? (
                  <a
                    href={href}
                    target={/^https:/i.test(href) ? '_blank' : undefined}
                    rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
                    onClick={() => emit('press')}
                    className='block rounded-lg px-1 transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
