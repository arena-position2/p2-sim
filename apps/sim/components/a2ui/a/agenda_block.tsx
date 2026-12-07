'use client'

import { Calendar, MapPin, User } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  cnTab,
  color,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  Rich,
  type Tone,
  text,
  useAtomValue,
} from '../shared'

const TYPE_TONE: Record<string, Tone> = {
  keynote: 'accent',
  workshop: 'info',
  panel: 'success',
  social: 'warning',
  break: 'neutral',
}

export default function AgendaBlock({ props, bindings, emit }: AtomProps<'agenda_block'>) {
  const title = text(props.title)
  const date = text(props.date)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const slots = itemsOf(props, 'slots')
  const [selectedType, setType] = useAtomValue<string>(
    text(props.filter).toLowerCase() || undefined,
    bindings?.filter,
    'all'
  )
  const setSelectedType = (value: string) => {
    setType(value)
    emit('change')
  }

  const types = Array.from(
    new Set(slots.map((s) => text(s.type).trim().toLowerCase()).filter(Boolean))
  )

  const visibleSlots =
    selectedType === 'all'
      ? slots
      : slots.filter((s) => text(s.type).trim().toLowerCase() === selectedType)

  return (
    <AtomCard
      title={title || undefined}
      actions={
        date ? (
          <Pill tone='neutral'>
            <Calendar className='size-3' aria-hidden />
            {date}
          </Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3'
    >
      {slots.length === 0 ? (
        <EmptyNote>No scheduled slots.</EmptyNote>
      ) : (
        <>
          {types.length > 1 ? (
            <div
              className='flex flex-wrap gap-1.5'
              role='tablist'
              aria-label='Filter agenda by session type'
            >
              <button
                type='button'
                role='tab'
                aria-selected={selectedType === 'all'}
                onClick={() => setSelectedType('all')}
                className={cnTab(selectedType === 'all')}
              >
                All ({slots.length})
              </button>
              {types.map((slotType) => (
                <button
                  key={slotType}
                  type='button'
                  role='tab'
                  aria-selected={selectedType === slotType}
                  onClick={() => setSelectedType(slotType)}
                  className={cnTab(selectedType === slotType)}
                >
                  <span className='capitalize'>{slotType}</span>
                </button>
              ))}
            </div>
          ) : null}

          <ol className='divide-y divide-[var(--aurora-line)] overflow-hidden rounded-xl border border-[var(--aurora-line)]'>
            {visibleSlots.map((slot, index) => {
              const slotTime = pick(slot, 'time', 'start', 'hour')
              const slotTitle = pick(slot, 'title', 'label', 'name')
              const speaker = pick(slot, 'speaker', 'host', 'presenter')
              const location = pick(slot, 'location', 'room', 'venue')
              const description = pick(slot, 'description', 'summary', 'body', 'text')
              const slotType = text(slot.type).trim().toLowerCase()
              const tone = TYPE_TONE[slotType] ?? 'neutral'

              return (
                <li key={index} className='flex flex-col bg-[var(--aurora-card)]/40 sm:flex-row'>
                  <div
                    className='flex shrink-0 items-center justify-between gap-2 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3.5 py-2.5 sm:w-24 sm:flex-col sm:items-end sm:justify-start sm:border-r-2 sm:border-b-0 sm:py-3.5'
                    style={{ borderRightColor: accent }}
                  >
                    <span
                      className='font-mono font-semibold text-[12px] tabular-nums'
                      style={{ color: accent }}
                    >
                      {slotTime || '—'}
                    </span>
                    {slotType ? (
                      <Pill tone={tone} className='capitalize sm:hidden'>
                        {slotType}
                      </Pill>
                    ) : null}
                  </div>
                  <div className='min-w-0 flex-1 px-4 py-3'>
                    <div className='flex flex-wrap items-start justify-between gap-2'>
                      <div className='font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                        {slotTitle || 'Untitled session'}
                      </div>
                      {slotType ? (
                        <Pill tone={tone} className='hidden capitalize sm:inline-flex'>
                          {slotType}
                        </Pill>
                      ) : null}
                    </div>
                    {speaker || location ? (
                      <div className='mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[var(--aurora-text2)]'>
                        {speaker ? (
                          <span className='inline-flex items-center gap-1.5'>
                            <User className='size-3.5 text-[var(--aurora-text3)]' aria-hidden />
                            {speaker}
                          </span>
                        ) : null}
                        {location ? (
                          <span className='inline-flex items-center gap-1.5'>
                            <MapPin className='size-3.5 text-[var(--aurora-text3)]' aria-hidden />
                            {location}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    {description ? (
                      <Rich
                        value={description}
                        className='mt-1.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                      />
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </AtomCard>
  )
}
