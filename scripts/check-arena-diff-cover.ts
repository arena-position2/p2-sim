/**
 * Ratchets uncovered lines in the core Arena slice.
 *
 * Reads the v8 json-summary written by `bun run test:coverage:arena`. A file's
 * uncovered line count may shrink and must not grow. Prompt and type-only
 * files are not in the slice. The check does not run the suite itself.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { ARENA_CORE_COVERAGE_FILES } from './arena-failure-modes'

const ROOT = path.resolve(import.meta.dir, '..')
const SUMMARY = path.join(ROOT, 'apps/sim/coverage-arena-core/coverage-summary.json')
const BASELINE = path.join(ROOT, 'scripts/arena-diff-cover-baseline.json')

interface LineCount {
  total: number
  covered: number
}

interface SummaryFile {
  lines?: LineCount
}

interface Baseline {
  uncovered: Record<string, number>
}

function uncoveredLines(entry: SummaryFile | undefined): number | undefined {
  if (!entry?.lines) return undefined
  return entry.lines.total - entry.lines.covered
}

function repoPath(summaryKey: string): string {
  const marker = '/apps/sim/'
  const index = summaryKey.lastIndexOf(marker)
  if (index === -1) return summaryKey
  return `apps/sim/${summaryKey.slice(index + marker.length)}`
}

function main(): void {
  let summary: Record<string, SummaryFile>
  let baseline: Baseline
  try {
    summary = JSON.parse(readFileSync(SUMMARY, 'utf8')) as Record<string, SummaryFile>
    baseline = JSON.parse(readFileSync(BASELINE, 'utf8')) as Baseline
  } catch (error) {
    console.error(
      'Arena diff coverage needs apps/sim/coverage-arena-core/coverage-summary.json and scripts/arena-diff-cover-baseline.json. Run bun run test:coverage:arena.'
    )
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  }

  const byRepoPath = new Map<string, number>()
  for (const [key, entry] of Object.entries(summary)) {
    if (key === 'total') continue
    const uncovered = uncoveredLines(entry)
    if (uncovered === undefined) continue
    byRepoPath.set(repoPath(key), uncovered)
  }

  const regressions: string[] = []
  for (const file of ARENA_CORE_COVERAGE_FILES) {
    const current = byRepoPath.get(file)
    const allowed = baseline.uncovered[file]
    if (current === undefined) {
      regressions.push(`${file} is missing from the coverage summary`)
      continue
    }
    if (allowed === undefined) {
      regressions.push(`${file} has no baseline uncovered count`)
      continue
    }
    if (current > allowed) {
      regressions.push(`${file} uncovered lines grew ${allowed} -> ${current}`)
    }
  }

  if (regressions.length === 0) {
    console.log('Arena diff coverage: uncovered lines did not grow.')
    return
  }
  console.error('Arena diff coverage regressed.')
  for (const line of regressions) console.error(`  ${line}`)
  process.exit(1)
}

if (import.meta.main) main()
