import {
  type AgentBuilderStaleStep,
  staleStepMessage,
  staleStepNumber,
} from '@/lib/agent-builder/stale-step'

/**
 * How long a build holds the agent before another request may take over. A build streams over
 * one request and is long, but one that outlives this died without recording its outcome.
 */
const BUILD_LEASE_MS = 30 * 60 * 1000

export type AgentBuildStatus = 'building' | 'succeeded' | 'failed'

/**
 * While the schedule is on the deployed workflow sends real results, so test runs, deploys of an
 * untested draft, and rebuilds all wait until it is off.
 */
export const SCHEDULE_ON_MESSAGE =
  'Turn the schedule off first. While it is on, runs send results to their recipients.'

/** The recorded status, with a `building` row whose lease ran out read as failed. */
export function effectiveBuildStatus(
  row: { buildStatus: AgentBuildStatus | null; buildStartedAt: Date | null },
  now = new Date()
): AgentBuildStatus | null {
  if (
    row.buildStatus === 'building' &&
    (!row.buildStartedAt || now.getTime() - row.buildStartedAt.getTime() > BUILD_LEASE_MS)
  ) {
    return 'failed'
  }
  return row.buildStatus
}

/** True when `step` sends the user back to the workflow or earlier. */
export function isWorkflowStale(step: AgentBuilderStaleStep | null): boolean {
  return step !== null && staleStepNumber(step) <= staleStepNumber('workflow')
}

/**
 * Why the agent's workflow must not be deployed or tested right now, or null when it may be.
 * `buildStatus` is the effective status. A deploy publishes the canvas, so it waits for a
 * finished, current build; a test run while the schedule is on would send a real result.
 */
export function runBlockedReason(row: {
  buildStatus: AgentBuildStatus | null
  staleFromStep: AgentBuilderStaleStep | null
  scheduleEnabled: boolean
}): { code: 'conflict'; message: string } | null {
  if (row.buildStatus === 'building') {
    return { code: 'conflict', message: 'The workflow is still being built.' }
  }
  if (row.buildStatus === 'failed') {
    return {
      code: 'conflict',
      message: 'The last workflow build did not finish. Retry it before deploying.',
    }
  }
  if (row.staleFromStep && isWorkflowStale(row.staleFromStep)) {
    return { code: 'conflict', message: staleStepMessage(row.staleFromStep) }
  }
  if (row.scheduleEnabled) {
    return { code: 'conflict', message: SCHEDULE_ON_MESSAGE }
  }
  return null
}
