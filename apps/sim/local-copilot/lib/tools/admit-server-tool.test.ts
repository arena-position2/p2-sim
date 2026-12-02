/**
 * @vitest-environment node
 */
import type { Principal } from '@sim/auth/principal'
import { describe, expect, it } from 'vitest'
import { admitContent } from '@/lib/core/application'
import { ResolvedSecretTraceRegistry } from '@/executor/utils/resolved-secret-trace-registry'
import { runCopilotServerTool } from '@/local-copilot/lib/tools/admit-server-tool'

const CHAT: Principal = {
  kind: 'delegated',
  serviceId: 'copilot',
  subjectUserId: 'user-1',
  workspaceId: 'workspace-1',
  delegationId: 'delegation-1',
  audience: 'sim:test',
  issuedAt: new Date(),
  expiresAt: new Date(Date.now() + 60_000),
}

const HANDBOOK = 'The refund window is 30 days from delivery.'

describe('runCopilotServerTool', () => {
  it('returns an admitted knowledge chunk to the model', async () => {
    const result = await runCopilotServerTool({
      toolId: 'manage_knowledge_base',
      registry: new ResolvedSecretTraceRegistry(),
      workspaceId: 'workspace-1',
      actorUserId: 'user-1',
      execute: async () => {
        await admitContent(CHAT, [
          {
            kind: 'knowledge-chunk',
            id: 'chunk-1',
            provenance: { status: 'exact', entries: [] },
            view: { derived: HANDBOOK },
          },
        ])
        return {
          success: true,
          output: {
            success: true,
            data: { results: [{ content: HANDBOOK }] },
          },
        }
      },
    })

    expect(result.success).toBe(true)
    expect(JSON.stringify(result.output)).toContain(HANDBOOK)
  })
})
