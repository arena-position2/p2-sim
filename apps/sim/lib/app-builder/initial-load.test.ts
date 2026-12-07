import type { Spec } from '@json-render/core'
import { describe, expect, it } from 'vitest'
import { initialLoads, resolveLoadInput } from './initial-load'

const spec = {
  root: 'table',
  elements: {
    table: {
      type: 'data_table_sortable',
      props: { rows: { $state: '/data/tasks' } },
      watch: {
        '/filters/status': {
          action: 'runEndpoint',
          params: {
            endpoint: 'read',
            target: '/data/tasks',
            input: { status: { $state: '/filters/status' } },
          },
        },
        '/filters/priority': {
          action: 'runEndpoint',
          params: { endpoint: 'read', target: '/data/tasks' },
        },
      },
    },
    save: {
      type: 'ripple_button',
      props: { label: 'Save' },
      on: { press: { action: 'runEndpoint', params: { endpoint: 'create' } } },
    },
  },
} as Spec

describe('initialLoads', () => {
  it('keeps one read per endpoint and target, and ignores button presses', () => {
    expect(initialLoads(spec)).toEqual([
      {
        endpoint: 'read',
        target: '/data/tasks',
        input: { status: { $state: '/filters/status' } },
      },
    ])
  })

  it('resolves a filter input against the store', () => {
    expect(
      resolveLoadInput({ status: { $state: '/filters/status' } }, { filters: { status: 'Open' } })
    ).toEqual({
      status: 'Open',
    })
  })
})
