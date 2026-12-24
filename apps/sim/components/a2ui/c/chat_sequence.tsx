'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock,
  LoaderCircle,
  Wrench,
} from 'lucide-react'
import {
  type AtomProps,
  Avatar,
  animation,
  bool,
  EmptyNote,
  isRec,
  itemsOf,
  MotionStyles,
  num,
  pick,
  type Rec,
  Rich,
  text,
} from '../shared'

function Receipt({ status }: { status: string }) {
  if (status === 'read') return <CheckCheck aria-label='Read' className='size-3.5 text-sky-200' />
  if (status === 'delivered')
    return <CheckCheck aria-label='Delivered' className='size-3.5 text-white/75' />
  if (status === 'sending') return <Clock aria-label='Sending' className='size-3 text-white/70' />
  return <Check aria-label='Sent' className='size-3.5 text-white/75' />
}

function ToolCallRow({ tool }: { tool: Rec }) {
  const name = text(tool.name, 'tool')
  const status = text(tool.status, 'ok').toLowerCase()
  const [open, setOpen] = useState(!bool(tool.collapsed, true))
  const result = text(tool.result)
  const argsText =
    tool.args === undefined
      ? ''
      : typeof tool.args === 'string'
        ? tool.args
        : JSON.stringify(tool.args, null, 2)

  return (
    <div className='w-full rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] text-[12.5px]'>
      <button
        type='button'
        onClick={() => setOpen((prev) => !prev)}
        className='flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left hover:bg-[var(--aurora-glass2)]'
      >
        <span className='flex min-w-0 items-center gap-2'>
          <Wrench aria-hidden className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
          <span className='truncate font-medium font-mono text-[var(--aurora-text)]'>{name}</span>
        </span>
        <span className='flex shrink-0 items-center gap-1.5 text-[11.5px] text-[var(--aurora-text3)]'>
          {status === 'running' ? (
            <LoaderCircle
              aria-label='Running'
              className='size-3.5 animate-spin text-[var(--aurora-accent)]'
            />
          ) : status === 'error' ? (
            <CircleAlert aria-label='Error' className='size-3.5 text-rose-500' />
          ) : (
            <CheckCircle2 aria-label='Done' className='size-3.5 text-emerald-500' />
          )}
          {open ? (
            <ChevronDown aria-hidden className='size-3.5' />
          ) : (
            <ChevronRight aria-hidden className='size-3.5' />
          )}
        </span>
      </button>
      {open ? (
        <div className='flex flex-col gap-2 border-[var(--aurora-line)] border-t px-3 py-2.5 text-[12px]'>
          {argsText ? (
            <pre className='overflow-x-auto rounded-lg bg-[var(--aurora-inset)] p-2 font-mono text-[11.5px] text-[var(--aurora-text2)]'>
              {argsText}
            </pre>
          ) : null}
          {result ? <div className='text-[var(--aurora-text)]'>{result}</div> : null}
        </div>
      ) : null}
    </div>
  )
}

function formatMeta(msg: Rec): string {
  const meta = isRec(msg.meta) ? msg.meta : null
  if (!meta) return ''
  const parts: string[] = []
  if (text(meta.model)) parts.push(text(meta.model))
  if (num(meta.tokens, 0) > 0) parts.push(`${Math.trunc(num(meta.tokens, 0))} tokens`)
  if (num(meta.latency_ms, 0) > 0) parts.push(`${(num(meta.latency_ms, 0) / 1000).toFixed(1)}s`)
  if (text(meta.timestamp)) parts.push(text(meta.timestamp))
  return parts.join(' · ')
}

