/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION,
  MAX_FILE_EXPLORE_WITHOUT_MUTATION,
} from '@/local-copilot/lib/agent/limits'
import {
  buildStagnationSystemMessage,
  buildStagnationUserMessage,
  createFileExploreTracker,
  createToolStagnationTracker,
  extractFileExplorePathKey,
  fingerprintToolCall,
  isSuccessfulGoogleSlidesAddSlide,
  resolveStagnationAction,
} from '@/local-copilot/lib/agent/tool-stagnation'

const path = 'files/ad-generator (10).html'

function miss(search: string, errorType: string) {
  return {
    args: JSON.stringify({
      operation: 'patch',
      target: { path },
      edit: { strategy: 'search_replace', search },
    }),
    result: {
      success: false,
      errorType,
      message: `Patch failed: ${search}`,
      data: { vfsPath: path, operation: 'patch' },
    },
  }
}

describe('google_slides_add_slide stagnation exemption', () => {
  const addSlideArgs = JSON.stringify({
    toolId: 'google_slides_add_slide',
    params: { presentationId: 'pres_1', credentialId: 'cred_1' },
  })

  it('detects successful add_slide calls', () => {
    expect(
      isSuccessfulGoogleSlidesAddSlide('invoke_integration_tool', addSlideArgs, { success: true })
    ).toBe(true)
    expect(
      isSuccessfulGoogleSlidesAddSlide(
        'invoke_integration_tool',
        JSON.stringify({ toolId: 'google_slides_write', params: {} }),
        { success: true }
      )
    ).toBe(false)
  })

  it('does not stagnate after many successful identical add_slide calls', () => {
    const tracker = createToolStagnationTracker()
    for (let i = 0; i < 8; i += 1) {
      expect(
        tracker.record('invoke_integration_tool', addSlideArgs, true, {
          success: true,
          toolId: 'google_slides_add_slide',
          output: { slideId: `slide_${i}` },
        })
      ).toBeNull()
    }
  })

  it('still stagnates on repeated failed add_slide with the same args', () => {
    const tracker = createToolStagnationTracker()
    const fail = { success: false, error: 'quota' }
    expect(tracker.record('invoke_integration_tool', addSlideArgs, false, fail)).toBeNull()
    expect(tracker.record('invoke_integration_tool', addSlideArgs, false, fail)).toBeNull()
    expect(tracker.record('invoke_integration_tool', addSlideArgs, false, fail)).not.toBeNull()
  })
})

describe('read-only stagnation across state changes', () => {
  const readArgs = JSON.stringify({
    toolId: 'google_slides_read',
    params: { presentationId: 'pres_1', structureOnly: true },
  })
  const batchArgs = (n: number) =>
    JSON.stringify({
      toolId: 'google_slides_batch_update',
      params: { presentationId: 'pres_1', requests: [{ createShape: { objectId: `a${n}` } }] },
    })
  const ok = { success: true }

  it('does not stop a structure re-read after each successful batch update', () => {
    const tracker = createToolStagnationTracker()
    for (let slide = 0; slide < 6; slide += 1) {
      expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).toBeNull()
      expect(tracker.record('invoke_integration_tool', batchArgs(slide), true, ok)).toBeNull()
    }
  })

  it('still stops the third identical read when nothing changed in between', () => {
    const tracker = createToolStagnationTracker()
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).toBeNull()
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).toBeNull()
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).not.toBeNull()
  })

  it('still stops when only failed writes sit between identical reads', () => {
    const tracker = createToolStagnationTracker()
    const fail = { success: false, error: 'invalid' }
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).toBeNull()
    tracker.record('invoke_integration_tool', batchArgs(1), false, fail)
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).toBeNull()
    tracker.record('invoke_integration_tool', batchArgs(2), false, fail)
    expect(tracker.record('invoke_integration_tool', readArgs, true, ok)).not.toBeNull()
  })

  it('still stops an identical write repeated between reads', () => {
    const tracker = createToolStagnationTracker()
    const sameBatch = batchArgs(1)
    tracker.record('invoke_integration_tool', readArgs, true, ok)
    expect(tracker.record('invoke_integration_tool', sameBatch, true, ok)).toBeNull()
    tracker.record('invoke_integration_tool', readArgs, true, ok)
    expect(tracker.record('invoke_integration_tool', sameBatch, true, ok)).toBeNull()
    tracker.record('invoke_integration_tool', readArgs, true, ok)
    expect(tracker.record('invoke_integration_tool', sameBatch, true, ok)).not.toBeNull()
  })
})

