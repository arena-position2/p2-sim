'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  Meter,
  num,
  Pill,
  pick,
  records,
  text,
  useAtomValue,
} from '../shared'

export default function LiveVote({ props, emit, bindings }: AtomProps<'live_vote'>) {
  const question = text(props.question, 'Cast your vote')
  const rawOptions = records(props.options)
  const accent = color(props.accent)

  const normalized = rawOptions.map((opt, idx) => {
    const label = pick(opt, 'label', 'text', 'title', 'name', 'value') || `Option ${idx + 1}`
    const value = pick(opt, 'value', 'id', 'label') || label
    const seed = Math.max(0, Math.round(num(opt.votes ?? opt.count, 0)))
    return { label, value, seed }
  })

  const [selected, setSelected] = useAtomValue<string>('', bindings?.value, '')
  const [extraCounts, setExtraCounts] = useState<Record<string, number>>({})

  if (!normalized.length) {
    return (
      <AtomCard title={question}>
        <EmptyNote>No voting options provided.</EmptyNote>
      </AtomCard>
    )
  }

  const voted = Boolean(selected)

  const counts = normalized.map((opt) => opt.seed + (extraCounts[opt.value] ?? 0))
  const total = counts.reduce((sum, c) => sum + c, 0)

  const handleVote = (value: string) => {
    if (selected === value) return
    setExtraCounts((prev) => {
      const next = { ...prev }
      if (selected && (next[selected] ?? 0) > 0) {
        next[selected] = (next[selected] ?? 0) - 1
      }
      next[value] = (next[value] ?? 0) + 1
      return next
    })
    setSelected(value)
    emit('select')
    emit('change')
  }

  return (
    <AtomCard
      eyebrow='Poll'
      title={question}
      actions={
        voted ? (
          <Pill tone='accent'>{`${total} ${total === 1 ? 'vote' : 'votes'}`}</Pill>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3'
    >
      <div
        role='radiogroup'
        aria-label={question}
        className='grid grid-cols-1 gap-2 sm:grid-cols-2'
      >
        {normalized.map((opt, idx) => {
          const isChosen = selected === opt.value
          return (
            <button
              key={`${opt.value}-${idx}`}
              type='button'
              role='radio'
              aria-checked={isChosen}
              onClick={() => handleVote(opt.value)}
              className={`flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left font-semibold text-[13px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                isChosen
                  ? 'text-white shadow-sm'
                  : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-line2)]'
              }`}
              style={isChosen ? { background: accent, borderColor: accent } : undefined}
            >
              <span className='truncate'>{opt.label}</span>
              {isChosen ? <Check aria-hidden className='size-4 shrink-0' /> : null}
            </button>
          )
        })}
      </div>

      {voted || total > 0 ? (
        <div className='mt-1 flex flex-col gap-2.5 border-[var(--aurora-line)] border-t pt-3'>
          {normalized.map((opt, idx) => {
            const count = counts[idx] ?? 0
            const pct = total > 0 ? Math.round((count / total) * 100) : 0
            return (
              <div key={`res-${opt.value}-${idx}`} className='min-w-0'>
                <div className='mb-1 flex items-baseline justify-between gap-2 text-[12px]'>
                  <span className='min-w-0 truncate font-medium text-[var(--aurora-text)]'>
                    {opt.label}
                  </span>
                  <span className='shrink-0 font-mono text-[var(--aurora-text2)]'>
                    {pct}% ({count})
                  </span>
                </div>
                <Meter
                  value={pct}
                  color={selected === opt.value ? accent : 'var(--aurora-c2)'}
                  label={opt.label}
                />
              </div>
            )
          })}
        </div>
      ) : null}
    </AtomCard>
  )
}
