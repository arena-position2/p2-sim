'use client'

import { ArrowDown, ArrowRight, Braces, Sparkles, Terminal } from 'lucide-react'
import { type AtomProps, color, list, text } from '../shared'

function formatSchema(raw: unknown): string {
  if (raw === undefined || raw === null || raw === '') return '{ "blocks": [] }'
  if (typeof raw === 'object') {
    try {
      return JSON.stringify(raw, null, 2)
    } catch {
      return '{}'
    }
  }
  const str = text(raw)
  try {
    return JSON.stringify(JSON.parse(str), null, 2)
  } catch {
    return str
  }
}

export default function PromptToSchema({ props }: AtomProps<'prompt_to_schema'>) {
  const prompt = text(props.prompt, "Describe what you'd like to create.")
  const schemaStr = formatSchema(props.schema)
  const output = text(props.output, 'Rendered output')
  const accent = color(props.accent, 'var(--aurora-accent)')

  const rawLabels = list(props.labels)
    .map((l) => text(l))
    .filter(Boolean)
  const labels: [string, string, string] = [
    rawLabels[0] ?? 'Natural language',
    rawLabels[1] ?? 'Generated schema',
    rawLabels[2] ?? 'Rendered page',
  ]

  return (
    <section className='aurora-g !rounded-2xl min-w-0 p-4 sm:p-5'>
      <div className='grid min-w-0 grid-cols-1 items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1fr)]'>
        <div
          className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)]'
          style={{ background: `color-mix(in srgb, ${accent} 8%, var(--aurora-inset))` }}
        >
          <div
            className='flex items-center gap-1.5 border-[var(--aurora-line)] border-b px-3 py-2 font-bold text-[11px] uppercase tracking-[0.08em]'
            style={{ color: accent }}
          >
            <Sparkles className='size-3.5 shrink-0' aria-hidden />
            <span className='truncate'>{labels[0]}</span>
          </div>
          <div className='flex-1 p-3.5 text-[13px] text-[var(--aurora-text)] italic leading-relaxed'>
            “{prompt}”
          </div>
        </div>

        <div className='flex items-center justify-center text-[var(--aurora-text3)]' aria-hidden>
          <ArrowRight className='hidden size-4 md:block' />
          <ArrowDown className='size-4 md:hidden' />
        </div>

        <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
          <div className='flex items-center gap-1.5 border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3 py-2 font-bold text-[11px] text-[var(--aurora-text2)] uppercase tracking-[0.08em]'>
            <Braces className='size-3.5 shrink-0' aria-hidden />
            <span className='truncate'>{labels[1]}</span>
          </div>
          <pre className='m-0 flex-1 overflow-x-auto p-3.5 font-mono text-[12px] text-[var(--aurora-text)] leading-relaxed'>
            {schemaStr}
          </pre>
        </div>

        <div className='flex items-center justify-center text-[var(--aurora-text3)]' aria-hidden>
          <ArrowRight className='hidden size-4 md:block' />
          <ArrowDown className='size-4 md:hidden' />
        </div>

        <div className='flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)]'>
          <div className='flex items-center gap-1.5 border-[var(--aurora-done)]/20 border-b px-3 py-2 font-bold text-[11px] text-[var(--aurora-done)] uppercase tracking-[0.08em]'>
            <Terminal className='size-3.5 shrink-0' aria-hidden />
            <span className='truncate'>{labels[2]}</span>
          </div>
          <div className='flex-1 p-3.5 font-medium text-[13px] text-[var(--aurora-text)] leading-relaxed'>
            {output}
          </div>
        </div>
      </div>
    </section>
  )
}
