import { describe, expect, it } from 'vitest'
import { auroraComputedFunctions, readPath } from './computed'

describe('format helpers', () => {
  it('formats numbers with fixed decimals and separators', () => {
    expect(auroraComputedFunctions.formatNumber({ value: 1234.5, decimals: 1 })).toBe('1,234.5')
    expect(auroraComputedFunctions.formatNumber({ value: '12', decimals: 2 })).toBe('12.00')
  })

  it('returns an empty string for values that are not numbers', () => {
    expect(auroraComputedFunctions.formatNumber({ value: 'abc' })).toBe('')
    expect(auroraComputedFunctions.formatCurrency({ value: null })).toBe('')
  })

  it('formats currency and accepts lowercase codes', () => {
    expect(auroraComputedFunctions.formatCurrency({ value: 1234.5, currency: 'usd' })).toBe(
      '$1,234.50'
    )
  })

  it('formats dates and returns an empty string for an invalid date', () => {
    expect(
      auroraComputedFunctions.formatDate({ value: '2026-12-03T00:00:00Z', style: 'long' })
    ).toMatch(/2026/)
    expect(auroraComputedFunctions.formatDate({ value: 'not a date' })).toBe('')
  })

  it('picks the singular form only for exactly one', () => {
    expect(auroraComputedFunctions.pluralize({ count: 1, one: 'task', other: 'tasks' })).toBe(
      'task'
    )
    expect(auroraComputedFunctions.pluralize({ count: 0, one: 'task', other: 'tasks' })).toBe(
      'tasks'
    )
  })
})

describe('readPath', () => {
  it('reads nested array indexes', () => {
    expect(readPath({ rows: [{ name: 'a' }] }, 'rows.0.name')).toBe('a')
  })
})

describe('aggregates', () => {
  const rows = [
    { category: 'Food', amount: 250, date: '2026-12-02' },
    { category: 'Travel', amount: '4200', date: '2026-10-06' },
    { category: 'Food', amount: 680, date: '2026-12-07' },
    { category: 'Food', amount: 'n/a', date: '2026-12-09' },
    null,
  ]

  it('sums a field, counting non-numbers as zero', () => {
    expect(auroraComputedFunctions.sumRows({ rows, field: 'amount' })).toBe(5130)
    expect(auroraComputedFunctions.sumRows({ rows: 'nope', field: 'amount' })).toBe(0)
    expect(auroraComputedFunctions.sumRows({ rows })).toBe(0)
  })

  it('groups totals for chart labels and values, sorted on request', () => {
    expect(
      auroraComputedFunctions.groupRows({
        rows,
        by: 'category',
        field: 'amount',
        order: 'desc',
        part: 'labels',
      })
    ).toEqual(['Travel', 'Food'])
    expect(
      auroraComputedFunctions.groupRows({
        rows,
        by: 'category',
        field: 'amount',
        order: 'desc',
        part: 'values',
      })
    ).toEqual([4200, 930])
    expect(auroraComputedFunctions.groupRows({ rows, by: 'category' })).toEqual([
      { label: 'Food', value: 3 },
      { label: 'Travel', value: 1 },
    ])
  })

  it('filters ISO dates by a month prefix, and an empty prefix keeps every row', () => {
    const december = auroraComputedFunctions.filterRows({
      rows,
      where: { date: { startsWith: '2026-12' } },
    })
    expect(december).toHaveLength(3)
    expect(
      auroraComputedFunctions.filterRows({ rows, where: { date: { startsWith: '' } } })
    ).toHaveLength(rows.length)
  })
})
