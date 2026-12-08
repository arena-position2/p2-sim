'use client'

import { Mail } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  clamp,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  text,
} from '../shared'

export default function GmailSummary({ props }: AtomProps<'gmail_summary'>) {
  const query = text(props.query, 'is:unread')
  const maxResults = clamp(Math.round(num(props.max_results, 5)), 1, 50)
  const items = itemsOf(props, 'items', 'messages', 'threads').slice(0, maxResults)

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Mail aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>Gmail Search</span>
        </span>
      }
      actions={
        <div className='flex flex-wrap items-center gap-1.5'>
          <Pill tone='accent'>{query}</Pill>
          <Pill tone='neutral'>max {maxResults}</Pill>
        </div>
      }
    >
      {items.length ? (
        <ul className='divide-y divide-[var(--aurora-line)]'>
          {items.map((msg, idx) => {
            const from = pick(msg, 'from', 'sender', 'author') || 'Unknown sender'
            const subject = pick(msg, 'subject', 'title', 'label') || '(no subject)'
            const date = pick(msg, 'date', 'timestamp', 'time')
            const snippet = pick(msg, 'snippet', 'body', 'text')
            return (
              <li key={idx} className='py-2.5 first:pt-0 last:pb-0'>
                <div className='flex items-baseline justify-between gap-2'>
                  <span className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                    {from}
                  </span>
                  {date ? (
                    <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>{date}</span>
                  ) : null}
                </div>
                <div className='mt-0.5 truncate text-[13px] text-[var(--aurora-text2)]'>
                  {subject}
                </div>
                {snippet ? (
                  <p className='mt-0.5 line-clamp-2 text-[12px] text-[var(--aurora-text3)]'>
                    {snippet}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyNote>
          No messages provided for query{' '}
          <code className='rounded bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--aurora-text)]'>
            {query}
          </code>{' '}
          (max {maxResults}).
        </EmptyNote>
      )}
    </AtomCard>
  )
}
