'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  num,
  Pill,
  pick,
  rec,
  records,
  text,
  toneOf,
} from '../shared'

type SortState = { key: string; dir: 'asc' | 'desc' } | null

export default function DataGrid({ props, emit }: AtomProps<'data_grid'>) {
  const title = text(props.title)
  const rawColumns = records(props.columns)
  const rows = records(props.rows)
  const selectable = bool(props.selectable, false)
  const paginationObj = rec(props.pagination)
  const perPage = props.pagination
    ? Math.max(1, Math.round(num(paginationObj.per_page ?? props.pagination, 10)))
    : 0

  const columns = useMemo(() => {
    if (rawColumns.length) {
      return rawColumns.map((col, idx) => ({
        key: pick(col, 'key', 'field', 'id') || `col_${idx}`,
        header: pick(col, 'header', 'label', 'title', 'name', 'key') || `Column ${idx + 1}`,
        type: text(col.type, 'string').toLowerCase(),
        sortable: bool(col.sortable, false),
      }))
    }
    if (rows.length) {
      return Object.keys(rows[0]).map((key) => ({
        key,
        header: key,
        type: 'string',
        sortable: false,
      }))
    }
    return []
  }, [rawColumns, rows])

  const [sort, setSort] = useState<SortState>(null)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(() => new Set())

  const indexedRows = useMemo(() => rows.map((row, index) => ({ row, index })), [rows])

  const sortedRows = useMemo(() => {
    if (!sort) return indexedRows
    const col = columns.find((c) => c.key === sort.key)
    return [...indexedRows].sort((a, b) => {
      const av = a.row[sort.key]
      const bv = b.row[sort.key]
      let cmp = 0
      if (col?.type === 'number' || (typeof av === 'number' && typeof bv === 'number')) {
        cmp = num(av) - num(bv)
      } else {
        cmp = text(av).localeCompare(text(bv), undefined, { numeric: true, sensitivity: 'base' })
      }
      return sort.dir === 'asc' ? cmp : -cmp
    })
  }, [indexedRows, sort, columns])

  if (!columns.length && !rows.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No grid data provided.</EmptyNote>
      </AtomCard>
    )
  }

  const totalPages = perPage > 0 ? Math.max(1, Math.ceil(sortedRows.length / perPage)) : 1
  const safePage = Math.min(page, totalPages - 1)
  const pageRows =
    perPage > 0 ? sortedRows.slice(safePage * perPage, (safePage + 1) * perPage) : sortedRows

  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.index))

  const toggleSort = (key: string) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: 'asc' }
      if (prev.dir === 'asc') return { key, dir: 'desc' }
      return null
    })
    setPage(0)
    emit('change')
  }

  const toggleRow = (rowIndex: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(rowIndex)) next.delete(rowIndex)
      else next.add(rowIndex)
      return next
    })
    emit('change')
  }

  const toggleAllPage = () => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (allPageSelected) {
        for (const r of pageRows) next.delete(r.index)
      } else {
        for (const r of pageRows) next.add(r.index)
      }
      return next
    })
    emit('change')
  }

  const footer = (
    <div className='flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
      <span>
        {sortedRows.length} {sortedRows.length === 1 ? 'item' : 'items'}
        {selectable && selected.size > 0 ? ` · ${selected.size} selected` : ''}
        {totalPages > 1 ? ` · Page ${safePage + 1} of ${totalPages}` : ''}
      </span>
      {totalPages > 1 ? (
        <div className='flex items-center gap-1'>
          <button
            type='button'
            disabled={safePage === 0}
            onClick={() => {
              setPage((p) => Math.max(0, p - 1))
              emit('change')
            }}
            aria-label='Previous page'
            className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] disabled:cursor-not-allowed disabled:opacity-40'
          >
            <ChevronLeft className='size-3.5' />
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              type='button'
              aria-current={i === safePage ? 'page' : undefined}
              onClick={() => {
                setPage(i)
                emit('change')
              }}
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border font-semibold text-[12px] transition-colors ${
                i === safePage
                  ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
                  : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            type='button'
            disabled={safePage >= totalPages - 1}
            onClick={() => {
              setPage((p) => Math.min(totalPages - 1, p + 1))
              emit('change')
            }}
            aria-label='Next page'
            className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] disabled:cursor-not-allowed disabled:opacity-40'
          >
            <ChevronRight className='size-3.5' />
          </button>
        </div>
      ) : null}
    </div>
  )

  return (
    <AtomCard title={title || undefined} footer={footer}>
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
        <table className='w-full border-collapse text-left text-[13px]'>
          <thead>
            <tr className='border-[var(--aurora-line2)] border-b bg-[var(--aurora-glass2)]'>
              {selectable ? (
                <th className='w-10 px-3 py-2.5'>
                  <input
                    type='checkbox'
                    aria-label='Select all visible rows'
                    checked={allPageSelected}
                    onChange={toggleAllPage}
                    className='size-3.5 cursor-pointer accent-[var(--aurora-accent)]'
                  />
                </th>
              ) : null}
              {columns.map((col) => {
                const isSorted = sort?.key === col.key
                const alignRight = col.type === 'number'
                return (
                  <th
                    key={col.key}
                    aria-sort={
                      isSorted ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                    className={`whitespace-nowrap px-3 py-2.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em] ${alignRight ? 'text-right' : 'text-left'}`}
                  >
                    {col.sortable ? (
                      <button
                        type='button'
                        onClick={() => toggleSort(col.key)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${alignRight ? 'flex-row-reverse' : ''}`}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sort.dir === 'asc' ? (
                            <ArrowUp className='size-3 text-[var(--aurora-accent)]' />
                          ) : (
                            <ArrowDown className='size-3 text-[var(--aurora-accent)]' />
                          )
                        ) : (
                          <ArrowUpDown className='size-3 opacity-50' />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.map(({ row, index: rowIndex }, visibleIndex) => {
              const isSelected = selected.has(rowIndex)
              return (
                <tr
                  key={rowIndex}
                  className={`border-[var(--aurora-line)] border-b transition-colors last:border-b-0 ${
                    isSelected
                      ? 'bg-[var(--aurora-selected)]'
                      : visibleIndex % 2 === 1
                        ? 'bg-[var(--aurora-glass2)]/50'
                        : ''
                  }`}
                >
                  {selectable ? (
                    <td className='px-3 py-2.5'>
                      <input
                        type='checkbox'
                        aria-label={`Select row ${rowIndex + 1}`}
                        checked={isSelected}
                        onChange={() => toggleRow(rowIndex)}
                        className='size-3.5 cursor-pointer accent-[var(--aurora-accent)]'
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => {
                    const value = text(row[col.key])
                    if (col.type === 'number') {
                      return (
                        <td
                          key={col.key}
                          className='whitespace-nowrap px-3 py-2.5 text-right font-mono text-[var(--aurora-text)] tabular-nums'
                        >
                          {value}
                        </td>
                      )
                    }
                    if (col.type === 'status') {
                      return (
                        <td key={col.key} className='whitespace-nowrap px-3 py-2.5'>
                          <Pill tone={toneOf(value)} dot>
                            {value || '—'}
                          </Pill>
                        </td>
                      )
                    }
                    if (col.type === 'tag') {
                      return (
                        <td key={col.key} className='whitespace-nowrap px-3 py-2.5'>
                          <Pill tone='accent'>{value || '—'}</Pill>
                        </td>
                      )
                    }
                    return (
                      <td key={col.key} className='px-3 py-2.5 text-[var(--aurora-text)]'>
                        {value}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AtomCard>
  )
}
