'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  num,
  Pill,
  pick,
  Rich,
  records,
  text,
} from '../shared'

export default function AnnotatedCode({ props, emit }: AtomProps<'annotated_code'>) {
  const code = text(props.code)
  const language = text(props.language)
  const caption = text(props.caption)
  const rawAnnotations = records(props.annotations)
  const annotations = rawAnnotations
    .map((item, idx) => ({
      index: idx + 1,
      line: Math.max(1, Math.round(num(item.line, idx + 1))),
      text: pick(item, 'text', 'explanation', 'description', 'body', 'label'),
    }))
    .filter((item) => Boolean(item.text))

  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  if (!code) {
    return (
      <AtomCard>
        <EmptyNote>No code snippet provided.</EmptyNote>
      </AtomCard>
    )
  }

  const lines = code.split('\n')
  const lineMap = new Map<number, number[]>()
  for (const ann of annotations) {
    const existing = lineMap.get(ann.line) ?? []
    existing.push(ann.index)
    lineMap.set(ann.line, existing)
  }

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
    emit('press')
  }

  const toggleActive = (idx: number) => {
    setActiveIdx((prev) => (prev === idx ? null : idx))
    emit('select')
  }

  return (
    <AtomCard
      bodyClassName='flex flex-col gap-3'
      actions={
        <div className='flex items-center gap-2'>
          {language ? <Pill tone='neutral'>{language}</Pill> : null}
          <button
            type='button'
            onClick={handleCopy}
            className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-1 font-medium text-[11px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            aria-label='Copy code'
          >
            {copied ? (
              <Check className='size-3.5 text-[var(--aurora-done)]' />
            ) : (
              <Copy className='size-3.5' />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      }
      title={caption || (language ? `${language.toUpperCase()} Walkthrough` : 'Annotated Code')}
    >
      <div className='max-w-full overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
        <pre className='m-0 py-3 font-mono text-[12.5px] text-[var(--aurora-text)] leading-6'>
          <code>
            {lines.map((line, i) => {
              const lineNum = i + 1
              const markers = lineMap.get(lineNum) ?? []
              const isHighlighted = activeIdx !== null && markers.includes(activeIdx)
              return (
                <div
                  key={lineNum}
                  className={`flex w-max min-w-full items-baseline px-3.5 transition-colors ${
                    isHighlighted
                      ? 'bg-[var(--aurora-warn-bg)]'
                      : markers.length > 0
                        ? 'bg-[var(--aurora-glass2)]/50'
                        : ''
                  }`}
                >
                  <span
                    aria-hidden
                    className='mr-3.5 w-6 shrink-0 select-none text-right text-[11px] text-[var(--aurora-text3)]'
                  >
                    {lineNum}
                  </span>
                  <span className='whitespace-pre'>{line || ' '}</span>
                  {markers.length > 0 ? (
                    <span className='ml-2 inline-flex shrink-0 items-center gap-1'>
                      {markers.map((marker) => (
                        <button
                          key={marker}
                          type='button'
                          onClick={() => toggleActive(marker)}
                          aria-pressed={activeIdx === marker}
                          aria-label={`Highlight annotation ${marker} on line ${lineNum}`}
                          className={`inline-flex size-[18px] cursor-pointer items-center justify-center rounded-full font-bold text-[10px] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                            activeIdx === marker
                              ? 'scale-110 bg-[var(--aurora-warn-text)] text-white'
                              : 'bg-[var(--aurora-warn-bg)] text-[var(--aurora-warn-text)] ring-1 ring-[var(--aurora-warn-text)]/40 hover:scale-105'
                          }`}
                        >
                          {marker}
                        </button>
                      ))}
                    </span>
                  ) : null}
                </div>
              )
            })}
          </code>
        </pre>
      </div>

      {annotations.length > 0 ? (
        <ol className='flex flex-col gap-2 rounded-xl border border-[var(--aurora-warn-text)]/25 bg-[var(--aurora-warn-bg)]/50 p-3.5'>
          {annotations.map((ann) => {
            const isSelected = activeIdx === ann.index
            return (
              <li key={ann.index}>
                <button
                  type='button'
                  onClick={() => toggleActive(ann.index)}
                  aria-pressed={isSelected}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                    isSelected ? 'bg-[var(--aurora-glass2)]' : 'hover:bg-[var(--aurora-glass2)]/60'
                  }`}
                >
                  <span className='mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-warn-text)] font-bold text-[11px] text-white'>
                    {ann.index}
                  </span>
                  <div className='min-w-0 flex-1'>
                    <span className='mr-1.5 font-mono text-[11px] text-[var(--aurora-text3)]'>
                      L{ann.line}
                    </span>
                    <Rich
                      value={ann.text}
                      className='inline text-[13px] text-[var(--aurora-text)] leading-5'
                    />
                  </div>
                </button>
              </li>
            )
          })}
        </ol>
      ) : null}
    </AtomCard>
  )
}
