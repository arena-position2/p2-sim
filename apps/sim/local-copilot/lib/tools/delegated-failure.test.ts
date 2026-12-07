/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import type { VfsSnapshotV1 } from '@/lib/mothership/generated/vfs-snapshot-v1'
import { formatSSE } from '@/local-copilot/lib/agent/orchestrator'
import type { WorkspaceSnapshotFingerprints } from '@/local-copilot/lib/context/snapshot-delta'
import { formatSnapshotDelta } from '@/local-copilot/lib/context/snapshot-delta'
import { remainingDelegatedStubMessage } from '@/local-copilot/lib/tools/remaining-delegated-stubs'
import { resolveLocalCopilotToolName } from '@/local-copilot/lib/tools/resolve-tool-name-alias'

describe('local copilot delegated failures', () => {
  it('remaps a Cloud file-create name onto the Arena tool that can run', () => {
    expect(resolveLocalCopilotToolName('create_empty_file')).toEqual({
      kind: 'ok',
      name: 'create_file',
    })
  })

  it('tells the model a delegated tool has no Arena executor', () => {
    expect(remainingDelegatedStubMessage('manage_scheduled_task')).toContain(
      'not available in Arena Local Copilot yet'
    )
  })

  it('frames a stream error so the client sees one SSE event', () => {
    expect(formatSSE({ type: 'error', message: 'specialist pass aborted' })).toBe(
      'data: {"type":"error","message":"specialist pass aborted"}\n\n'
    )
  })

  it('reports a workflow whose snapshot hash changed', () => {
    const previous: WorkspaceSnapshotFingerprints = {
      revision: 'rev-1',
      workspaceId: 'ws-1',
      generatedAt: 't0',
      kinds: { workflows: { 'wf-1': { hash: 'old', label: 'Demo' } } },
    }
    const current: WorkspaceSnapshotFingerprints = {
      ...previous,
      revision: 'rev-2',
      generatedAt: 't1',
      kinds: { workflows: { 'wf-1': { hash: 'new', label: 'Demo' } } },
    }

    const delta = formatSnapshotDelta({
      previous,
      currentFingerprints: current,
      currentSnapshot: { version: 1 } as VfsSnapshotV1,
    })

    expect(delta).toContain('delta (rev rev-1→rev-2)')
    expect(delta).toContain('~ wf-1 "Demo"')
  })
})
