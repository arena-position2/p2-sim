'use client'

import { useState } from 'react'
import { Bell, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  TONE,
  text,
  toneOf,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function NotificationStack({ props, emit }: AtomProps<'notification_stack'>) {
  const title = text(props.title)
  const rawItems = itemsOf(props, 'items', 'notifications')

  const [dismissed, setDismissed] = useState<Set<number>>(() => new Set())
  const [readSet, setReadSet] = useState<Set<number>>(() => new Set())

  const visibleEntries = rawItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => !dismissed.has(idx))

  const unreadCount = visibleEntries.filter(
    ({ item, idx }) => bool(item.unread, false) && !readSet.has(idx)
  ).length

  const markAllRead = () => {
    setReadSet(new Set(rawItems.map((_, idx) => idx)))
    emit('change')
  }

  if (!rawItems.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No notifications</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || 'Notifications'}
      actions={
        <div className='flex items-center gap-2'>
          {unreadCount > 0 ? (
            <>
              <Pill tone='info' dot>
                {unreadCount} unread
              </Pill>
              <button
                type='button'
                onClick={markAllRead}
                className='cursor-pointer font-medium text-[12px] text-[var(--aurora-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                Mark all read
              </button>
            </>
          ) : null}
        </div>
      }
      bodyClassName='flex flex-col divide-y divide-[var(--aurora-line)]'
    >
      {visibleEntries.length === 0 ? (
        <EmptyNote>All caught up</EmptyNote>
      ) : (
        visibleEntries.map(({ item, idx }) => {
          const itemTitle = pick(item, 'title', 'label', 'name')
          const body = pick(item, 'body', 'text', 'description', 'message')
          const time = pick(item, 'time', 'timestamp', 'date')
          const icon = text(item.icon)
          const isUnread = bool(item.unread, false) && !readSet.has(idx)
          const tone = item.type ? toneOf(item.type, 'neutral') : isUnread ? 'info' : 'neutral'
          const toneStyle = TONE[tone]

          return (
            <div
              key={idx}
              className={`group flex items-start gap-3 py-3 transition-colors first:pt-1 last:pb-1 ${
                isUnread ? '-mx-2 rounded-xl bg-[var(--aurora-selected)]/35 px-2' : ''
              }`}
            >
              <button
                type='button'
                onClick={() => {
                  if (isUnread) {
                    setReadSet((prev) => new Set(prev).add(idx))
                  }
                  emit('select')
                }}
                className='flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <span
                  className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border ${toneStyle.bg} ${toneStyle.border} ${toneStyle.text}`}
                >
                  {icon ? (
                    <AtomIcon name={icon} size={15} />
                  ) : (
                    <Bell aria-hidden className='size-4' />
                  )}
                </span>
                <div className='min-w-0 flex-1'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <span
                      className={`truncate text-[13px] text-[var(--aurora-text)] ${
                        isUnread ? 'font-bold' : 'font-medium'
                      }`}
                    >
                      {itemTitle || 'Notification'}
                    </span>
                    {time ? (
                      <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>
                        {time}
                      </span>
                    ) : null}
                  </div>
                  {body ? (
                    <p className='mt-0.5 line-clamp-2 text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                      {body}
                    </p>
                  ) : null}
                </div>
                {isUnread ? (
                  <span
                    aria-label='Unread'
                    className='mt-2 size-2 shrink-0 rounded-full bg-[var(--aurora-accent)]'
                  />
                ) : null}
              </button>
              <button
                type='button'
                aria-label={`Dismiss ${itemTitle || 'notification'}`}
                onClick={() => {
                  setDismissed((prev) => new Set(prev).add(idx))
                  emit('change')
                }}
                className='mt-1 shrink-0 cursor-pointer rounded-md p-1 text-[var(--aurora-text3)] opacity-70 transition-opacity hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <X aria-hidden className='size-3.5' />
              </button>
            </div>
          )
        })
      )}
    </AtomCard>
  )
}
