'use client'

import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  hash,
  isRec,
  list,
  num,
  Pill,
  type Rec,
  SERIES_COLORS,
  text,
  useAtomValue,
} from '../shared'

type CloudWord = {
  text: string
  weight: number
}

function normalizeWords(raw: unknown): CloudWord[] {
  const map = new Map<string, CloudWord>()
  for (const entry of list(raw)) {
    const label = isRec(entry)
      ? text(entry.text ?? entry.word ?? entry.label).trim()
      : text(entry).trim()
    if (!label) continue
    const weight = isRec(entry) ? Math.max(1, num(entry.weight ?? entry.count ?? entry.size, 1)) : 1
    const key = label.toLowerCase()
    const prev = map.get(key)
    if (prev) {
      prev.weight += weight
    } else {
      map.set(key, { text: label.slice(0, 40), weight })
    }
  }
  return [...map.values()]
}

export default function WordCloud({ props, bindings, emit }: AtomProps<'word_cloud'>) {
  const raw = props as Rec
  const initialWords = useMemo(() => normalizeWords(props.words), [props.words])
  const [added, setAdded] = useState<CloudWord[]>([])
  const [draft, setDraftValue] = useAtomValue<string>(
    text(raw.value) || undefined,
    bindings?.value,
    ''
  )
  const [selectedValue, setSelectedValue] = useAtomValue<string>(
    text(raw.selected) || undefined,
    bindings?.selected,
    ''
  )
  const selected = selectedValue ? selectedValue.toLowerCase() : null
  const setDraft = (next: string) => {
    setDraftValue(next)
    emit('change')
  }

  const rawPalette = list(props.palette)
    .map((c) => color(c, ''))
    .filter(Boolean)
  const palette = rawPalette.length ? rawPalette : [...SERIES_COLORS]
  const accent = color(props.accent, 'var(--aurora-accent)')
  const placeholder = text(props.placeholder, 'Type a word…')

  const words = useMemo(() => {
    const map = new Map<string, CloudWord>()
    for (const w of initialWords) {
      map.set(w.text.toLowerCase(), { ...w })
    }
    for (const w of added) {
      const key = w.text.toLowerCase()
      const prev = map.get(key)
      if (prev) {
        prev.weight += w.weight
      } else {
        map.set(key, { ...w })
      }
    }
    const sorted = [...map.values()].sort(
      (a, b) => b.weight - a.weight || a.text.localeCompare(b.text)
    )
    // Deterministic center-heavy interleaving: heaviest words placed toward the middle.
    const placed: CloudWord[] = []
    sorted.forEach((w, idx) => {
      if (idx % 2 === 0) placed.push(w)
      else placed.unshift(w)
    })
    return placed
  }, [initialWords, added])

  const maxWeight = Math.max(1, ...words.map((w) => w.weight))
  const selectedWord = selected ? words.find((w) => w.text.toLowerCase() === selected) : undefined

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = draft.trim().slice(0, 40)
    if (!trimmed) return
    setAdded((prev) => [...prev, { text: trimmed, weight: 1 }])
    setSelectedValue(trimmed)
    emit('submit')
    setDraftValue('')
  }

  return (
    <AtomCard
      actions={
        selectedWord ? (
          <Pill tone='accent'>
            {selectedWord.text} · {selectedWord.weight}
          </Pill>
        ) : undefined
      }
      footer={
        <form onSubmit={handleSubmit} className='flex items-center gap-2'>
          <input
            type='text'
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            maxLength={40}
            aria-label={placeholder}
            className='min-w-0 flex-1 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          />
          <button
            type='submit'
            disabled={!draft.trim()}
            className='inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-3.5 py-2 font-semibold text-[13px] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-45'
            style={{ background: accent }}
          >
            <Plus aria-hidden className='size-3.5' />
            Add
          </button>
        </form>
      }
    >
      {words.length ? (
        <div className='flex flex-wrap items-center justify-center gap-x-3 gap-y-2 py-3 text-center'>
          {words.map((w) => {
            const h = hash(w.text.toLowerCase())
            const norm = w.weight / maxWeight
            const sizeRem = 0.85 + norm * 1.45
            const col = palette[h % palette.length]
            const isSelected = selected === w.text.toLowerCase()
            return (
              <button
                key={w.text.toLowerCase()}
                type='button'
                title={`${w.text} (${w.weight})`}
                onClick={() => {
                  setSelectedValue(isSelected ? '' : w.text)
                  emit('press')
                }}
                className='cursor-pointer rounded-lg px-2 py-0.5 leading-tight transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                style={{
                  fontSize: `${sizeRem.toFixed(2)}rem`,
                  fontWeight: norm > 0.55 ? 700 : 500,
                  color: col,
                  background: isSelected
                    ? `color-mix(in srgb, ${col} 18%, transparent)`
                    : undefined,
                  opacity: selected && !isSelected ? 0.55 : 0.92,
                }}
              >
                {w.text}
              </button>
            )
          })}
        </div>
      ) : (
        <EmptyNote>No words yet — add one below to start the cloud.</EmptyNote>
      )}
    </AtomCard>
  )
}
