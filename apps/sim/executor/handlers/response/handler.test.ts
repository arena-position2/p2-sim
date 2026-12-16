import { describe, expect, it } from 'vitest'
import { BlockType } from '@/executor/constants'
import { ResponseBlockHandler } from '@/executor/handlers/response/handler'
import type { ExecutionContext } from '@/executor/types'
import type { SerializedBlock } from '@/serializer/types'

const handler = new ResponseBlockHandler()
const block = {
  id: 'response-1',
  metadata: { id: BlockType.RESPONSE, name: 'Response' },
} as SerializedBlock

describe('ResponseBlockHandler editor JSON', () => {
  it('parses stringified lists and scalars left by variable interpolation', async () => {
    const rows = [
      { id: 'row_1', data: { title: 'Buy groceries', completed: false } },
    ]
    const result = await handler.execute({} as ExecutionContext, block, {
      dataMode: 'json',
      data: JSON.stringify({
        success: true,
        action: 'list',
        message: 'Tasks loaded',
        rows: JSON.stringify(rows),
        count: '9',
      }),
    })

    expect(result.data).toEqual({
      success: true,
      action: 'list',
      message: 'Tasks loaded',
      rows,
      count: 9,
    })
  })

  it('leaves ordinary prose strings alone', async () => {
    const result = await handler.execute({} as ExecutionContext, block, {
      dataMode: 'json',
      data: JSON.stringify({ message: 'Tasks loaded', note: 'not json' }),
    })

    expect(result.data).toEqual({ message: 'Tasks loaded', note: 'not json' })
  })
})
