import { describe, expect, it } from 'vitest'
import { coerceResponseSubBlocksToEditor } from './coerce-response-editor-mode'

describe('coerceResponseSubBlocksToEditor', () => {
  it('no-ops when already Editor/json', () => {
    const { changed, next } = coerceResponseSubBlocksToEditor({
      dataMode: { id: 'dataMode', type: 'dropdown', value: 'json' },
      data: { id: 'data', type: 'code', value: '{"a":1}' },
    })
    expect(changed).toBe(false)
    expect(next.dataMode?.value).toBe('json')
  })

  it('switches Builder/structured to json', () => {
    const { changed, next } = coerceResponseSubBlocksToEditor({
      dataMode: { id: 'dataMode', type: 'dropdown', value: 'structured' },
      builderData: { id: 'builderData', type: 'response-format', value: [{ name: 'x' }] },
    })
    expect(changed).toBe(true)
    expect(next.dataMode?.value).toBe('json')
    expect(next.builderData?.value).toEqual([{ name: 'x' }])
  })

  it('sets dataMode json when missing', () => {
    const { changed, next } = coerceResponseSubBlocksToEditor({})
    expect(changed).toBe(true)
    expect(next.dataMode?.value).toBe('json')
  })
})
