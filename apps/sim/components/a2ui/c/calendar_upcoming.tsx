'use client'

import { Calendar, Clock, MapPin } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, num, pick, rec, safeUrl } from '../shared'

function parseDayMonth(
  rawDate: string,
  fallbackDay: string,
  fallbackMonth: string
): { day: string; month: string } {
  if (fallbackDay && fallbackMonth) return { day: fallbackDay, month: fallbackMonth }
  if (rawDate) {
    const parsed = new Date(rawDate)
    if (!Number.isNaN(parsed.getTime())) {
      return {
        day: String(parsed.getUTCDate()),
        month: parsed.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
      }
    }
  }
  return { day: fallbackDay || '—', month: fallbackMonth || '' }
}

export default function CalendarUpcoming({ props, emit }: AtomProps<'calendar_upcoming'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading') || 'Upcoming Events'
  const maxResults = Math.max(1, Math.round(num(props.max_results, 5)))
  const events = itemsOf(raw, 'events', 'schedule').slice(0, maxResults)

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Calendar className='size-4 text-[var(--aurora-accent)]' aria-hidden />
          {title}
        </span>
      }
    >
      {events.length === 0 ? (
        <EmptyNote>No upcoming events.</EmptyNote>
      ) : (
        <ul className='flex flex-col divide-y divide-[var(--aurora-line)]'>
          {events.map((ev, index) => {
            const eventTitle = pick(ev, 'title', 'summary', 'label', 'name') || 'Untitled event'
            const { day, month } = parseDayMonth(
              pick(ev, 'date', 'start_date', 'start'),
              pick(ev, 'startDay', 'day'),
              pick(ev, 'startMonth', 'month')
            )
            const timeStr = pick(ev, 'timeStr', 'time', 'start_time')
            const location = pick(ev, 'location', 'room', 'where')
            const href = safeUrl(ev.url ?? ev.href ?? ev.link)

            const content = (
              <div className='flex items-center gap-3 py-2.5'>
                <div className='flex w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] py-1.5 text-center leading-tight'>
                  <span className='font-bold text-[15px] text-[var(--aurora-text)]'>{day}</span>
                  {month ? (
                    <span className='font-semibold text-[10px] text-[var(--aurora-accent)] uppercase tracking-wider'>
                      {month}
                    </span>
                  ) : null}
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='truncate font-medium text-[14px] text-[var(--aurora-text)]'>
                    {eventTitle}
                  </div>
                  <div className='mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-[var(--aurora-text3)]'>
                    {timeStr ? (
                      <span className='inline-flex items-center gap-1'>
                        <Clock className='size-3 shrink-0' aria-hidden />
                        {timeStr}
                      </span>
                    ) : null}
                    {location ? (
                      <span className='inline-flex items-center gap-1 truncate'>
                        <MapPin className='size-3 shrink-0' aria-hidden />
                        <span className='truncate'>{location}</span>
                      </span>
                    ) : null}
                  </div>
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