describe('stagnation user-facing copy', () => {
  it('does not confess retries or loops to the user', () => {
    const message = buildStagnationUserMessage('edit_workflow', 3)
    expect(message).not.toMatch(/retr(y|ying)|loop|similar attempts|stagnation/i)
    expect(message).toMatch(/continue|re-run|approach/i)
  })

  it('tells the model to stay in product voice', () => {
    const system = buildStagnationSystemMessage({
      toolName: 'edit_workflow',
      fingerprint: 'x',
      count: 3,
      message: buildStagnationUserMessage('edit_workflow', 3),
    })
    expect(system).toMatch(/Do not mention retries, loops, stagnation/i)
    expect(system).toMatch(/plain language/i)
  })
})

describe('workspace_file patch stagnation', () => {
  it('treats different searches with the same error type as one loop', () => {
    const escaped = miss('<div class=\\"drop\\">', 'search_not_found')
    const plain = miss('<div class="drop">', 'search_not_found')
    expect(fingerprintToolCall('workspace_file', escaped.args, false, escaped.result)).toBe(
      fingerprintToolCall('workspace_file', plain.args, false, plain.result)
    )
  })

  it('keeps search_not_found and search_too_long in different buckets', () => {
    const tracker = createToolStagnationTracker()
    const notFound = miss('<div class="drop">', 'search_not_found')
    const tooLong = miss('<div class="drop">', 'search_too_long')
    expect(tracker.record('workspace_file', notFound.args, false, notFound.result)).toBeNull()
    expect(tracker.record('workspace_file', tooLong.args, false, tooLong.result)).toBeNull()
    expect(tracker.record('workspace_file', tooLong.args, false, tooLong.result)).not.toBeNull()
  })

  it('stops after two html_full_update_too_large failures on the same path', () => {
    const tracker = createToolStagnationTracker()
    const blocked = miss('n/a', 'html_full_update_too_large')
    expect(tracker.record('workspace_file', blocked.args, false, blocked.result)).toBeNull()
    const hit = tracker.record('workspace_file', blocked.args, false, blocked.result)
    expect(hit?.count).toBe(2)
    expect(resolveStagnationAction(hit!, ['workspace_file:patch-repair']).stop).toBe(true)
  })

  it('keeps search_not_found and search_repeated in different buckets', () => {
    const notFound = miss('<div class="drop">', 'search_not_found')
    const repeated = miss('<div class="drop">', 'search_repeated')
    expect(fingerprintToolCall('workspace_file', notFound.args, false, notFound.result)).not.toBe(
      fingerprintToolCall('workspace_file', repeated.args, false, repeated.result)
    )
  })

  it('stops on the second search_not_found while patch-repair is still pending', () => {
    const tracker = createToolStagnationTracker()
    const first = miss('first block', 'search_not_found')
    const second = miss('second block', 'search_not_found')
    expect(tracker.record('workspace_file', first.args, false, first.result)).toBeNull()
    const hit = tracker.record('workspace_file', second.args, false, second.result)
    expect(hit?.toolName).toBe('workspace_file')
    expect(hit?.count).toBe(2)
    const action = resolveStagnationAction(hit!, ['workspace_file:patch-repair'])
    expect(action.stop).toBe(true)
    expect(action.systemMessage).not.toMatch(/still pending/i)
  })

  it('keeps nudging when a different follow-up is pending', () => {
    const tracker = createToolStagnationTracker()
    const args = JSON.stringify({ operations: [{ block_id: 'a', operation_type: 'edit' }] })
    const result = { success: false, error: 'same failure' }
    expect(tracker.record('edit_workflow', args, false, result)).toBeNull()
    expect(tracker.record('edit_workflow', args, false, result)).toBeNull()
    const hit = tracker.record('edit_workflow', args, false, result)
    expect(hit).not.toBeNull()
    const action = resolveStagnationAction(hit!, ['create_workflow:populate'])
    expect(action.stop).toBe(false)
    expect(action.systemMessage).toMatch(/still pending/i)
  })
})

