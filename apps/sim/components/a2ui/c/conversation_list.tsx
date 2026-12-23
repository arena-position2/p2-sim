'use client'

import { BellOff, Hash, Pin, Trash2, Users } from 'lucide-react'
import {
  type AtomProps,
  Avatar,
  bool,
  EmptyNote,
  itemsOf,
  num,
  pick,
  type Rec,
  text,
  useAtomValue,
} from '../shared'

const STATUS_DOT: Record<string, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-400',
  busy: 'bg-rose-500',
  offline: 'bg-[var(--aurora-text3)]/50',
}

export default function ConversationList({
  props,
  emit,
  bindings,
  on,
}: AtomProps<'conversation_list'>) {
  const raw = props as Rec
  const title = text(props.title)
  const items = itemsOf(props, 'items', 'conversations').slice(0, 200)
  const emptyText = text(props.empty_text, 'No conversations')
  const framed = bool(raw.framed, true)
  const compact = bool(raw.compact, false)
  const hideAvatar = bool(raw.hide_avatar, compact)
  const propValue =
    props.value !== undefined && props.value !== null ? text(props.value) : undefined
  const [selectedId, setSelectedId] = useAtomValue<string>(propValue, bindings?.value, '')
  const canDelete = Boolean(on?.('delete').bound)

  return (
    <div
      data-panel-fill={framed ? undefined : true}
      className={
        framed
          ? 'flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)]'
          : 'flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
      }
    >
      {title ? (
        <div className='flex items-center justify-between gap-2 border-[var(--aurora-line)] border-b px-3.5 py-2.5'>
          <h3 className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>{title}</h3>
          {items.length > 0 ? (
            <span className='rounded-full bg-[var(--aurora-glass2)] px-2 py-0.5 font-medium text-[11px] text-[var(--aurora-text3)]'>
              {items.length}
            </span>
          ) : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className='p-5'>
          <EmptyNote>{emptyText}</EmptyNote>
        </div>
      ) : (
        <ul
          aria-label={title || 'Conversations'}
          className={
            framed
              ? 'flex max-h-[540px] flex-col gap-0.5 overflow-y-auto p-1.5'
              : 'flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5'
          }
        >
          {items.map((item, index) => {
            const id = pick(item, 'id', 'value', 'slug') || String(index)
            const name = pick(item, 'name', 'title', 'label') || `Conversation ${index + 1}`
            const preview = pick(item, 'last_message', 'preview', 'subtitle', 'message')
            const time = pick(item, 'time', 'timestamp', 'updated_at', 'meta')
            const group = text(item.group)
            const prevGroup = index > 0 ? text(items[index - 1]?.group) : ''
            const showGroup = Boolean(group && group !== prevGroup)
            const status = text(item.status).trim().toLowerCase()
            const kind = text(item.kind ?? item.type)
              .trim()
              .toLowerCase()
            const rawUnread = item.unread_count ?? item.unread
            const unreadCount =
              typeof rawUnread === 'boolean'
                ? rawUnread
                  ? 1
                  : 0
                : Math.max(0, Math.trunc(num(rawUnread, 0)))
            const pinned = bool(item.pinned, false)
            const muted = bool(item.muted, false)
            const isSelected = selectedId !== '' && selectedId === id
            const dotClass = STATUS_DOT[status]

            return (
              <li key={id}>
                {showGroup ? (
                  <div className='px-2.5 pt-2.5 pb-1 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-wider first:pt-1'>
                    {group}
                  </div>
                ) : null}
                <div
                  className={`flex w-full min-w-0 items-center gap-1 rounded-xl ${
                    isSelected
                      ? 'bg-[var(--aurora-accent-tint)]'
                      : 'hover:bg-[var(--aurora-glass2)]'
                  }`}
                >
                  <button
                    type='button'
                    role='option'
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedId(id)
                      emit('select')
                    }}
                    className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset ${
                      compact ? 'py-2' : 'py-2.5'
                    }`}
                  >
                    {!hideAvatar ? (
                      <div className='relative shrink-0'>
                        {kind === 'channel' ? (
                          <span className='inline-flex size-10 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]'>
                            <Hash aria-hidden className='size-4' />
                          </span>
                        ) : (
                          <Avatar name={name} src={item.avatar_url ?? item.avatar} size={40} />
                        )}
                        {dotClass && kind !== 'channel' ? (
                          <span
                            aria-label={status}
                            className={`-bottom-0.5 -right-0.5 absolute size-2.5 rounded-full ring-2 ring-[var(--aurora-card)] ${dotClass}`}
                          />
                        ) : null}
                      </div>
                    ) : null}

                    <div className='min-w-0 flex-1'>
                      <div className='flex items-baseline justify-between gap-2'>
                        <span className='flex min-w-0 items-center gap-1.5'>
                          <span
                            className={`truncate text-[13.5px] text-[var(--aurora-text)] leading-snug ${
                              unreadCount > 0 || isSelected ? 'font-semibold' : 'font-medium'
                            }`}
                          >
                            {name}
                          </span>
                          {kind === 'group' ? (
                            <Users
                              aria-label='Group'
                              className='size-3 shrink-0 text-[var(--aurora-text3)]'
                            />
                          ) : null}
                          {pinned ? (
                            <Pin
                              aria-label='Pinned'
                              className='size-3 shrink-0 text-[var(--aurora-text3)]'
                            />
                          ) : null}
                          {muted ? (
                            <BellOff
                              aria-label='Muted'
                              className='size-3 shrink-0 text-[var(--aurora-text3)]'
                            />
                          ) : null}
                        </span>
                        {time ? (
                          <span
                            className={`shrink-0 text-[11px] ${
                              unreadCount > 0
                                ? 'font-medium text-[var(--aurora-accent)]'
                                : 'text-[var(--aurora-text3)]'
                            }`}
                          >
                            {time}
                          </span>
                        ) : null}
                      </div>

                      {preview || unreadCount > 0 ? (
                        <div className='mt-0.5 flex items-center justify-between gap-2'>
                          <span
                            className={`truncate text-[12.5px] leading-snug ${
                              unreadCount > 0
                                ? 'font-medium text-[var(--aurora-text)]'
                                : 'text-[var(--aurora-text2)]'
                            }`}
                          >
                            {preview || '\u00A0'}
                          </span>
                          {unreadCount > 0 ? (
                            <span
                              aria-label={`${unreadCount} unread`}
                              className='inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--aurora-accent)] px-1.5 font-semibold text-[11px] text-white'
                            >
                              {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </button>
                  {canDelete ? (
                    <button
                      type='button'
                      aria-label={`Delete ${name}`}
                      onClick={() => {
                        setSelectedId(id)
                        emit('delete')
                      }}
                      className='mr-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]'
                    >
                      <Trash2 aria-hidden className='size-3.5' />
                    </button>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
