import type { ComputedFunction } from '@json-render/core'
import { compareStrings } from '@sim/utils/string'

/** Reads a dot path such as `blockId.primary.0.keyword`, or a literal dotted key such as `block.content`. */
export function readPath(source: unknown, path: string): unknown {
  if (source !== null && typeof source === 'object' && !Array.isArray(source)) {
    const direct = (source as Record<string, unknown>)[path]
    if (direct !== undefined) return direct
  }
  let current: unknown = source
  for (const segment of path.split('.').filter(Boolean)) {
    if (Array.isArray(current)) {
      const index = Number(segment)
      if (!Number.isInteger(index)) return undefined
      current = current[index]
    } else if (current !== null && typeof current === 'object') {
      current = (current as Record<string, unknown>)[segment]
    } else {
      return undefined
    }
  }
  return current
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function toDate(value: unknown): Date | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const DATE_STYLES = ['short', 'medium', 'long', 'full'] as const
type DateStyle = (typeof DATE_STYLES)[number]

function isDateStyle(value: unknown): value is DateStyle {
  return typeof value === 'string' && (DATE_STYLES as readonly string[]).includes(value)
}

/** Formats a number with fixed decimals and thousands separators. Empty string for non-numbers. */
function formatNumber({ value, decimals }: Record<string, unknown>): string {
  const number = toFiniteNumber(value)
  if (number === null) return ''
  const digits = Math.min(20, Math.max(0, Math.trunc(toFiniteNumber(decimals) ?? 0)))
  return number.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** Formats an amount in an ISO 4217 currency. Falls back to USD for an unknown code. */
function formatCurrency({ value, currency }: Record<string, unknown>): string {
  const number = toFiniteNumber(value)
  if (number === null) return ''
  const code =
    typeof currency === 'string' && /^[A-Za-z]{3}$/.test(currency) ? currency.toUpperCase() : 'USD'
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(number)
  } catch {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(number)
  }
}

/** Formats an ISO date string or epoch number. `style` is short, medium (default), long, or full. */
function formatDate({ value, style }: Record<string, unknown>): string {
  const date = toDate(value)
  if (!date) return ''
  const dateStyle = isDateStyle(style) ? style : 'medium'
  return new Intl.DateTimeFormat('en-US', { dateStyle }).format(date)
}

/** Picks `one` when the count is exactly 1, otherwise `other`. */
function pluralize({ count, one, other }: Record<string, unknown>): string {
  const number = toFiniteNumber(count)
  const chosen = number === 1 ? one : other
  return typeof chosen === 'string' ? chosen : ''
}

function matchesCriterion(cell: unknown, expected: unknown): boolean {
  if (expected === null || expected === undefined || expected === '') return true
  if (Array.isArray(expected)) {
    const active = expected.filter((v) => v !== null && v !== undefined && v !== '')
    if (active.length === 0) return true
    return active.some((v) => matchesCriterion(cell, v))
  }
  if (typeof expected === 'boolean') {
    return Boolean(cell) === expected
  }
  if (typeof expected === 'object') {
    const ops = expected as Record<string, unknown>
    const num = toFiniteNumber(cell)
    if ('truthy' in ops && Boolean(cell) !== Boolean(ops.truthy)) return false
    if ('startsWith' in ops) {
      const prefix = String(ops.startsWith ?? '')
        .trim()
        .toLowerCase()
      if (
        prefix &&
        !String(cell ?? '')
          .trim()
          .toLowerCase()
          .startsWith(prefix)
      )
        return false
    }
    if ('neq' in ops && matchesCriterion(cell, ops.neq)) return false
    if ('gt' in ops) {
      const bound = toFiniteNumber(ops.gt)
      if (num === null || bound === null || !(num > bound)) return false
    }
    if ('gte' in ops) {
      const bound = toFiniteNumber(ops.gte)
      if (num === null || bound === null || !(num >= bound)) return false
    }
    if ('lt' in ops) {
      const bound = toFiniteNumber(ops.lt)
      if (num === null || bound === null || !(num < bound)) return false
    }
    if ('lte' in ops) {
      const bound = toFiniteNumber(ops.lte)
      if (num === null || bound === null || !(num <= bound)) return false
    }
    return true
  }
  if (typeof expected === 'string') {
    const target = expected.trim().toLowerCase()
    if (!target) return true
    return (
      String(cell ?? '')
        .trim()
        .toLowerCase() === target
    )
  }
  return cell === expected
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** One array inside a payload, or the value itself when it is already an array. Two arrays are left unresolved. */
function listOf(value: unknown, path: unknown): unknown[] {
  if (typeof path === 'string' && path.trim() !== '') {
    const found = readPath(value, path.trim())
    return Array.isArray(found) ? found : []
  }
  if (Array.isArray(value)) return value
  if (!isPlainObject(value)) return []
  const arrays = Object.values(value).filter((item) => Array.isArray(item))
  return arrays.length === 1 ? (arrays[0] as unknown[]) : []
}

/**
 * Which nested object holds `hints` when the spec did not pass `lift`. A field already on the row, or two
 * nested objects that both contain the fields, stays unlifted.
 */
function inferredLift(rows: unknown[], hints: string[]): string {
  const wanted = [...new Set(hints.map((hint) => hint.trim()).filter(Boolean))]
  if (wanted.length === 0) return ''
  const records = rows.filter(isPlainObject)
  if (records.length === 0) return ''
  const present = (source: Record<string, unknown>, hint: string) =>
    hint.includes('.')
      ? readPath(source, hint) !== undefined
      : source[hint] !== undefined && !isPlainObject(source[hint])
  if (wanted.every((hint) => records.some((row) => present(row, hint)))) return ''

  const scores = new Map<string, number>()
  for (const row of records) {
    for (const [key, nested] of Object.entries(row)) {
      if (!isPlainObject(nested)) continue
      const hits = wanted.filter(
        (hint) => (hint.includes('.') ? readPath(nested, hint) : nested[hint]) !== undefined
      ).length
      if (hits > 0) scores.set(key, (scores.get(key) ?? 0) + hits)
    }
  }
  const ranked = [...scores.entries()].sort((left, right) => right[1] - left[1])
  if (ranked.length === 0) return ''
  if (ranked.length > 1 && ranked[0]?.[1] === ranked[1]?.[1]) return ''
  return ranked[0]?.[0] ?? ''
}

function projectRow(row: unknown, key: string): unknown {
  if (!isPlainObject(row)) return row
  const nested = row[key]
  if (!isPlainObject(nested)) return row
  const scalars: Record<string, unknown> = {}
  for (const [field, fieldValue] of Object.entries(row)) {
    if (field === key) continue
    if (
      fieldValue === null ||
      typeof fieldValue === 'string' ||
      typeof fieldValue === 'number' ||
      typeof fieldValue === 'boolean'
    ) {
      scalars[field] = fieldValue
    }
  }
  return { ...nested, ...scalars }
}

/**
 * The row array a helper should read. `path` and `lift` win when the spec sets them. When they are omitted,
 * a payload with a single array is that list, and the nested object that holds `hints` (the fields the table
 * or filter names) is spread onto the row. Scalar parent keys such as `id` are kept.
 */
function rowsOf(value: unknown, path: unknown, lift: unknown, hints: string[] = []): unknown[] {
  const source = listOf(value, path)
  const key =
    typeof lift === 'string' && lift.trim() !== '' ? lift.trim() : inferredLift(source, hints)
  if (!key) return source
  return source.map((row) => projectRow(row, key))
}

/**
 * Finds the first row matching `where` and returns `field` from it (or the whole row when `field` is omitted).
 * Falls back to `fallback` when no row matches or the field is undefined.
 */
function findRow({ rows, where, field, fallback, path, lift }: Record<string, unknown>): unknown {
  const criteria =
    where !== null && typeof where === 'object' && !Array.isArray(where)
      ? Object.entries(where as Record<string, unknown>)
      : []
  const list = rowsOf(rows, path, lift, [
    ...criteria.map(([key]) => key),
    typeof field === 'string' ? field : '',
  ])
  if (list.length === 0) return fallback
  if (criteria.length === 0) return fallback
  const match = list.find((row) => {
    if (row === null || typeof row !== 'object' || Array.isArray(row)) return false
    const record = row as Record<string, unknown>
    return criteria.every(([key, expected]) => matchesCriterion(readPath(record, key), expected))
  })
  if (!match) return fallback
  if (typeof field === 'string' && field.length > 0) {
    const value = readPath(match, field)
    return value !== undefined ? value : fallback
  }
  return match
}

/**
 * Filters an array of row objects by exact/case-insensitive field matches (`where`) and/or substring `search`.
 * Empty string, null, or undefined filter values are ignored so "All" dropdown options pass every row through.
 */
function filterRows({
  rows,
  where,
  search,
  searchFields,
  path,
  lift,
}: Record<string, unknown>): unknown[] {
  const criteria =
    where !== null && typeof where === 'object' && !Array.isArray(where)
      ? Object.entries(where as Record<string, unknown>)
      : []
  const query = typeof search === 'string' ? search.trim().toLowerCase() : ''
  const fields = Array.isArray(searchFields)
    ? searchFields.filter((f): f is string => typeof f === 'string' && f.length > 0)
    : []
  const list = rowsOf(rows, path, lift, [...criteria.map(([key]) => key), ...fields])
  if (list.length === 0) return []

  return list.filter((row) => {
    const record =
      row !== null && typeof row === 'object' && !Array.isArray(row)
        ? (row as Record<string, unknown>)
        : null

    for (const [key, expected] of criteria) {
      const cell = record ? readPath(record, key) : undefined
      if (!matchesCriterion(cell, expected)) return false
    }

    if (query) {
      const values = record
        ? fields.length > 0
          ? fields.map((f) => readPath(record, f))
          : Object.values(record)
        : Array.isArray(row)
          ? row
          : [row]
      const hit = values.some(
        (v) => v !== null && v !== undefined && String(v).toLowerCase().includes(query)
      )
      if (!hit) return false
    }

    return true
  })
}

function recordsOf(
  rows: unknown,
  path: unknown,
  lift: unknown,
  hints: string[]
): Record<string, unknown>[] {
  return rowsOf(rows, path, lift, hints).filter(
    (row): row is Record<string, unknown> =>
      row !== null && typeof row === 'object' && !Array.isArray(row)
  )
}

/** Totals a numeric `field` over `rows`. Non-numeric cells count as 0. */
function sumRows({ rows, field, path, lift }: Record<string, unknown>): number {
  if (typeof field !== 'string') return 0
  return recordsOf(rows, path, lift, [field]).reduce(
    (total, row) => total + (toFiniteNumber(readPath(row, field)) ?? 0),
    0
  )
}

/**
 * Groups `rows` by the `by` field and totals each group: the sum of `field`, or the row count when `field` is
 * omitted. `order` "desc" or "asc" sorts by total; otherwise groups keep first-seen order. `part` "labels" or
 * "values" returns one array for a chart's labels or dataset data; otherwise `[{label, value}]`.
 */
function groupRows({
  rows,
  by,
  field,
  order,
  part,
  path,
  lift,
}: Record<string, unknown>): unknown[] {
  if (typeof by !== 'string') return []
  const totals = new Map<string, number>()
  for (const row of recordsOf(rows, path, lift, [by, typeof field === 'string' ? field : ''])) {
    const label = String(readPath(row, by) ?? '')
    const amount = typeof field === 'string' ? (toFiniteNumber(readPath(row, field)) ?? 0) : 1
    totals.set(label, (totals.get(label) ?? 0) + amount)
  }
  const groups = [...totals].map(([label, value]) => ({ label, value }))
  if (order === 'desc') groups.sort((a, b) => b.value - a.value)
  if (order === 'asc') groups.sort((a, b) => a.value - b.value)
  if (part === 'labels') return groups.map((group) => group.label)
  if (part === 'values') return groups.map((group) => group.value)
  return groups
}

const PRIORITY_RANK = ['low', 'medium', 'high', 'urgent']

function sortKey(value: unknown): { rank: number; text: string; empty: boolean } {
  const text = value === null || value === undefined ? '' : String(value)
  const rank = PRIORITY_RANK.indexOf(text.trim().toLowerCase())
  return { rank, text, empty: text.trim() === '' }
}

/** Orders rows by a field name. An empty `by` keeps the current order. Priority words use Low→Urgent, not alphabetical order. */
function sortRows({ rows, by, dir, path, lift }: Record<string, unknown>): unknown[] {
  const list = rowsOf(rows, path, lift, typeof by === 'string' ? [by] : [])
  if (list.length === 0) return []
  if (typeof by !== 'string' || by.trim() === '') return list
  const direction = dir === 'desc' ? -1 : 1
  return [...list].sort((left, right) => {
    const a = sortKey(readPath(left, by))
    const b = sortKey(readPath(right, by))
    if (a.empty !== b.empty) return a.empty ? 1 : -1
    if (a.rank !== -1 && b.rank !== -1 && a.rank !== b.rank) return (a.rank - b.rank) * direction
    return compareStrings(a.text, b.text) * direction
  })
}

const SOURCES_MARKER = /(?:^|\n)\*{0,2}Sources:\*{0,2}\s*/i

/** Reply text without a trailing Sources section. */
function replyBody({ value }: Record<string, unknown>): string {
  if (typeof value !== 'string') return ''
  const marker = SOURCES_MARKER.exec(value)
  if (!marker || marker.index === undefined) return value
  return value.slice(0, marker.index).trimEnd()
}

/** Sources listed at the end of a chat reply, or URLs in the reply when that section is absent. */
function replySources({ value }: Record<string, unknown>): string[] {
  if (typeof value !== 'string' || !value.trim()) return []
  const marker = SOURCES_MARKER.exec(value)
  if (marker && marker.index !== undefined) {
    return value
      .slice(marker.index + marker[0].length)
      .split('\n')
      .map((line) => line.replace(/^[-*]\s*/, '').trim())
      .filter(Boolean)
  }
  return value.match(/https?:\/\/[^\s)]+/g) ?? []
}

/** Joins a string[] (or scalar) for text_block display. */
function join({ value, separator }: Record<string, unknown>): string {
  const sep = typeof separator === 'string' ? separator : ', '
  if (Array.isArray(value)) {
    return value
      .map((item) => (item == null ? '' : String(item)))
      .filter((item) => item.length > 0)
      .join(sep)
  }
  if (value == null) return ''
  if (typeof value === 'object') return JSON.stringify(value, null, 2)
  return String(value)
}

function stringifyJson({ value }: Record<string, unknown>): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  return JSON.stringify(value, null, 2)
}

/** Functions available to `$computed` in generated specs. */
export const auroraComputedFunctions: Record<string, ComputedFunction> = {
  pick: ({ source, path }) => (typeof path === 'string' ? readPath(source, path) : undefined),
  count: ({ value, path, lift }) => rowsOf(value, path, lift).length,
  join,
  replyBody,
  replySources,
  filterRows,
  findRow,
  sumRows,
  groupRows,
  sortRows,
  formatNumber,
  formatCurrency,
  formatDate,
  pluralize,
  stringifyJson,
}
