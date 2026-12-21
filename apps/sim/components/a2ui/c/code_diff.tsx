'use client'

import { useMemo, useState } from 'react'
import { type AtomProps, bool, clamp, EmptyNote, num, pick, rec, text } from '../shared'

interface DiffRow {
  kind: 'same' | 'del' | 'add'
  oldLn: number | null
  newLn: number | null
  text: string
}

function computeLineDiff(oldLines: string[], newLines: string[]): DiffRow[] {
  const m = oldLines.length
  const n = newLines.length

  // Guard huge inputs against quadratic memory
  if (m * n > 250000) {
    const out: DiffRow[] = []
    oldLines.forEach((line, idx) =>
      out.push({ kind: 'del', oldLn: idx + 1, newLn: null, text: line })
    )
    newLines.forEach((line, idx) =>
      out.push({ kind: 'add', oldLn: null, newLn: idx + 1, text: line })
    )
    return out
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array.from({ length: n + 1 }, () => 0))
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] =
        oldLines[i] === newLines[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const rows: DiffRow[] = []
  let i = 0
  let j = 0
  while (i < m || j < n) {
    if (i < m && j < n && oldLines[i] === newLines[j]) {
      rows.push({ kind: 'same', oldLn: i + 1, newLn: j + 1, text: oldLines[i] })
      i += 1
      j += 1
    } else if (j < n && (i === m || dp[i][j + 1] >= dp[i + 1][j])) {
      rows.push({ kind: 'add', oldLn: null, newLn: j + 1, text: newLines[j] })
      j += 1
    } else {
      rows.push({ kind: 'del', oldLn: i + 1, newLn: null, text: oldLines[i] })
      i += 1
    }
  }
  return rows
}

export default function CodeDiff({ props }: AtomProps<'code_diff'>) {
  const raw = rec(props)
  const oldCode = pick(raw, 'old_code', 'old_text')
  const newCode = pick(raw, 'new_code', 'new_text')
  const label = text(props.label)
  const language = text(props.language)
  const showLineNumbers = bool(props.show_line_numbers, true)
  const contextLines = clamp(Math.round(num(props.context_lines, 3)), 0, 50)
  const [expandAll, setExpandAll] = useState(false)

  const { rows, addedCount, removedCount } = useMemo(() => {
    if (!oldCode && !newCode) return { rows: [] as DiffRow[], addedCount: 0, removedCount: 0 }
    const oldLines = oldCode ? oldCode.split('\n') : []
    const newLines = newCode ? newCode.split('\n') : []
    const diff = computeLineDiff(oldLines, newLines)
    let added = 0
    let removed = 0
    for (const r of diff) {
      if (r.kind === 'add') added += 1
      if (r.kind === 'del') removed += 1
    }
    return { rows: diff, addedCount: added, removedCount: removed }
  }, [oldCode, newCode])

  const visibleEntries = useMemo(() => {
    if (expandAll || rows.length === 0) {
      return rows.map((row) => ({ type: 'row' as const, row }))
    }
    const keep = new Array<boolean>(rows.length).fill(false)
    let hasChanges = false
    for (let idx = 0; idx < rows.length; idx += 1) {
      if (rows[idx].kind !== 'same') {
        hasChanges = true
        const start = Math.max(0, idx - contextLines)
        const end = Math.min(rows.length - 1, idx + contextLines)
        for (let k = start; k <= end; k += 1) keep[k] = true
      }
    }
    if (!hasChanges) {
      return rows.map((row) => ({ type: 'row' as const, row }))
    }

    const entries: Array<{ type: 'row'; row: DiffRow } | { type: 'skip'; count: number }> = []
    let skipped = 0
    for (let idx = 0; idx < rows.length; idx += 1) {
      if (keep[idx]) {
        if (skipped > 0) {
          entries.push({ type: 'skip', count: skipped })
          skipped = 0
        }
        entries.push({ type: 'row', row: rows[idx] })
      } else {
        skipped += 1
      }
    }
    if (skipped > 0) entries.push({ type: 'skip', count: skipped })
    return entries
  }, [rows, contextLines, expandAll])

  if (!rows.length) {
    return <EmptyNote>No diff content provided</EmptyNote>
  }

  return (
    <div className='min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#0a0f1d] font-mono text-[12.5px] shadow-sm'>
      <div className='flex flex-wrap items-center justify-between gap-2 border-white/10 border-b bg-[#111827] px-3.5 py-2'>
        <div className='flex min-w-0 items-center gap-2'>
          {label ? (
            <span className='truncate font-sans font-semibold text-[#e2e8f0] text-[13px]'>
              {label}
            </span>
          ) : null}
          {language ? (
            <span className='rounded-md bg-white/10 px-2 py-0.5 font-medium text-[#94a3b8] text-[10.5px] uppercase'>
              {language}
            </span>
          ) : null}
        </div>
        <div className='flex items-center gap-2 font-semibold text-[11px]'>
          <span className='text-emerald-400'>+{addedCount}</span>
          <span className='text-rose-400'>-{removedCount}</span>
        </div>
      </div>

      <div className='overflow-x-auto py-1.5'>
        {visibleEntries.map((entry, idx) => {
          if (entry.type === 'skip') {
            return (
              <button
                key={`skip-${idx}`}
                type='button'
                onClick={() => setExpandAll(true)}
                className='block w-full cursor-pointer border-white/5 border-y bg-white/[0.03] px-3.5 py-1 text-left text-[#64748b] text-[11px] transition-colors hover:bg-white/[0.06] hover:text-[#94a3b8]'
              >
                ⋯ {entry.count} unchanged line{entry.count === 1 ? '' : 's'} (click to expand)
              </button>
            )
          }

          const { row } = entry
          const rowClass =
            row.kind === 'add'
              ? 'border-l-[3px] border-emerald-400 bg-emerald-500/12 text-emerald-200'
              : row.kind === 'del'
                ? 'border-l-[3px] border-rose-500 bg-rose-500/14 text-rose-200'
                : 'border-l-[3px] border-transparent text-[#94a3b8]'
          const prefix = row.kind === 'add' ? '+' : row.kind === 'del' ? '-' : ' '
          const lineNum = row.kind === 'del' ? row.oldLn : row.newLn

          return (
            <div key={idx} className={`flex px-3 py-0.5 leading-5 ${rowClass}`}>
              {showLineNumbers ? (
                <span className='w-8 shrink-0 select-none pr-2 text-right text-[11px] opacity-55'>
                  {lineNum ?? ''}
                </span>
              ) : null}
              <span className='w-4 shrink-0 select-none font-bold opacity-80'>{prefix}</span>
              <span className='flex-1 whitespace-pre'>{row.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
