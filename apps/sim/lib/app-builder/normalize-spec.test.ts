import { describe, expect, it } from 'vitest'
import { normalizeAuroraSpec } from './normalize-spec'

describe('normalizeAuroraSpec', () => {
  it('migrates setState + $item to copyState', () => {
    const spec = {
      root: 'page',
      elements: {
        page: { type: 'columns', props: {}, children: ['btn'] },
        btn: {
          type: 'ripple_button',
          props: { label: 'View' },
          children: [],
          on: {
            press: [
              {
                action: 'setState',
                params: { statePath: '/selection/brief', value: { $item: '' } },
              },
              {
                action: 'setState',
                params: { statePath: '/ui/briefOpen', value: true },
              },
            ],
          },
        },
      },
    }

    const next = normalizeAuroraSpec(spec as never)
    const press = (next.elements.btn.on as { press: unknown[] }).press
    expect(press[0]).toEqual({
      action: 'copyState',
      params: { from: { $item: '' }, to: '/selection/brief' },
    })
    expect(press[1]).toEqual({
      action: 'setState',
      params: { statePath: '/ui/briefOpen', value: true },
    })
  })

  it('leaves specs without $item setState unchanged by reference', () => {
    const spec = {
      root: 'page',
      elements: {
        page: {
          type: 'columns',
          props: {},
          children: [],
          on: {
            press: { action: 'setState', params: { statePath: '/ui/page', value: 'results' } },
          },
        },
      },
    }
    expect(normalizeAuroraSpec(spec as never)).toBe(spec)
  })
})