export default function ChatSequence({ props }: AtomProps<'chat_sequence'>) {
  const messages = itemsOf(props, 'messages')
  const live = text((props as Rec).live)
  const thinking = text((props as Rec).thinking)
  const running = text((props as Rec).status) === 'running'
  const showLive = running && (live.length > 0 || thinking.length > 0)
  const mode = text((props as Rec).style, 'bubbles')
    .trim()
    .toLowerCase()
  const isDocument = mode === 'document'
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, live, thinking])

  if (!messages.length && !showLive) {
    if (isDocument) {
      return (
        <p className='mx-auto w-full max-w-3xl px-1 py-8 text-center text-[13.5px] text-[var(--aurora-text3)]'>
          No messages yet. Start the conversation below.
        </p>
      )
    }
    return (
      <div className='flex h-full min-h-[280px] flex-1 items-center justify-center bg-[var(--aurora-inset)] px-4'>
        <EmptyNote>No messages yet. Start the conversation below.</EmptyNote>
      </div>
    )
  }

  return (
    <div
      data-panel-fill
      className={`flex min-h-0 flex-1 flex-col overflow-hidden ${
        isDocument ? '' : 'h-full bg-[var(--aurora-inset)]'
      }`}
    >
      <MotionStyles />
      <div
        ref={scrollRef}
        data-a2ui-motion
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${
          isDocument ? 'py-2' : 'gap-1.5 px-4 py-4'
        }`}
        role='log'
        aria-label='Conversation'
      >
        <div
          className={
            isDocument
              ? 'mx-auto flex w-full max-w-3xl flex-col gap-6 px-1'
              : 'flex flex-col gap-1.5'
          }
        >
          {messages.map((msg, index) => {
            const role = text(msg.role, 'assistant').toLowerCase()
            const kind = text(msg.kind, 'text').toLowerCase()
            const day = text(msg.day ?? msg.date_label)
            const prevDay =
              index > 0 ? text(messages[index - 1]?.day ?? messages[index - 1]?.date_label) : ''
            const metaText = formatMeta(msg)

            if (role === 'system') {
              const sysText = pick(msg, 'text', 'content', 'message', 'body')
              return (
                <div
                  key={pick(msg, 'id') || index}
                  className='my-1.5 flex flex-col items-center gap-1.5'
                >
                  {day && day !== prevDay ? (
                    <span className='rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-0.5 font-medium text-[11px] text-[var(--aurora-text3)]'>
                      {day}
                    </span>
                  ) : null}
                  <span className='rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3 py-1 text-[11.5px] text-[var(--aurora-text2)]'>
                    {sysText}
                  </span>
                </div>
              )
            }

            if (kind === 'tool_call' && isRec(msg.tool)) {
              return (
                <div key={pick(msg, 'id') || index} className='flex flex-col items-start gap-1'>
                  <ToolCallRow tool={msg.tool} />
                  {metaText ? (
                    <span className='px-1 text-[11px] text-[var(--aurora-text3)]'>{metaText}</span>
                  ) : null}
                </div>
              )
            }

            const align = text(msg.align).toLowerCase()
            const isUser =
              align === 'right' ||
              (align !== 'left' &&
                role !== 'assistant' &&
                role !== 'ai' &&
                role !== 'bot' &&
                role !== 'other' &&
                role !== 'incoming')
            const sender = pick(msg, 'name', 'sender', 'author') || (isUser ? 'You' : 'Assistant')
            const body = pick(msg, 'text', 'content', 'message', 'body')
            const time = pick(msg, 'time', 'timestamp')

            if (isDocument) {
              return (
                <div key={pick(msg, 'id') || index} className='flex flex-col gap-1.5'>
                  {day && day !== prevDay ? (
                    <div className='my-1 flex justify-center'>
                      <span className='rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-2.5 py-0.5 font-medium text-[11px] text-[var(--aurora-text3)]'>
                        {day}
                      </span>
                    </div>
                  ) : null}

                  {isUser ? (
                    <div className='flex justify-end'>
                      <div className='max-w-[78%] rounded-2xl rounded-br-[4px] bg-[var(--aurora-accent)] px-4 py-2.5 text-white'>
                        <Rich
                          value={body}
                          className='text-[14px] text-white leading-relaxed [&_a]:text-white [&_code]:bg-white/15 [&_p]:text-white'
                        />
                      </div>
                    </div>
                  ) : (
                    <div className='flex min-w-0 flex-col gap-1.5'>
                      <Rich
                        value={body}
                        className='text-[14px] text-[var(--aurora-text)] leading-7'
                      />
                      {metaText || time ? (
                        <div className='flex items-center gap-2 text-[11px] text-[var(--aurora-text3)]'>
                          {metaText ? <span>{metaText}</span> : null}
                          {!metaText && time ? <span>{time}</span> : null}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              )
            }

            const status = text(msg.status).trim().toLowerCase()
            const reply = isRec(msg.reply_to) ? msg.reply_to : null
            const replyAuthor = reply ? pick(reply, 'author', 'sender', 'name') : ''
            const replyText = reply ? pick(reply, 'text', 'body', 'message') : ''

            const prev = index > 0 ? messages[index - 1] : null
            const next = index < messages.length - 1 ? messages[index + 1] : null
            const prevSender = prev ? pick(prev, 'name', 'sender', 'author') : ''
            const nextSender = next ? pick(next, 'name', 'sender', 'author') : ''
            const sameAsPrev = Boolean(
              prev &&
                text(prev.role).toLowerCase() !== 'system' &&
                prevSender === sender &&
                day === prevDay
            )
            const sameAsNext = Boolean(
              next && text(next.role).toLowerCase() !== 'system' && nextSender === sender
            )

            const reactions = isRec(msg.reactions)
              ? Object.entries(msg.reactions).filter(
                  ([, count]) => Number(count) > 0 || (Array.isArray(count) && count.length > 0)
                )
              : []

            return (
              <div key={pick(msg, 'id') || index} className={sameAsPrev ? '' : 'mt-1.5 first:mt-0'}>
                {day && day !== prevDay ? (
                  <div className='my-2.5 flex justify-center'>
                    <span className='rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-0.5 font-medium text-[11px] text-[var(--aurora-text3)]'>
                      {day}
                    </span>
                  </div>
                ) : null}

                <div
                  className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                  style={{ animation: animation('fade-up', 220, Math.min(index * 40, 320)) }}
                >
                  {!isUser ? (
                    <div className='w-7 shrink-0'>
                      {!sameAsNext ? (
                        <Avatar name={sender} src={msg.avatar_url ?? msg.avatar} size={28} />
                      ) : null}
                    </div>
                  ) : null}

                  <div
                    className={`flex min-w-0 max-w-[76%] flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {!isUser && !sameAsPrev ? (
                      <span className='mb-0.5 px-1 font-semibold text-[11px] text-[var(--aurora-text2)]'>
                        {sender}
                      </span>
                    ) : null}

                    <div
                      className={
                        isUser
                          ? 'rounded-2xl rounded-br-[4px] bg-[var(--aurora-accent)] px-3 py-2 text-white'
                          : 'rounded-2xl rounded-bl-[4px] border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3 py-2 text-[var(--aurora-text)]'
                      }
                    >
                      {replyText ? (
                        <div
                          className={
                            isUser
                              ? 'mb-1.5 rounded-md border-white/75 border-l-2 bg-white/15 px-2 py-1 text-[12px] text-white/95'
                              : 'mb-1.5 rounded-md border-[var(--aurora-accent)] border-l-2 bg-[var(--aurora-inset)] px-2 py-1 text-[12px] text-[var(--aurora-text2)]'
                          }
                        >
                          {replyAuthor ? (
                            <div className='font-semibold text-[11px]'>{replyAuthor}</div>
                          ) : null}
                          <div className='line-clamp-2'>{replyText}</div>
                        </div>
                      ) : null}

                      <Rich
                        value={body}
                        className={
                          isUser
                            ? 'text-[13.5px] text-white leading-snug [&_a]:text-white [&_code]:bg-white/15 [&_p]:text-white'
                            : 'text-[13.5px] leading-snug'
                        }
                      />

                      {reactions.length > 0 ? (
                        <div className='mt-1.5 flex flex-wrap gap-1'>
                          {reactions.map(([emoji, count]) => (
                            <span
                              key={emoji}
                              className={
                                isUser
                                  ? 'inline-flex items-center gap-1 rounded-full bg-white/20 px-1.5 py-0.5 text-[11px] text-white'
                                  : 'inline-flex items-center gap-1 rounded-full bg-[var(--aurora-glass2)] px-1.5 py-0.5 text-[11px] text-[var(--aurora-text2)]'
                              }
                            >
                              {emoji} {Array.isArray(count) ? count.length : String(count)}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {time || (isUser && status) ? (
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10.5px] leading-none ${
                            isUser ? 'text-white/75' : 'text-[var(--aurora-text3)]'
                          }`}
                        >
                          {time ? <span>{time}</span> : null}
                          {isUser && status ? <Receipt status={status} /> : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
          {showLive ? (
            <div className={isDocument ? 'flex flex-col gap-1.5' : 'mt-1.5 flex flex-col gap-1.5'}>
              {thinking ? (
                <p className='text-[12.5px] text-[var(--aurora-text3)] leading-relaxed'>
                  {thinking}
                </p>
              ) : null}
              {live ? (
                isDocument ? (
                  <Rich value={live} className='text-[14px] text-[var(--aurora-text)] leading-7' />
                ) : (
                  <div className='max-w-[76%] rounded-2xl rounded-bl-[4px] border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3 py-2'>
                    <Rich value={live} className='text-[13.5px] leading-snug' />
                  </div>
                )
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
