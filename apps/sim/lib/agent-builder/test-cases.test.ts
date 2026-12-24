import { describe, expect, it } from 'vitest'
import {
  bindLiveRecordIds,
  harvestRecordIds,
  isInvalidTestCase,
  isUsableTestLink,
  missingUserInputs,
  orderTestCases,
} from '@/lib/agent-builder/test-cases'

const CREATE_OUTPUT = JSON.stringify({
  success: true,
  item: { id: 'row_ee731921c1cc48beb62c36f36011a545', user: { id: 'user_should_not_harvest' } },
  items: [],
})

const LIST_OUTPUT = JSON.stringify({
  success: true,
  items: [{ id: 'row_old_from_list' }],
})

const RESULTS_OUTPUT = JSON.stringify({
  success: true,
  output: {
    success: true,
    results: [{ id: 'row_from_results' }],
  },
})

describe('orderTestCases', () => {
  it('runs create and list before update and delete', () => {
    const ordered = orderTestCases([
      {
        title: 'Update a todo',
        description: 'Marks the todo done',
        input: { input: { action: 'update', id: 'fake' } },
      },
      {
        title: 'Create a todo',
        description: 'Happy path',
        input: { input: { action: 'create', id: '' } },
      },
      {
        title: 'Delete a todo',
        description: 'Removes the todo',
        input: { input: { action: 'delete', id: 'fake' } },
      },
      {
        title: 'List todos',
        description: 'Filters open todos',
        input: { input: { action: 'list', id: '' } },
      },
    ])
    expect(ordered.map((sample) => sample.input.input)).toEqual([
      { action: 'create', id: '' },
      { action: 'list', id: '' },
      { action: 'update', id: 'fake' },
      { action: 'delete', id: 'fake' },
    ])
  })
})

describe('harvestRecordIds', () => {
  it('keeps the created row id and ignores a nested user id', () => {
    expect(harvestRecordIds(CREATE_OUTPUT, 200)).toEqual({
      created: ['row_ee731921c1cc48beb62c36f36011a545'],
      listed: [],
    })
  })

  it('reads a list id from results on the execute output', () => {
    expect(harvestRecordIds(RESULTS_OUTPUT, 200)).toEqual({
      created: [],
      listed: ['row_from_results'],
    })
  })
})

describe('bindLiveRecordIds', () => {
  it('replaces a made-up update id with the id create returned', () => {
    const liveIds = harvestRecordIds(CREATE_OUTPUT, 200)
    const bound = bindLiveRecordIds(
      {
        input: {
          action: 'update',
          id: 'a3f1c2d4-5b6e-4f7a-8c9d-0e1f2a3b4c5d',
        },
      },
      liveIds
    )
    expect(bound).toEqual({
      input: {
        action: 'update',
        id: 'row_ee731921c1cc48beb62c36f36011a545',
      },
    })
  })

  it('prefers the row this run created over an older list id', () => {
    const liveIds = {
      created: harvestRecordIds(CREATE_OUTPUT, 200).created,
      listed: harvestRecordIds(LIST_OUTPUT, 200).listed,
    }
    const bound = bindLiveRecordIds(
      { input: { action: 'update', id: 'row_old_from_list' } },
      liveIds
    )
    expect(bound).toEqual({
      input: { action: 'update', id: 'row_ee731921c1cc48beb62c36f36011a545' },
    })
  })

  it('leaves a user_id field unchanged', () => {
    const bound = bindLiveRecordIds(
      {
        input: {
          action: 'update',
          id: 'a3f1c2d4-5b6e-4f7a-8c9d-0e1f2a3b4c5d',
          user_id: 'user_keep_me',
        },
      },
      harvestRecordIds(CREATE_OUTPUT, 200)
    )
    expect(bound).toEqual({
      input: {
        action: 'update',
        id: 'row_ee731921c1cc48beb62c36f36011a545',
        user_id: 'user_keep_me',
      },
    })
  })

  it('keeps a user-edited id even when a live create id exists', () => {
    const bound = bindLiveRecordIds(
      { input: { action: 'update', id: 'row_user_picked' } },
      harvestRecordIds(CREATE_OUTPUT, 200),
      { lockedKeys: ['id'] }
    )
    expect(bound).toEqual({
      input: { action: 'update', id: 'row_user_picked' },
    })
  })

  it('keeps a fake id on an invalid case', () => {
    const bound = bindLiveRecordIds(
      { input: { action: 'delete', id: 'a3f1c2d4-5b6e-4f7a-8c9d-0e1f2a3b4c5d' } },
      { created: ['row_ee731921c1cc48beb62c36f36011a545'], listed: [] },
      { invalid: true }
    )
    expect(bound).toEqual({
      input: { action: 'delete', id: 'a3f1c2d4-5b6e-4f7a-8c9d-0e1f2a3b4c5d' },
    })
  })
})

describe('isInvalidTestCase', () => {
  it('does not treat a missing-field happy path as an invalid case', () => {
    expect(isInvalidTestCase('Create a todo', 'Leaves optional notes missing')).toBe(false)
  })
})

describe('missingUserInputs', () => {
  it('asks for a placeholder article link and leaves a todo title alone', () => {
    expect(
      missingUserInputs({ input: { url: 'https://example.com/article', title: 'Buy groceries' } }, [
        { name: 'url', type: 'string', description: 'Article URL' },
        { name: 'title', type: 'string', description: 'Todo title' },
      ])
    ).toEqual([{ name: 'url', kind: 'url' }])
  })

  it('asks for an omitted link field when Start does not mark it optional', () => {
    expect(
      missingUserInputs({ input: { title: 'Buy groceries' } }, [
        { name: 'url', type: 'string', description: 'Article URL' },
        { name: 'title', type: 'string', description: 'Todo title' },
      ])
    ).toEqual([{ name: 'url', kind: 'url' }])
  })

  it('does not hold an omitted optional link field', () => {
    expect(
      missingUserInputs({ input: { title: 'Buy groceries' } }, [
        { name: 'url', type: 'string', description: 'Article URL', required: false },
        { name: 'title', type: 'string', description: 'Todo title' },
      ])
    ).toEqual([])
  })
})

describe('isUsableTestLink', () => {
  it('rejects a loopback address', () => {
    expect(isUsableTestLink('http://127.0.0.1/secret')).toBe(false)
  })
})
