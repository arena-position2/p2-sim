import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { and, eq, isNull } from 'drizzle-orm'
import { agentNotFound } from '@/lib/agent-builder/application/spec'
import {
  type AgentBuildStatus,
  effectiveBuildStatus,
  isWorkflowStale,
} from '@/lib/agent-builder/build-status'
import type { AgentBuilderStaleStep } from '@/lib/agent-builder/stale-step'

interface AgentTarget {
  workspaceId: string
  agentId: string
}

const agentScope = (target: AgentTarget) =>
  and(
    eq(agentBuilder.id, target.agentId),
    eq(agentBuilder.workspaceId, target.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

/**
 * Whether the saved workflow can be returned as built instead of building again: the last build
 * succeeded (or predates recorded builds), nothing upstream changed since, and a spec agent was
 * compiled from its current revision.
 */
export function isReusableBuild(row: {
  buildStatus: AgentBuildStatus | null
  buildStartedAt: Date | null
  staleFromStep: AgentBuilderStaleStep | null
  hasSpec: boolean
  specRevision: number
  compiledSpecRevision: number | null
}): boolean {
  const status = effectiveBuildStatus(row)
  if (status === 'building' || status === 'failed') return false
  if (isWorkflowStale(row.staleFromStep)) return false
  return !row.hasSpec || row.compiledSpecRevision === row.specRevision
}

/**
 * Takes the build lease. Returns the lease token to pass to {@link finishAgentBuild}, or null
 * while another build holds it.
 */
export async function beginAgentBuild(target: AgentTarget): Promise<Date | null> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({
        buildStatus: agentBuilder.buildStatus,
        buildStartedAt: agentBuilder.buildStartedAt,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .for('update')
      .limit(1)
    if (!row) throw agentNotFound()
    const now = new Date()
    if (effectiveBuildStatus(row, now) === 'building') return null
    await tx
      .update(agentBuilder)
      .set({ buildStatus: 'building', buildStartedAt: now, buildError: null })
      .where(agentScope(target))
    return now
  })
}

/**
 * Records how the build that holds `lease` ended. A build whose lease was taken over records
 * nothing, so it cannot overwrite the newer build's state.
 */
export async function finishAgentBuild(
  target: AgentTarget,
  lease: Date,
  error: string | null
): Promise<void> {
  await db
    .update(agentBuilder)
    .set({ buildStatus: error ? 'failed' : 'succeeded', buildError: error })
    .where(
      and(
        agentScope(target),
        eq(agentBuilder.buildStatus, 'building'),
        eq(agentBuilder.buildStartedAt, lease)
      )
    )
}
