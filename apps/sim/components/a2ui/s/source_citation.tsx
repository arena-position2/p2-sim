'use client'

import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'

type CitationItem = {
  number: string
  title: string
  url?: string
  excerpt: string
  author: string
  date: string
  publisher: string
  note: string
}

function formatAuthors(value: unknown): string {
  if (Array.isArray(value)) {
    return value
      .map((a) => text(a))
      .filter(Boolean)
      .join(', ')
  }
  return text(value)
}

function parseSources(raw: Record<string, unknown>): CitationItem[] {
  const rawSources = raw.sources
  if (Array.isArray(rawSources)) {
    return rawSources
      .slice(0, 100)
      .map((entry, idx): CitationItem | null => {
        if (isRec(entry)) {
          const title = pick(entry, 'title', 'label', 'name')
          const url = safeUrl(entry.url ?? entry.href)
          if (!title && !url) return null
          return {
            number: text(entry.number) || String(idx + 1),
            title: title || url || `Source ${idx + 1}`,
            url,
            excerpt: pick(entry, 'excerpt', 'quote', 'snippet'),
            author: formatAuthors(entry.authors ?? entry.author),
            date: pick(entry, 'date', 'year'),
            publisher: text(entry.publisher),
            note: text(entry.note),
          }
        }
        const label = text(entry)
        if (!label) return null
        return {
          number: String(idx + 1),
          title: label,
          excerpt: '',
          author: '',
          date: '',
          publisher: '',
          note: '',
        }
      })
      .filter((item): item is CitationItem => item !== null)
  }

  const singleTitle = pick(raw, 'title', 'label')
  if (singleTitle) {
    return [
      {
        number: text(raw.number) || '1',
        title: singleTitle,
        url: safeUrl(raw.url ?? raw.href),
        excerpt: pick(raw, 'excerpt', 'quote'),
        author: formatAuthors(raw.authors ?? raw.author),
        date: pick(raw, 'date', 'year'),
        publisher: text(raw.publisher),
        note: text(raw.note),
      },
    ]
  }

  const fallbackList = list(rawSources)
  if (fallbackList.length && typeof rawSources === 'string') {
    return fallbackList.map((entry, idx) => ({
      number: String(idx + 1),
      title: text(entry),
      excerpt: '',
      author: '',
      date: '',
      publisher: '',
      note: '',
    }))
  }

  return []
}

export default function SourceCitation({ props, emit }: AtomProps<'source_citation'>) {
  const raw = rec(props)
  const heading = props.heading === undefined ? 'Sources' : text(props.heading)
  const sources = parseSources(raw)

  if (!sources.length) {
    return (
      <AtomCard eyebrow={heading || undefined}>
        <EmptyNote>No sources cited.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard eyebrow={heading || undefined}>
      <ol className='flex flex-col gap-2.5'>
        {sources.map((source, index) => {
          const meta = [source.author, source.date].filter(Boolean).join(' · ')
          const external = Boolean(source.url && /^https:/i.test(source.url))
          return (
            <li
              key={`${source.number}-${index}`}
              className='flex min-w-0 items-start gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-3'
            >
              <span className='mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-selected)] font-bold font-mono text-[11px] text-[var(--aurora-accent)]'>
                {source.number}
              </span>
              <div className='min-w-0 flex-1'>
                {source.url ? (
                  <a
                    href={source.url}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={() => emit('press')}
                    className='inline-flex max-w-full items-center gap-1.5 rounded font-semibold text-[14px] text-[var(--aurora-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    <span className='truncate'>{source.title}</span>
                    <ExternalLink aria-hidden className='size-3.5 shrink-0 opacity-75' />
                  </a>
                ) : (
                  <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
                    {source.title}
                  </div>
                )}
                {meta ? (
                  <div className='mt-0.5 text-[12px] text-[var(--aurora-text3)]'>{meta}</div>
                ) : null}
                {source.publisher ? (
                  <div className='mt-0.5 text-[12px] text-[var(--aurora-text3)] italic'>
                    {source.publisher}
                  </div>
                ) : null}
                {source.excerpt ? (
                  <blockquote className='mt-2 border-[var(--aurora-line2)] border-l-2 pl-2.5 text-[13px] text-[var(--aurora-text2)] italic leading-relaxed'>
                    “{source.excerpt}”
                  </blockquote>
                ) : null}
                {source.note ? (
                  <div className='mt-2 rounded-lg bg-[var(--aurora-inset)] px-2.5 py-1.5 text-[12px] text-[var(--aurora-text2)]'>
                    {source.note}
                  </div>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
