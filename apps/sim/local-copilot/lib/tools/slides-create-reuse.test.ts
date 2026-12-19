/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import type { ToolExecutionResult } from '@/local-copilot/lib/tools/executor'
import {
  createSlidesDeckCreatedNotifier,
  rememberSlidesCreate,
  reuseSlidesCreate,
} from '@/local-copilot/lib/tools/slides-create-reuse'
import {
  countGoogleSlidesShellSlides,
  estimateRemainingSlidesToPopulate,
} from '@/local-copilot/lib/writes/large-source-job'

function created(presentationId: string): ToolExecutionResult {
  return {
    toolName: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_create',
      output: {
        metadata: {
          presentationId,
          title: '2027 Plan',
          url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
        },
      },
    },
    billing: { toolName: 'google_slides_create' } as ToolExecutionResult['billing'],
  }
}

const params = { title: '2027 Plan', credentialId: 'cred-1' }

describe('reuseSlidesCreate', () => {
  it('returns the first deck for an identical create in the same turn, without re-billing', () => {
    const cache = new Map<string, ToolExecutionResult>()
    expect(reuseSlidesCreate(cache, params)).toBeNull()

    rememberSlidesCreate(cache, params, created('deck_1'))
    const again = reuseSlidesCreate(cache, { ...params, title: ' 2027 plan ' })

    expect(again?.success).toBe(true)
    expect(again?.billing).toBeUndefined()
    expect(again?.result).toMatchObject({
      toolId: 'google_slides_create',
      reused: true,
      output: { metadata: { presentationId: 'deck_1' } },
    })
  })

  it('creates a new deck for a different title or credential', () => {
    const cache = new Map<string, ToolExecutionResult>()
    rememberSlidesCreate(cache, params, created('deck_1'))
    expect(reuseSlidesCreate(cache, { ...params, title: 'Healthcare GTM' })).toBeNull()
    expect(reuseSlidesCreate(cache, { ...params, credentialId: 'cred-2' })).toBeNull()
  })

  it('never remembers a failed create', () => {
    const cache = new Map<string, ToolExecutionResult>()
    rememberSlidesCreate(cache, params, { ...created('deck_1'), success: false })
    expect(reuseSlidesCreate(cache, params)).toBeNull()
  })

  it('does not count a reused create as another slide shell to populate', () => {
    const cache = new Map<string, ToolExecutionResult>()
    const first = created('deck_1')
    rememberSlidesCreate(cache, params, first)
    const reused = reuseSlidesCreate(cache, params)
    const records = [first, reused].map((item) => ({
      name: 'invoke_integration_tool',
      success: true,
      result: item?.result,
    }))

    expect(countGoogleSlidesShellSlides(records)).toBe(1)
    expect(estimateRemainingSlidesToPopulate(records)).toBe(1)
  })
})

describe('createSlidesDeckCreatedNotifier', () => {
  it('tells the model once per deck to keep using that presentation', () => {
    const notifier = createSlidesDeckCreatedNotifier()
    const result = created('deck_1').result

    const message = notifier.record('invoke_integration_tool', true, result)
    expect(message).toContain('deck_1')
    expect(message).toMatch(/do not call google_slides_create again/i)
    expect(notifier.record('invoke_integration_tool', true, result)).toBeNull()
  })

  it('stays silent for failures and other tools', () => {
    const notifier = createSlidesDeckCreatedNotifier()
    expect(notifier.record('invoke_integration_tool', false, created('deck_1').result)).toBeNull()
    expect(
      notifier.record('invoke_integration_tool', true, {
        toolId: 'google_slides_write',
        output: { metadata: { presentationId: 'deck_1' } },
      })
    ).toBeNull()
    expect(notifier.record('read', true, created('deck_1').result)).toBeNull()
  })
})
