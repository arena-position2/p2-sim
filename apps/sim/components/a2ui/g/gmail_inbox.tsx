'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Mail } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  color,
  EmptyNote,
  hash,
  initials,
  itemsOf,
  num,
  pick,
  safeUrl,
  text,
} from '../shared'

const AVATAR_PALETTE = [
  '#6366f1',
  '#38bdf8',
  '#a78bfa',
  '#34d399',
  '#f59e0b',
  '#f87171',
  '#fb923c',
  '#4ade80',
]

function parseSender(raw: string): { name: string; addr: string } {
  const match = raw.match(/^(.+?)\s*<([^>]+)>/)
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, '').trim() || match[2].trim(),
      addr: match[2].trim(),
    }
  }
  return { name: raw.trim() || 'Unknown', addr: raw.trim() }
}

export default function GmailInbox({ props, emit }: AtomProps<'gmail_inbox'>) {
  const title = text(props.title, 'Inbox')
  const maxCount = clamp(Math.round(num(props.count, 10)), 1, 20)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const items = itemsOf(props, 'items', 'messages', 'threads').slice(0, maxCount)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const scrollTo = (index: number) => {
    const next = clamp(index, 0, Math.max(0, items.length - 1))
    setActiveIndex(next)
    emit('change')
    const track = trackRef.current
    if (!track) return
    const child = track.children[next] as HTMLElement | undefined
    if (child && typeof track.scrollTo === 'function') {
      track.scrollTo({ left: child.offsetLeft, behavior: 'smooth' })
    }
  }

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Mail aria-hidden className='size-4' style={{ color: accent }} />
          <span>{title}</span>
        </span>
      }
      actions={
        items.length > 1 ? (
          <div className='flex items-center gap-1'>
            <button
              type='button'
              aria-label='Previous message'
              disabled={activeIndex === 0}
              onClick={() => scrollTo(activeIndex - 1)}
              className='inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-opacity hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-35'
            >
              <ChevronLeft className='size-4' />
            </button>
            <button
              type='button'
              aria-label='Next message'
              disabled={activeIndex >= items.length - 1}
              onClick={() => scrollTo(activeIndex + 1)}
              className='inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-opacity hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-35'
            >
              <ChevronRight className='size-4' />
            </button>
          </div>
        ) : undefined
      }
    >
      {!items.length ? (
        <EmptyNote>No messages</EmptyNote>
      ) : (
        <div className='flex min-w-0 flex-col gap-3'>
          <div
            ref={trackRef}
            onScroll={() => {
              const track = trackRef.current
              if (!track || !track.children.length) return
              const cardW = (track.children[0] as HTMLElement).offsetWidth || 260
              setActiveIndex(
                clamp(Math.round(track.scrollLeft / (cardW + 12)), 0, items.length - 1)
              )
            }}
            className='flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1'
          >
            {items.map((msg, index) => {
              const rawFrom = pick(msg, 'from', 'sender', 'author')
              const sender = parseSender(rawFrom || pick(msg, 'label', 'name') || 'Sender')
              const subject = pick(msg, 'subject', 'title', 'label') || '(no subject)'
              const snippet = pick(msg, 'snippet', 'body', 'text', 'preview')
              const timestamp = pick(msg, 'date', 'timestamp', 'time')
              const unread = bool(msg.unread, false)
              const href = safeUrl(msg.url ?? msg.href ?? msg.link)
              const avatarBg = AVATAR_PALETTE[hash(sender.name) % AVATAR_PALETTE.length]

              const cardContent = (
                <>
                  <div className='flex items-center gap-2.5'>
                    <span
                      aria-hidden
                      className='inline-flex size-8 shrink-0 items-center justify-center rounded-full font-bold text-[11px] text-white'
                      style={{ background: avatarBg }}
                    >
                      {initials(sender.name) || '?'}
                    </span>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center justify-between gap-2'>
                        <span
                          className={`truncate text-[13px] text-[var(--aurora-text)] ${
                            unread ? 'font-bold' : 'font-medium'
                          }`}
                        >
                          {sender.name}
                        </span>
                        {timestamp ? (
                          <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>
                            {timestamp}
                          </span>
                        ) : null}
                      </div>
                      {sender.addr && sender.addr !== sender.name ? (
                        <div className='truncate text-[11px] text-[var(--aurora-text3)]'>
                          {sender.addr}
                        </div>
                      ) : null}
                    </div>
                    {unread ? (
                      <span
                        aria-label='Unread'
                        className='size-2 shrink-0 rounded-full'
                        style={{ background: accent }}
                      />
                    ) : null}
                  </div>
                  <div
                    className={`mt-2.5 truncate text-[13px] text-[var(--aurora-text)] ${
                      unread ? 'font-semibold' : 'font-normal'
                    }`}
                  >
                    {subject}
                  </div>
                  {snippet ? (
                    <p className='mt-1 line-clamp-2 text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                      {snippet}
                    </p>
                  ) : null}
                </>
              )

              const cardClass =
                'flex w-[260px] max-w-full shrink-0 snap-start flex-col rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-3.5 text-left transition-colors hover:border-[var(--aurora-line2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'

              return href && href !== '#' ? (
                <a
                  key={index}
                  href={href}
                  target={/^https:/i.test(href) ? '_blank' : undefined}
                  rel={/^https:/i.test(href) ? 'noopener noreferrer' : undefined}
                  onClick={() => emit('press')}
                  className={cardClass}
                >
                  {cardContent}
                </a>
              ) : (
                <button
                  key={index}
                  type='button'
                  onClick={() => {
                    setActiveIndex(index)
                    emit('press')
                  }}
                  className={`${cardClass} cursor-pointer`}
                >
                  {cardContent}
                </button>
              )
            })}
          </div>
          {items.length > 1 ? (
            <div className='flex items-center justify-center gap-1.5'>
              {items.map((_, idx) => (
                <button
                  key={idx}
                  type='button'
                  aria-label={`Go to message ${idx + 1}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  onClick={() => scrollTo(idx)}
                  className='h-1.5 cursor-pointer rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  style={{
                    width: idx === activeIndex ? 20 : 6,
                    background: idx === activeIndex ? accent : 'var(--aurora-line2)',
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </AtomCard>
  )
}
