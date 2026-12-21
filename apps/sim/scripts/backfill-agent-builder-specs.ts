#!/usr/bin/env bun

import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { db } from '@sim/db'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sql } from 'drizzle-orm'
import {
  backfillAgentSpec,
  listSpecBackfillCandidates,
  type SpecBackfillOutcome,
} from '@/lib/agent-builder/backfill'

/**
 * Writes a spec for every agent built before specs existed (a PRD on file, no spec), from its
 * PRD and saved runs, one agent at a time. Nothing is recompiled. Agents whose spec cannot be
 * written are reopened at the PRD step for review; the report lists every outcome.
 *
 * From apps/sim, against the app's DATABASE_URL, storage, and model keys:
 *   bun run scripts/backfill-agent-builder-specs.ts --dry-run --report /tmp/backfill.json
 *   bun run scripts/backfill-agent-builder-specs.ts --database simstudio --report /tmp/backfill.json
 *
 * A write run needs --database naming the connected database. Exit 0 when every agent was
 * backfilled, 2 when any needs review, was skipped, or failed, 1 when the run itself failed.
 */
const logger = createLogger('AgentSpecBackfillScript', { enabled: true, logLevel: 'INFO' })
const DEFAULT_LIMIT = 25
const MAX_LIMIT = 500

function readLimit(value: string | undefined): number {
  const limit = value === undefined ? DEFAULT_LIMIT : Number(value)
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new Error(`--limit must be an integer between 1 and ${MAX_LIMIT}`)
  }
  return limit
}

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      'dry-run': { type: 'boolean', default: false },
      workspace: { type: 'string' },
      limit: { type: 'string' },
      report: { type: 'string' },
      database: { type: 'string' },
    },
  })
  if (!values.report) throw new Error('--report PATH is required')
  const reportPath = resolve(values.report)
  const dryRun = values['dry-run']
  const limit = readLimit(values.limit)

  const [connected] = await db.execute<{ name: string }>(sql`select current_database() as name`)
  const databaseName = connected?.name ?? ''
  if (!dryRun && values.database !== databaseName) {
    throw new Error(`Write runs need --database ${databaseName} to confirm the connected database`)
  }

  const startedAt = new Date().toISOString()
  const candidates = await listSpecBackfillCandidates({ workspaceId: values.workspace, limit })
  logger.info('Agent spec backfill started', {
    database: databaseName,
    dryRun,
    candidates: candidates.length,
    workspaceId: values.workspace ?? null,
  })

  const outcomes: SpecBackfillOutcome[] = []
  const writeReport = async (status: 'running' | 'complete') => {
    const counts = {
      backfilled: outcomes.filter((item) => item.status === 'backfilled').length,
      needsReview: outcomes.filter((item) => item.status === 'needs_review').length,
      skipped: outcomes.filter((item) => item.status === 'skipped').length,
      failed: outcomes.filter((item) => item.status === 'failed').length,
    }
    const report = {
      startedAt,
      updatedAt: new Date().toISOString(),
      status,
      database: databaseName,
      dryRun,
      workspaceId: values.workspace ?? null,
      candidates: candidates.length,
      counts,
      outcomes,
    }
    await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`)
    return counts
  }

  for (const candidate of candidates) {
    const outcome = await backfillAgentSpec(candidate, { dryRun })
    outcomes.push(outcome)
    logger.info('Agent processed', {
      agentId: outcome.agentId,
      status: outcome.status,
      ...(outcome.status === 'needs_review' ? { reason: outcome.reason } : {}),
    })
    await writeReport('running')
  }
  const counts = await writeReport('complete')
  logger.info('Agent spec backfill finished', { ...counts, reportPath })
  if (counts.needsReview + counts.skipped + counts.failed > 0) process.exitCode = 2
}

try {
  await main()
} catch (error) {
  logger.error('Agent spec backfill run failed', { error: getErrorMessage(error) })
  process.exitCode = 1
} finally {
  await db.$client.end({ timeout: 5 })
}
