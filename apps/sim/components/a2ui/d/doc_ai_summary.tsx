'use client'

import { ExternalLink, FileText, Sparkles } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  optNum,
  Pill,
  type Rec,
  Rich,
  safeUrl,
  text,
} from '../shared'

const SAFE_DOC_ID = /^[a-zA-Z0-9_-]{10,}$/

export default function DocAiSummary({ props, emit }: AtomProps<'doc_ai_summary'>) {
  const raw = props as Rec
  const title = text(props.title, 'AI Summary')
  const docId = text(props.doc_id)
  const prompt = text(props.prompt)
  const model = text(props.model, 'Gemini')
  const accent = color(props.accent, 'var(--aurora-accent)')
  const showMeta = bool(props.show_meta, true)
  const summary = text(raw.summary ?? raw.content ?? raw.body)
  const explicitUrl = safeUrl(raw.url ?? raw.doc_url)
  const docUrl =
    explicitUrl ??
    (SAFE_DOC_ID.test(docId) ? `https://docs.google.com/document/d/${docId}/edit` : undefined)
  const wordCount =
    optNum(raw.word_count) ?? (summary ? summary.split(/\s+/).filter(Boolean).length : undefined)
  const readMins = wordCount ? Math.max(1, Math.round(wordCount / 200)) : undefined

  const footer = showMeta ? (
    <div className='flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
      <div className='flex flex-wrap items-center gap-2'>
        <FileText className='size-3.5 shrink-0' />
        {wordCount ? (
          <span>
            {wordCount.toLocaleString()} words · ~{readMins} min read
          </span>
        ) : docId ? (
          <span className='font-mono text-[11px]'>Doc: {docId}</span>
        ) : (
          <span>Static summary card</span>
        )}
      </div>
      {docUrl ? (
        <a
          href={docUrl}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => emit('press')}
          className='inline-flex items-center gap-1 font-semibold hover:underline'
          style={{ color: accent }}
        >
          Open doc
          <ExternalLink className='size-3' />
        </a>
      ) : null}
    </div>
  ) : undefined

  return (
    <AtomCard
      style={{
        borderColor: `color-mix(in srgb, ${accent} 28%, var(--aurora-line))`,
        boxShadow: `inset 0 1px 0 0 color-mix(in srgb, ${accent} 30%, transparent)`,
      }}
      title={
        <span className='inline-flex items-center gap-2'>
          <Sparkles className='size-4 shrink-0' style={{ color: accent }} />
          <span>{title}</span>
        </span>
      }
      actions={<Pill tone='accent'>{model}</Pill>}
      footer={footer}
    >
      {summary ? (
        <Rich value={summary} />
      ) : (
        <div className='space-y-2'>
          {prompt ? (
            <p className='text-[13px] text-[var(--aurora-text2)] italic leading-relaxed'>
              {prompt}
            </p>
          ) : null}
          <p className='text-[12px] text-[var(--aurora-text3)]'>
            Live Google Doc AI summarization requires server-side authentication.
          </p>
        </div>
      )}
    </AtomCard>
  )
}
