'use client'

import type { KeyboardEvent } from 'react'
import { ArrowUp, Paperclip, Square } from 'lucide-react'
import { type AtomProps, bool, isRec, list, text, useAtomValue } from '../shared'

export default function ChatComposer({ props, emit, bindings, on }: AtomProps<'chat_composer'>) {
  const [draft, setDraft] = useAtomValue<string>(props.value ?? undefined, bindings?.value, '')
  const streaming = text(props.status) === 'streaming'
  const disabled = bool(props.disabled)
  const model = text(props.model)
  const names = list(props.attachments)
    .map((item) => (isRec(item) ? text(item.name) : text(item)))
    .filter(Boolean)
  const canSend = !disabled && !streaming && draft.trim().length > 0
  const stacked = Boolean(model)

  const send = () => {
    if (canSend) emit('send')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  const attachButton =
    !on || on('attach').bound || props.attach === true ? (
      <button
        type='button'
        aria-label='Attach file'
        disabled={disabled}
        onClick={() => emit('attach')}
        className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-40'
      >
        <Paperclip aria-hidden className='size-4' />
      </button>
    ) : null

  const actionButton = streaming ? (
    <button
      type='button'
      aria-label='Stop generating'
      onClick={() => emit('stop')}
      className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-accent-tint)]'
    >
      <Square aria-hidden className='size-3.5 fill-current' />
    </button>
  ) : (
    <button
      type='button'
      aria-label='Send message'
      disabled={!canSend}
      onClick={send}
      className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40'
    >
      <ArrowUp aria-hidden className='size-4' />
    </button>
  )

  if (stacked) {
    return (
      <div className='mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3 py-2.5 focus-within:ring-2 focus-within:ring-[var(--aurora-accent)]/35'>
        {names.length ? (
          <div className='flex flex-wrap gap-1.5'>
            {names.map((name, index) => (
              <span
                key={`${name}-${index}`}
                className='inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[12px] text-[var(--aurora-text2)]'
              >
                <Paperclip aria-hidden className='size-3 shrink-0' />
                <span className='truncate'>{name}</span>
              </span>
            ))}
          </div>
        ) : null}
        <textarea
          rows={1}
          value={draft}
          placeholder={text(props.placeholder, 'Message')}
          disabled={disabled}
          aria-label={text(props.placeholder, 'Message')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          className='max-h-40 min-h-[24px] w-full resize-none bg-transparent text-[14px] text-[var(--aurora-text)] leading-relaxed placeholder:text-[var(--aurora-text3)] focus-visible:outline-none disabled:opacity-60'
        />
        <div className='flex items-center justify-between gap-2'>
          <div className='flex min-w-0 items-center gap-1.5'>
            {attachButton}
            <span className='truncate text-[12px] text-[var(--aurora-text3)]'>{model}</span>
          </div>
          {actionButton}
        </div>
      </div>
    )
  }

  return (
    <div className='flex shrink-0 flex-col gap-2 border-[var(--aurora-line)] border-t bg-[var(--aurora-card)] px-3 py-3'>
      {names.length ? (
        <div className='flex flex-wrap gap-1.5 px-1'>
          {names.map((name, index) => (
            <span
              key={`${name}-${index}`}
              className='inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[12px] text-[var(--aurora-text2)]'
            >
              <Paperclip aria-hidden className='size-3 shrink-0' />
              <span className='truncate'>{name}</span>
            </span>
          ))}
        </div>
      ) : null}
      <div className='flex items-end gap-2'>
        {attachButton}
        <textarea
          rows={1}
          value={draft}
          placeholder={text(props.placeholder, 'Type a message')}
          disabled={disabled}
          aria-label={text(props.placeholder, 'Type a message')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          className='max-h-36 min-h-[38px] flex-1 resize-none rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2 text-[13.5px] text-[var(--aurora-text)] leading-snug placeholder:text-[var(--aurora-text3)] focus:border-[var(--aurora-accent)] focus:outline-none disabled:opacity-60'
        />
        {actionButton}
      </div>
    </div>
  )
}
