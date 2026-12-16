'use client'

import { EllipsisVertical, Hash, Info, Phone, Search, Video } from 'lucide-react'
import { type AtomProps, Avatar, bool, list, type Rec, text } from '../shared'

const STATUS_DOT: Record<string, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-400',
  busy: 'bg-rose-500',
  offline: 'bg-[var(--aurora-text3)]/50',
}

const HEADER_EVENTS = ['search', 'call', 'video', 'info', 'more'] as const

const ACTION_META: Record<(typeof HEADER_EVENTS)[number], { label: string; icon: typeof Search }> =
  {
    search: { label: 'Search in conversation', icon: Search },
    call: { label: 'Start voice call', icon: Phone },
    video: { label: 'Start video call', icon: Video },
    info: { label: 'Conversation details', icon: Info },
    more: { label: 'More options', icon: EllipsisVertical },
  }

type HeaderEvent = (typeof HEADER_EVENTS)[number]

const isHeaderEvent = (key: string): key is HeaderEvent =>
  (HEADER_EVENTS as readonly string[]).includes(key)

const DEFAULT_ACTIONS: HeaderEvent[] = ['search', 'info', 'more']

export default function ChatHeader({ props, emit, on }: AtomProps<'chat_header'>) {
  const name = text(props.name, 'Conversation')
  const subtitle = text(props.subtitle)
  const status = text(props.status).trim().toLowerCase()
  const kind = text(props.kind).trim().toLowerCase()
  const hideAvatar = bool((props as Rec).hide_avatar, kind === 'assistant')
  const rawActions = list(props.actions)
    .map((item) => text(item).trim().toLowerCase())
    .filter(isHeaderEvent)
  const actions =
    props.actions === undefined ? DEFAULT_ACTIONS.filter((key) => !on || on(key).bound) : rawActions
  const dotClass = STATUS_DOT[status]

  if (kind === 'assistant') {
    return (
      <div className='mx-auto w-full min-w-0 max-w-3xl px-1 pt-1'>
        <h2 className='truncate font-semibold text-[15px] text-[var(--aurora-text)] leading-tight'>
          {name}
        </h2>
        {subtitle ? (
          <p className='mt-0.5 truncate text-[12px] text-[var(--aurora-text3)]'>{subtitle}</p>
        ) : null}
      </div>
    )
  }

  return (
    <div className='flex min-w-0 shrink-0 items-center justify-between gap-3 border-[var(--aurora-line)] border-b bg-[var(--aurora-card)] px-4 py-3'>
      <div className='flex min-w-0 items-center gap-3'>
        {!hideAvatar ? (
          <div className='relative shrink-0'>
            {kind === 'channel' ? (
              <span className='inline-flex size-9 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)]'>
                <Hash aria-hidden className='size-4' />
              </span>
            ) : (
              <Avatar name={name} src={props.avatar} size={38} />
            )}
            {dotClass && kind !== 'channel' ? (
              <span
                aria-label={status}
                className={`-bottom-0.5 -right-0.5 absolute size-2.5 rounded-full ring-2 ring-[var(--aurora-card)] ${dotClass}`}
              />
            ) : null}
          </div>
        ) : null}

        <div className='min-w-0'>
          <h2 className='truncate font-semibold text-[14.5px] text-[var(--aurora-text)] leading-tight'>
            {name}
          </h2>
          {subtitle ? (
            <p className='mt-0.5 truncate text-[12px] text-[var(--aurora-text2)]'>{subtitle}</p>
          ) : null}
        </div>
      </div>

      {actions.length > 0 ? (
        <div className='flex shrink-0 items-center gap-0.5'>
          {actions.map((key) => {
            const meta = ACTION_META[key]
            const Icon = meta.icon
            return (
              <button
                key={key}
                type='button'
                aria-label={meta.label}
                title={meta.label}
                onClick={() => emit(key)}
                className='inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <Icon aria-hidden className='size-4' />
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
