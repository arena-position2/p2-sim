'use client'

import { cn } from '@sim/emcn'
import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  pick,
  Rich,
  records,
  safeUrl,
  text,
} from '../shared'
import { AtomBlocks, blockType } from '../shared/blocks'
import ConceptRung from './concept_rung'

const FONT_CLASS: Record<string, string> = {
  sans: 'font-sans',
  serif: 'font-serif',
  mono: 'font-mono',
}

const NOOP = () => {}

export default function ConceptLadder({ props }: AtomProps<'concept_ladder'>) {
  const eyebrow = text(props.eyebrow)
  const title = text(props.title)
  const dek = text(props.dek)
  const hook = text(props.hook)
  const model = text(props.model)
  const modelNote = text(props.model_note)
  const closing = text(props.closing_note)
  const rungs = records(props.rungs)
  const source = isRec(props.source) ? props.source : null
  const palette = isRec(props.palette) ? props.palette : null
  const fonts = isRec(props.fonts) ? props.fonts : null

  const accent = palette?.accent ? color(palette.accent) : 'var(--aurora-accent)'
  const bodyFont = FONT_CLASS[text(fonts?.body).toLowerCase()] ?? 'font-sans'
  const headFont = FONT_CLASS[text(fonts?.heading).toLowerCase()] ?? 'font-sans'
  const labelFont = FONT_CLASS[text(fonts?.label).toLowerCase()] ?? 'font-mono'

  const sourceTitle = source ? pick(source, 'title', 'name') : ''
  const sourceUrl = source ? safeUrl(source.url) : undefined
  const sourceLabel = source ? text(source.label, 'Analysis of') : ''
  const sourceMeta = source
    ? [
        text(source.author),
        text(source.publication),
        text(source.published),
        source.read_minutes ? `${text(source.read_minutes)} min read` : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : ''
  const steeredBy = source
    ? list(source.steered_by)
        .map((s) => text(s))
        .filter(Boolean)
    : []

  const hasContent = Boolean(title || hook || model || rungs.length || sourceTitle)
  if (!hasContent) {
    return (
      <AtomCard>
        <EmptyNote>No concept rungs provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard className={cn('p-5 sm:p-7', bodyFont)} bodyClassName='flex flex-col gap-5'>
      {sourceTitle ? (
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5 text-[12px]'>
          <div className='flex flex-wrap items-baseline gap-x-2 gap-y-1'>
            <span
              className={cn(
                'font-semibold text-[var(--aurora-text3)] uppercase tracking-[0.07em]',
                labelFont
              )}
            >
              {sourceLabel}
            </span>
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target={/^https:/i.test(sourceUrl) ? '_blank' : undefined}
                rel={/^https:/i.test(sourceUrl) ? 'noopener noreferrer' : undefined}
                className='inline-flex items-center gap-1 font-semibold text-[var(--aurora-accent)] hover:underline'
              >
                <span>{sourceTitle}</span>
                <ExternalLink className='size-3 shrink-0' aria-hidden />
              </a>
            ) : (
              <span className='font-semibold text-[var(--aurora-text)]'>{sourceTitle}</span>
            )}
            {sourceMeta ? <span className='text-[var(--aurora-text3)]'>{sourceMeta}</span> : null}
          </div>
          {steeredBy.length ? (
            <div className='mt-2 border-[var(--aurora-line)] border-t pt-2 text-[12px] text-[var(--aurora-text2)]'>
              <span
                className={cn(
                  'mr-2 font-bold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]',
                  labelFont
                )}
              >
                Reading steered by
              </span>
              {steeredBy.join(' · ')}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className='flex flex-col gap-2'>
        {eyebrow ? (
          <div
            className={cn(
              'flex items-center gap-2 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.09em]',
              labelFont
            )}
          >
            <span
              aria-hidden
              className='inline-block h-[2px] w-4 rounded-full'
              style={{ background: accent }}
            />
            <span>{eyebrow}</span>
          </div>
        ) : null}
        {title ? (
          <h2
            className={cn(
              'font-extrabold text-[22px] text-[var(--aurora-text)] leading-tight tracking-[-0.02em] sm:text-[26px]',
              headFont
            )}
          >
            {title}
          </h2>
        ) : null}
        {dek ? (
          <p className='max-w-[52ch] text-[15px] text-[var(--aurora-text2)] italic'>{dek}</p>
        ) : null}
      </div>

      {hook ? (
        <div className='border-l-[3px] pl-4' style={{ borderColor: accent }}>
          <Rich
            value={hook}
            className='max-w-[58ch] text-[16px] text-[var(--aurora-text)] leading-relaxed'
          />
        </div>
      ) : null}

      {model ? (
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] p-4'>
          <div
            className={cn('mb-1.5 font-bold text-[11px] uppercase tracking-[0.09em]', labelFont)}
            style={{ color: accent }}
          >
            The model
          </div>
          <Rich
            value={model}
            className='max-w-[56ch] text-[16px] text-[var(--aurora-text)] italic leading-relaxed'
          />
          {modelNote ? (
            <Rich
              value={modelNote}
              className='mt-2 max-w-[58ch] text-[13px] text-[var(--aurora-text2)]'
            />
          ) : null}
        </div>
      ) : null}

      {rungs.length ? (
        <div className='flex flex-col'>
          {rungs.map((rung, idx) => {
            const kind = text(rung.kind, 'depth').toLowerCase()
            const isExample = kind === 'example'
            const badge = text(rung.badge, isExample ? 'EX' : String(idx + 1))
            const isLast = idx === rungs.length - 1
            const customType = blockType(rung)
            const useCustom = Boolean(customType && customType !== 'concept_rung')

            return (
              <div key={idx} className='grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3.5'>
                <div className='flex flex-col items-center'>
                  <div
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-full font-bold text-[12px]',
                      labelFont,
                      isExample
                        ? 'bg-[#0f172a] text-emerald-400'
                        : 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                    )}
                  >
                    {badge}
                  </div>
                  {!isLast ? (
                    <div className='my-1.5 min-h-[20px] w-[1.5px] flex-1 bg-[var(--aurora-line2)]' />
                  ) : null}
                </div>
                <div className='min-w-0'>
                  {useCustom ? (
                    <div className='pb-5'>
                      <AtomBlocks blocks={[rung]} />
                    </div>
                  ) : (
                    <ConceptRung
                      props={{
                        badge,
                        kind: isExample ? 'example' : 'depth',
                        label: text(rung.label) || undefined,
                        title: text(rung.title) || undefined,
                        body: text(rung.body) || undefined,
                        code: text(rung.code) || undefined,
                        code_caption: text(rung.code_caption) || undefined,
                        takeaway: text(rung.takeaway) || undefined,
                      }}
                      emit={NOOP}
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      {closing ? (
        <Rich
          value={closing}
          className='max-w-[60ch] text-[14px] text-[var(--aurora-text2)] italic'
        />
      ) : null}
    </AtomCard>
  )
}
