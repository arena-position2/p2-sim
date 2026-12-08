'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
import { AtomCard, type AtomProps, bool, color, pick, type Rec, records, text } from '../shared'

type Segment = { kind: 'text'; value: string } | { kind: 'slot'; raw: string; name: string }

const SLOT_RE = /\{\{([^{}]+)\}\}|\{([^{}]+)\}/g

function parseTemplate(template: string): { segments: Segment[]; slotNames: string[] } {
  const segments: Segment[] = []
  const seen = new Set<string>()
  const slotNames: string[] = []
  let lastIndex = 0

  for (const match of template.matchAll(SLOT_RE)) {
    const idx = match.index ?? 0
    if (idx > lastIndex) {
      segments.push({ kind: 'text', value: template.slice(lastIndex, idx) })
    }
    const raw = match[0]
    const name = (match[1] ?? match[2] ?? '').trim()
    segments.push({ kind: 'slot', raw, name })
    if (name && !seen.has(name)) {
      seen.add(name)
      slotNames.push(name)
    }
    lastIndex = idx + raw.length
  }

  if (lastIndex < template.length) {
    segments.push({ kind: 'text', value: template.slice(lastIndex) })
  }

  return { segments, slotNames }
}

export default function PromptTemplate({ props, emit }: AtomProps<'prompt_template'>) {
  const template = text(props.template)
  const label = text(props.label)
  const rawProps = props as Rec
  const title = text(rawProps.title, label || 'Prompt Template')
  const useCase = text(rawProps.use_case)
  const copyable = bool(props.copyable, true)
  const accent = color(props.accent, 'var(--aurora-accent)')
  const variables = records(rawProps.variables)

  const { segments, slotNames } = useMemo(() => parseTemplate(template), [template])

  const varMeta = useMemo(() => {
    const map = new Map<string, { description: string; example: string }>()
    for (const v of variables) {
      const name = pick(v, 'name', 'key', 'label')
      if (name) {
        map.set(name, {
          description: text(v.description),
          example: text(v.example),
        })
      }
    }
    return map
  }, [variables])

  const [values, setValues] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const hasFilled = slotNames.some((name) => Boolean(values[name]?.trim()))

  const resolvedText = useMemo(() => {
    return segments
      .map((seg) => {
        if (seg.kind === 'text') return seg.value
        const val = values[seg.name]
        return val && val.length > 0 ? val : seg.raw
      })
      .join('')
  }, [segments, values])

  const handleCopy = () => {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      navigator.clipboard.writeText(resolvedText).catch(() => {})
    }
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 1800)
    emit('press')
  }

  return (
    <AtomCard
      eyebrow={label && label !== title ? label : undefined}
      title={title}
      subtitle={useCase || undefined}
      actions={
        copyable ? (
          <div className='flex items-center gap-1.5'>
            {hasFilled ? (
              <button
                type='button'
                onClick={() => setValues({})}
                className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                aria-label='Reset variables'
              >
                <RotateCcw className='size-3.5' aria-hidden />
                <span>Reset</span>
              </button>
            ) : null}
            <button
              type='button'
              onClick={handleCopy}
              className='inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[12px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {copied ? (
                <Check className='size-3.5 text-[var(--aurora-done)]' aria-hidden />
              ) : (
                <Copy className='size-3.5' aria-hidden />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3.5'
    >
      <pre className='m-0 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3.5 font-mono text-[13px] text-[var(--aurora-text)] leading-relaxed'>
        {segments.length ? (
          segments.map((seg, index) => {
            if (seg.kind === 'text') return <span key={index}>{seg.value}</span>
            const filled = values[seg.name]
            return (
              <mark
                key={index}
                className='rounded px-1 py-0.5 font-semibold'
                style={{
                  background: `color-mix(in srgb, ${accent} ${filled ? '22%' : '14%'}, transparent)`,
                  color: accent,
                }}
              >
                {filled && filled.length > 0 ? filled : seg.raw}
              </mark>
            )
          })
        ) : (
          <span className='text-[var(--aurora-text3)]'>Empty prompt template</span>
        )}
      </pre>

      {slotNames.length > 0 ? (
        <div className='flex flex-col gap-2'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            Fill variables
          </div>
          <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
            {slotNames.map((name) => {
              const meta = varMeta.get(name)
              return (
                <label key={name} className='flex min-w-0 flex-col gap-1'>
                  <span
                    className='truncate font-mono font-semibold text-[12px]'
                    style={{ color: accent }}
                  >
                    {name}
                  </span>
                  <input
                    type='text'
                    value={values[name] ?? ''}
                    placeholder={meta?.example || `Enter ${name}…`}
                    aria-label={name}
                    onChange={(e) => {
                      const next = e.target.value
                      setValues((prev) => ({ ...prev, [name]: next }))
                      emit('change')
                    }}
                    className='w-full min-w-0 rounded-lg border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-2.5 py-1.5 text-[13px] text-[var(--aurora-text)] outline-none transition-colors placeholder:text-[var(--aurora-text3)] focus:border-[var(--aurora-accent)] focus:ring-2 focus:ring-[var(--aurora-accent)]/20'
                  />
                  {meta?.description ? (
                    <span className='text-[11px] text-[var(--aurora-text3)]'>
                      {meta.description}
                    </span>
                  ) : null}
                </label>
              )
            })}
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
