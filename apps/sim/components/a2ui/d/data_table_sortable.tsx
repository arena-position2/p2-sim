'use client'

import { useMemo, useState } from 'react'
import { useStateValue } from '@json-render/react'
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from 'lucide-react'
import { readPath } from '@/lib/app-builder/computed'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  list,
  num,
  pick,
  type Rec,
  text,
  useAtomValue,
} from '../shared'
import { AtomIcon } from '../shared/icon'

type ColumnDef = {
  key: string
  label: string
  type: string
  index: number
}

type SortState = { key: string; dir: 'asc' | 'desc' } | null
type RowAction = { id: string; label: string; icon: string; tone: string }
type TableRow = { id: string; source: unknown; cells: unknown[] }

/** Row actions emit their id when it is one of these, else the generic `action`; the id is written to `action`. */
const ROW_ACTION_EVENTS = [
  'edit',
  'delete',
  'view',
  'open',
  'duplicate',
  'archive',
  'action',
] as const
type RowActionEvent = (typeof ROW_ACTION_EVENTS)[number]

const rowActionEvent = (id: string): RowActionEvent =>
  (ROW_ACTION_EVENTS as readonly string[]).includes(id) ? (id as RowActionEvent) : 'action'

const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')

/** The row key a header names: exact, then ignoring case, spaces, and punctuation ("Due Date" → dueDate). */
function keyForHeader(label: string, rowKeys: string[]): string {
  if (rowKeys.includes(label)) return label
  const target = squash(label)
  return rowKeys.find((key) => squash(key) === target) ?? label
}

function readSort(value: unknown): SortState {
  if (typeof value === 'string' && value.trim()) return { key: value.trim(), dir: 'asc' }
  if (!isRec(value)) return null
  const key = text(value.key)
  if (!key) return null
  return { key, dir: text(value.dir) === 'desc' ? 'desc' : 'asc' }
}

function readActions(value: unknown): RowAction[] {
  return list(value).flatMap((item) => {
    if (typeof item === 'string') return item ? [{ id: item, label: item, icon: '', tone: '' }] : []
    if (!isRec(item)) return []
    const id = pick(item, 'id', 'action', 'event', 'label')
    if (!id) return []
    return [
      {
        id,
        label: pick(item, 'label', 'title') || id,
        icon: text(item.icon),
        tone: text(item.tone ?? item.variant),
      },
    ]
  })
}

