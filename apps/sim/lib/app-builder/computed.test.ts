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

  it('joins string arrays for text_block display', () => {
    expect(
      auroraComputedFunctions.join({
        value: ['best Lenovo laptop', 'Lenovo gaming laptops'],
        separator: ' · ',
      })
    ).toBe('best Lenovo laptop · Lenovo gaming laptops')
    expect(auroraComputedFunctions.join({ value: null })).toBe('')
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

  it('sorts by a field, ranks priority words, and leaves the order alone when by is empty', () => {
    const tasks = [
      { title: 'B', priority: 'Low', due_date: '2026-12-20' },
      { title: 'A', priority: 'Urgent', due_date: '' },
      { title: 'C', priority: 'High', due_date: '2026-12-01' },
    ]
    expect(
      auroraComputedFunctions
        .sortRows({ rows: tasks, by: 'due_date' })
        .map((row) => (row as { title: string }).title)
    ).toEqual(['C', 'B', 'A'])
    expect(
      auroraComputedFunctions
        .sortRows({ rows: tasks, by: 'priority' })
        .map((row) => (row as { title: string }).title)
    ).toEqual(['B', 'C', 'A'])
    expect(auroraComputedFunctions.sortRows({ rows: tasks, by: '' })).toEqual(tasks)
  })

  it('projects whichever array path and nested field object the spec names', () => {
    const tasks = {
      rows: [
        {
          id: 'row_1',
          data: {
            title: 'Write CRUD docs',
            status: 'In Progress',
            priority: 'High',
            assignee: 'mayur.c@position2.com',
            tags: 'docs,internal',
          },
          executions: {},
        },
        {
          id: 'row_2',
          data: { title: '123', status: 'Open', priority: 'Medium', assignee: 'mayur', tags: '' },
        },
      ],
      success: true,
    }
    expect(
      auroraComputedFunctions.filterRows({
        rows: tasks,
        path: 'rows',
        lift: 'data',
        where: { status: '' },
        search: 'docs',
        searchFields: ['title', 'assignee', 'tags'],
      })
    ).toEqual([
      {
        title: 'Write CRUD docs',
        status: 'In Progress',
        priority: 'High',
        assignee: 'mayur.c@position2.com',
        tags: 'docs,internal',
        id: 'row_1',
      },
    ])
    expect(auroraComputedFunctions.count({ value: tasks, path: 'rows' })).toBe(2)
    expect(auroraComputedFunctions.count({ value: tasks })).toBe(2)
    expect(
      auroraComputedFunctions.filterRows({
        rows: tasks,
        where: { status: '', priority: '' },
        searchFields: ['title', 'assignee', 'tags', 'description'],
      })
    ).toHaveLength(2)
    expect(auroraComputedFunctions.filterRows({ rows: { rows: tasks.rows, extra: [] } })).toEqual(
      []
    )

    const catalog = {
      items: [
        { sku: 'A1', product: { name: 'Bolt', price: 3 } },
        { sku: 'B2', product: { name: 'Nut', price: 1 } },
      ],
    }
    expect(
      auroraComputedFunctions.filterRows({
        rows: catalog,
        path: 'items',
        lift: 'product',
        where: { name: 'Bolt' },
      })
    ).toEqual([{ name: 'Bolt', price: 3, sku: 'A1' }])
    expect(auroraComputedFunctions.filterRows({ rows: catalog, where: { name: 'Bolt' } })).toEqual([
      { name: 'Bolt', price: 3, sku: 'A1' },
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