describe('file explore hard-stop', () => {
  const contentPath = 'files/Arena%20Agent%20Stack/ad-generator%20(13).html/content'

  it('groups URI-encoded content paths with their leaf file', () => {
    expect(
      extractFileExplorePathKey('read', JSON.stringify({ path: contentPath, offset: 0 }))
    ).toBe('files/Arena Agent Stack/ad-generator (13).html')
    expect(
      extractFileExplorePathKey(
        'read',
        JSON.stringify({
          path: 'files/Arena Agent Stack/ad-generator (13).html/content',
          offset: 200,
        })
      )
    ).toBe('files/Arena Agent Stack/ad-generator (13).html')
  })

  it('hard-stops after enough reads of the same path with different offsets', () => {
    const tracker = createFileExploreTracker()
    let hit = null
    for (let i = 0; i < MAX_FILE_EXPLORE_WITHOUT_MUTATION - 1; i += 1) {
      hit = tracker.record(
        'read',
        JSON.stringify({ path: contentPath, offset: i * 100, limit: 120 }),
        true
      )
      expect(hit).toBeNull()
    }
    hit = tracker.record(
      'read',
      JSON.stringify({ path: contentPath, offset: 900, limit: 120 }),
      true
    )
    expect(hit?.reason).toBe('path')
    expect(hit?.count).toBe(MAX_FILE_EXPLORE_WITHOUT_MUTATION)
    expect(hit?.message).toMatch(/left unchanged/i)
  })

  it('resets the path bucket after a successful file mutation', () => {
    const tracker = createFileExploreTracker()
    for (let i = 0; i < MAX_FILE_EXPLORE_WITHOUT_MUTATION - 1; i += 1) {
      expect(
        tracker.record('read', JSON.stringify({ path: contentPath, offset: i }), true)
      ).toBeNull()
    }
    expect(
      tracker.record(
        'workspace_file',
        JSON.stringify({ operation: 'patch', target: { path: contentPath } }),
        true
      )
    ).toBeNull()
    expect(
      tracker.record('read', JSON.stringify({ path: contentPath, offset: 0 }), true)
    ).toBeNull()
  })

  it('hard-stops on turn-total inspections across mixed tools', () => {
    const tracker = createFileExploreTracker()
    let hit = null
    for (let i = 0; i < MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION - 1; i += 1) {
      const toolName = i % 2 === 0 ? 'read' : 'load_copilot_artifact'
      const args =
        toolName === 'read'
          ? JSON.stringify({ path: `files/other-${i}.html/content`, offset: 0 })
          : JSON.stringify({ artifactId: `art-${i}` })
      hit = tracker.record(toolName, args, true)
      expect(hit).toBeNull()
    }
    hit = tracker.record(
      'grep',
      JSON.stringify({ path: 'files/final.html/content', pattern: 'x' }),
      true
    )
    expect(hit?.reason).toBe('total')
    expect(hit?.totalInspections).toBe(MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION)
  })

  it('ignores failed inspections', () => {
    const tracker = createFileExploreTracker(2, 100)
    expect(tracker.record('read', JSON.stringify({ path: contentPath }), false)).toBeNull()
    expect(tracker.record('read', JSON.stringify({ path: contentPath }), false)).toBeNull()
    expect(tracker.record('read', JSON.stringify({ path: contentPath }), true)).toBeNull()
  })

  it('resets after materialize_file / function_execute for large-source jobs', () => {
    const tracker = createFileExploreTracker(3, 100, 'create_from_large_source')
    const planPath = 'files/Position2 Business Plan/plan-text.txt/content'
    expect(tracker.record('read', JSON.stringify({ path: planPath, offset: 0 }), true)).toBeNull()
    expect(tracker.record('read', JSON.stringify({ path: planPath, offset: 50 }), true)).toBeNull()
    expect(
      tracker.record('materialize_file', JSON.stringify({ fileNames: ['plan.pdf'] }), true)
    ).toBeNull()
    expect(tracker.record('read', JSON.stringify({ path: planPath, offset: 0 }), true)).toBeNull()
    expect(
      tracker.record('function_execute', JSON.stringify({ code: 'print(1)' }), true)
    ).toBeNull()
    expect(tracker.record('read', JSON.stringify({ path: planPath, offset: 10 }), true)).toBeNull()
  })

  it('uses create_from_large_source closer copy', () => {
    const tracker = createFileExploreTracker(2, 100, 'create_from_large_source')
    tracker.record('read', JSON.stringify({ path: contentPath, offset: 0 }), true)
    const hit = tracker.record('read', JSON.stringify({ path: contentPath, offset: 100 }), true)
    expect(hit?.message).toMatch(/outline|Google Slides|Continue/i)
  })
})
