'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { AtomCard, type AtomProps, color, EmptyNote, pick, Rich, records, text } from '../shared'

interface ParsedNote {
  id: string
  term: string
  explanation: string
  accent: string
}

interface TextSegment {
  kind: 'plain' | 'note'
  value: string
  noteIndex?: number
}

function buildSegments(passage: string, notes: ParsedNote[]): TextSegment[] {
  const claimed: Array<[number, number]> = []
  const matches: Array<{ start: number; end: number; noteIndex: number }> = []

  notes.forEach((note, noteIndex) => {
    if (!note.term) return
    let searchIdx = 0
    const termLen = note.term.length
    while (searchIdx <= passage.length - termLen) {
      const found = passage.indexOf(note.term, searchIdx)
      if (found === -1) break
      const end = found + termLen
      const overlaps = claimed.some(([cs, ce]) => Math.max(found, cs) < Math.min(end, ce))
      if (!overlaps) {
        claimed.push([found, end])
        matches.push({ start: found, end, noteIndex })
        break
      }
      searchIdx = found + 1
    }
  })

  matches.sort((a, b) => a.start - b.start)

  const segments: TextSegment[] = []
  let cursor = 0
  for (const m of matches) {
    if (m.start > cursor) {
      segments.push({ kind: 'plain', value: passage.slice(cursor, m.start) })
    }
    segments.push({ kind: 'note', value: passage.slice(m.start, m.end), noteIndex: m.noteIndex })
    cursor = m.end
  }
  if (cursor < passage.length) {
    segments.push({ kind: 'plain', value: passage.slice(cursor) })
  }
  return segments
}

export default function AnnotationHighlight({ props, emit }: AtomProps<'annotation_highlight'>) {
  const passage = text(props.text)
  const notes: ParsedNote[] = records(props.notes)
    .slice(0, 40)
    .map((item, idx) => {
      const term = pick(item, 'term', 'phrase', 'word', 'label')
      return {
        id: text(item.id) || term || `note-${idx}`,
        term,
        explanation: pick(item, 'explanation', 'text', 'description', 'definition', 'note'),
        accent: color(item.color, 'var(--aurora-warn-text)'),
      }
    })
    .filter((n) => Boolean(n.term))

  const [selected, setSelected] = useState<number | null>(null)

  if (!passage) {
    return (
      <AtomCard>
        <EmptyNote>No annotated passage provided.</EmptyNote>
      </AtomCard>
    )
  }

  const segments = buildSegments(passage, notes)
  const activeNote = selected !== null ? notes[selected] : undefined

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='text-[14px] text-[var(--aurora-text)] leading-8'>
        {segments.map((seg, idx) => {
          if (seg.kind === 'plain' || seg.noteIndex === undefined) {
            return <span key={idx}>{seg.value}</span>
          }
          const note = notes[seg.noteIndex]
          const isOpen = selected === seg.noteIndex
          return (
            <button
              key={idx}
              type='button'
              onClick={() => {
                setSelected((prev) => (prev === seg.noteIndex ? null : (seg.noteIndex ?? null)))
                emit('select')
              }}
              aria-expanded={isOpen}
              title={note.explanation || undefined}
              className='mx-0.5 inline cursor-pointer rounded px-1 py-0.5 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={{
                color: note.accent,
                backgroundColor: `color-mix(in srgb, ${note.accent} ${isOpen ? 28 : 14}%, transparent)`,
                borderBottom: `2px solid ${note.accent}`,
              }}
            >
              {seg.value}
            </button>
          )
        })}
      </div>

      {activeNote ? (
        <div
          role='region'
          aria-label={`Explanation for ${activeNote.term}`}
          className='rounded-xl border bg-[var(--aurora-glass2)] p-3.5'
          style={{
            borderColor: `color-mix(in srgb, ${activeNote.accent} 40%, var(--aurora-line))`,
          }}
        >
          <div className='mb-1 flex items-center justify-between gap-2'>
            <span
              className='font-bold text-[12px] uppercase tracking-[0.04em]'
              style={{ color: activeNote.accent }}
            >
              {activeNote.term}
            </span>
            <button
              type='button'
              onClick={() => setSelected(null)}
              aria-label='Close explanation'
              className='cursor-pointer rounded-md p-0.5 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              <X className='size-3.5' />
            </button>
          </div>
          <Rich
            value={activeNote.explanation || 'No additional details.'}
            className='text-[13px] text-[var(--aurora-text2)]'
          />
        </div>
      ) : notes.length > 0 ? (
        <div className='text-[11px] text-[var(--aurora-text3)]'>
          Click a highlighted term to view its explanation.
        </div>
      ) : null}
    </AtomCard>
  )
}
