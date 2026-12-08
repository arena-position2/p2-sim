'use client'

import { ExternalLink, FileText, Sparkles } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  Rich,
  safeUrl,
  text,
} from '../shared'

export default function MultiDocAiBrief({ props }: AtomProps<'multi_doc_ai_brief'>) {
  const docs = list(props.docs)
  const defaultPrompt = text(props.default_prompt)
  const model = text(props.model) || 'Gemini'
  const accent = color(props.accent, 'var(--aurora-accent)')

  return (
    <AtomCard
      eyebrow='AI Document Brief'
      title={
        <span className='inline-flex items-center gap-2'>
          <Sparkles className='size-4 shrink-0' style={{ color: accent }} />
          <span>Multi-doc Brief</span>
        </span>
      }
      actions={<Pill tone='accent'>{model}</Pill>}
      footer={
        defaultPrompt ? (
          <div className='text-[12px] text-[var(--aurora-text3)]'>
            <span className='font-semibold text-[var(--aurora-text2)]'>Briefing prompt:</span>{' '}
            {defaultPrompt}
          </div>
        ) : undefined
      }
    >
      {!docs.length ? (
        <EmptyNote>No documents provided.</EmptyNote>
      ) : (
        <ul className='divide-y divide-[var(--aurora-line)]'>
          {docs.map((item, idx) => {
            const obj = isRec(item) ? item : { title: text(item) }
            const title = pick(obj, 'title', 'name', 'doc_id') || `Document ${idx + 1}`
            const docId = text(obj.doc_id)
            const url = safeUrl(obj.url ?? obj.href)
            const summary = pick(obj, 'summary', 'body', 'text', 'description')
            const docPrompt = text(obj.prompt)
            const errorMsg = text(obj.error)

            return (
              <li key={docId || idx} className='py-3 first:pt-0 last:pb-0'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='flex min-w-0 items-center gap-2'>
                    <FileText className='size-4 shrink-0 text-[var(--aurora-text3)]' />
                    <span className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
                      {title}
                    </span>
                  </div>
                  {url ? (
                    <a
                      href={url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='inline-flex shrink-0 items-center gap-1 font-semibold text-[12px] hover:underline'
                      style={{ color: accent }}
                    >
                      Open
                      <ExternalLink className='size-3' />
                    </a>
                  ) : null}
                </div>
                {errorMsg ? (
                  <p className='mt-1.5 text-[13px] text-[var(--aurora-bad-text)]'>{errorMsg}</p>
                ) : summary ? (
                  <Rich value={summary} className='mt-1.5 text-[13px] text-[var(--aurora-text2)]' />
                ) : (
                  <p className='mt-1.5 text-[12px] text-[var(--aurora-text3)]'>
                    {docPrompt || defaultPrompt || 'Ready for AI summarization when connected.'}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AtomCard>
  )
}