export default function DataTableSortable({
  props,
  bindings,
  emit,
  on,
}: AtomProps<'data_table_sortable'>) {
  const runStatus = useStateValue('/run/status')
  const raw = props as Rec
  const title = text(raw.title)
  const striped = bool(raw.striped, true)
  const compact = bool(raw.compact, false)
  const selectable = bool(raw.selectable, false)
  const emptyText = text(raw.empty_text, 'No items yet.')
  const rawRows = list(props.rows)
  const rawCols = list(raw.columns ?? props.headers)
  const actions = readActions(raw.row_actions)

  const [sortValue, setSort] = useAtomValue<unknown>(raw.sort, bindings?.sort, null)
  const [selection, setSelection] = useAtomValue<unknown>(raw.selection, bindings?.selection, null)
  const [selectedValue, setSelected] = useAtomValue<unknown>(raw.selected, bindings?.selected, [])
  const [, setAction] = useAtomValue<string>(text(raw.action) || undefined, bindings?.action, '')
  const [hidden, setHidden] = useState<Set<string>>(() => new Set())
  const sort = readSort(sortValue)
  const selectedIds = new Set(list(selectedValue).map((id) => text(id)))

  const columns = useMemo<ColumnDef[]>(() => {
    const first = rawRows.find(isRec)
    const rowKeys = first ? Object.keys(first) : []
    if (rawCols.length) {
      return rawCols.map((c, index) => {
        if (isRec(c)) {
          const label = pick(c, 'label', 'header', 'title', 'name', 'key') || `Column ${index + 1}`
          const key = pick(c, 'key', 'field', 'id') || keyForHeader(label, rowKeys)
          return { key, label, type: text(c.type, 'string').toLowerCase(), index }
        }
        const label = text(c, `Column ${index + 1}`)
        return { key: keyForHeader(label, rowKeys), label, type: 'string', index }
      })
    }
    if (first)
      return rowKeys
        .filter((key) => key !== 'id')
        .map((key, index) => ({ key, label: key, type: 'string', index }))
    if (Array.isArray(rawRows[0])) {
      return rawRows[0].map((_, index) => ({
        key: String(index),
        label: `Column ${index + 1}`,
        type: 'string',
        index,
      }))
    }
    return []
  }, [rawCols, rawRows])

  const rows = useMemo<TableRow[]>(() => {
    return rawRows
      .map((row, rowIndex) => {
        const id = isRec(row) ? pick(row, 'id', 'key') || String(rowIndex) : String(rowIndex)
        const cells = columns.map((col) => {
          if (isRec(row)) return readPath(row, col.key)
          if (Array.isArray(row)) return row[col.index]
          return col.index === 0 ? row : ''
        })
        return { id, source: row, cells }
      })
      .filter((row) => !hidden.has(row.id))
  }, [rawRows, columns, hidden])

  const sortedRows = useMemo(() => {
    const colIndex = sort ? columns.findIndex((col) => col.key === sort.key) : -1
    if (!sort || colIndex < 0) return rows
    const col = columns[colIndex]
    return [...rows].sort((a, b) => {
      const av = a.cells[colIndex]
      const bv = b.cells[colIndex]
      const aText = text(av)
      const bText = text(bv)
      const aNum = Number(aText.replace(/[,$%]/g, ''))
      const bNum = Number(bText.replace(/[,$%]/g, ''))
      const bothNumeric =
        col?.type === 'number' ||
        (aText.trim() !== '' &&
          bText.trim() !== '' &&
          Number.isFinite(aNum) &&
          Number.isFinite(bNum))
      const cmp = bothNumeric
        ? num(av) - num(bv)
        : aText.localeCompare(bText, undefined, { numeric: true, sensitivity: 'base' })
      return sort.dir === 'asc' ? cmp : -cmp
    })
  }, [rows, sort, columns])

  if (runStatus === 'running') return null

  if (!columns.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No columns defined.</EmptyNote>
      </AtomCard>
    )
  }

  const toggleSort = (key: string) => {
    if (!sort || sort.key !== key) setSort({ key, dir: 'asc' })
    else if (sort.dir === 'asc') setSort({ key, dir: 'desc' })
    else setSort(null)
    emit('sort')
  }

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected([...next])
    emit('change')
  }

  const chooseRow = (row: TableRow) => {
    setSelection(row.source)
    emit('select')
  }

  const runAction = (row: TableRow, action: RowAction) => {
    setSelection(row.source)
    setAction(action.id)
    emit(rowActionEvent(action.id))
  }

  /** The legacy `_delete` column hides the row itself only on a static page; a bound table leaves it to the spec. */
  const handleDelete = (row: TableRow) => {
    setSelection(row.source)
    if (!bindings?.selection) setHidden((prev) => new Set(prev).add(row.id))
    emit('delete')
  }

  const pad = compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5'
  /** With row actions, selection is only the action's target; the row is a pick only when the spec handles select. */
  const rowClickable =
    Boolean(bindings?.selection) && (!actions.length || Boolean(on?.('select').bound))
  const selectionId = rowClickable && isRec(selection) ? pick(selection, 'id', 'key') : ''
  const columnCount = columns.length + (selectable ? 1 : 0) + (actions.length ? 1 : 0)

  return (
    <AtomCard title={title || undefined}>
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)] [contain:paint]'>
        <table className='w-full border-collapse text-left text-[13px]'>
          <thead>
            <tr className='border-[var(--aurora-line2)] border-b bg-[var(--aurora-glass2)]'>
              {selectable ? <th className={`w-10 ${pad}`} /> : null}
              {columns.map((col) => {
                if (col.key === '_select' || col.key === '_delete') {
                  return <th key={col.key} className={`w-10 ${pad}`} />
                }
                const isSorted = sort?.key === col.key
                const alignRight = col.type === 'number'
                return (
                  <th
                    key={`${col.key}-${col.index}`}
                    aria-sort={
                      isSorted ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                    className={`whitespace-nowrap font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em] ${pad} ${alignRight ? 'text-right' : 'text-left'}`}
                  >
                    <button
                      type='button'
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${alignRight ? 'flex-row-reverse' : ''}`}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sort.dir === 'asc' ? (
                          <ArrowUp className='size-3 text-[var(--aurora-accent)]' />
                        ) : (
                          <ArrowDown className='size-3 text-[var(--aurora-accent)]' />
                        )
                      ) : (
                        <ArrowUpDown className='size-3 opacity-45' />
                      )}
                    </button>
                  </th>
                )
              })}
              {actions.length ? (
                <th
                  className={`text-right font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em] ${pad}`}
                >
                  <span className='sr-only'>Actions</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className='px-4 py-6 text-center text-[13px] text-[var(--aurora-text3)]'
                >
                  {emptyText}
                </td>
              </tr>
            ) : null}
            {sortedRows.map((row, ri) => {
              const isPicked =
                selectionId !== '' &&
                isRec(row.source) &&
                pick(row.source, 'id', 'key') === selectionId
              const isActive = selectedIds.has(row.id) || isPicked
              return (
                <tr
                  key={row.id}
                  onClick={rowClickable ? () => chooseRow(row) : undefined}
                  className={`border-[var(--aurora-line)] border-b last:border-b-0 ${rowClickable ? 'cursor-pointer hover:bg-[var(--aurora-glass2)]' : ''} ${
                    isActive
                      ? 'bg-[var(--aurora-accent-tint)]'
                      : striped && ri % 2 === 1
                        ? 'bg-[var(--aurora-glass2)]/50'
                        : ''
                  }`}
                >
                  {selectable ? (
                    <td className={pad} onClick={(e) => e.stopPropagation()}>
                      <input
                        type='checkbox'
                        aria-label={`Select row ${row.id}`}
                        checked={selectedIds.has(row.id)}
                        onChange={() => toggleSelect(row.id)}
                        className='size-3.5 cursor-pointer accent-[var(--aurora-accent)]'
                      />
                    </td>
                  ) : null}
                  {columns.map((col, colIndex) => {
                    if (col.key === '_select') {
                      return (
                        <td key={col.key} className={pad} onClick={(e) => e.stopPropagation()}>
                          <input
                            type='checkbox'
                            aria-label={`Select row ${row.id}`}
                            checked={selectedIds.has(row.id)}
                            onChange={() => toggleSelect(row.id)}
                            className='size-3.5 cursor-pointer accent-[var(--aurora-accent)]'
                          />
                        </td>
                      )
                    }
                    if (col.key === '_delete') {
                      return (
                        <td key={col.key} className={pad}>
                          <button
                            type='button'
                            aria-label={`Delete row ${row.id}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(row)
                            }}
                            className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] hover:bg-[var(--aurora-bad-bg)] hover:text-[var(--aurora-bad-text)]'
                          >
                            <Trash2 className='size-3.5' />
                          </button>
                        </td>
                      )
                    }
                    const alignRight = col.type === 'number'
                    return (
                      <td
                        key={`${col.key}-${col.index}`}
                        className={`whitespace-nowrap ${pad} text-[var(--aurora-text)] ${alignRight ? 'text-right font-mono tabular-nums' : ''}`}
                      >
                        {text(row.cells[colIndex])}
                      </td>
                    )
                  })}
                  {actions.length ? (
                    <td className={`${pad} text-right`}>
                      <div className='inline-flex items-center justify-end gap-1'>
                        {actions.map((action) => {
                          const danger =
                            action.tone === 'danger' ||
                            action.tone === 'destructive' ||
                            /delete|remove/i.test(action.id)
                          return (
                            <button
                              key={action.id}
                              type='button'
                              aria-label={`${action.label} ${row.id}`}
                              title={action.label}
                              onClick={(e) => {
                                e.stopPropagation()
                                runAction(row, action)
                              }}
                              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                                danger
                                  ? 'hover:bg-[var(--aurora-bad-bg)] hover:text-[var(--aurora-bad-text)]'
                                  : 'hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]'
                              }`}
                            >
                              {action.icon ? <AtomIcon name={action.icon} size={13} /> : null}
                              <span className={action.icon ? 'sr-only' : undefined}>
                                {action.label}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </td>
                  ) : null}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AtomCard>
  )
}
