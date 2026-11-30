/**
 * Runs the core Arena unit tests under v8 and then the uncovered-line ratchet.
 *
 * The summary stays in apps/sim/coverage-arena-core and is not committed.
 * scripts/arena-diff-cover-baseline.json is the committed ceiling.
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { ARENA_CORE_COVERAGE_FILES, ARENA_FAILURE_MODES } from './arena-failure-modes'
import { localBin } from './local-bin'

const ROOT = path.resolve(import.meta.dir, '..')
const APP = path.join(ROOT, 'apps/sim')

const testFiles = [...new Set(ARENA_FAILURE_MODES.map((mode) => mode.testFile))].map((file) =>
  path.relative(APP, path.join(ROOT, file))
)

const args = [
  'run',
  '--coverage',
  '--coverage.provider=v8',
  '--coverage.reporter=json-summary',
  '--coverage.reportsDirectory=coverage-arena-core',
  ...ARENA_CORE_COVERAGE_FILES.map(
    (file) => `--coverage.include=${path.relative(APP, path.join(ROOT, file))}`
  ),
  ...testFiles,
]

const vitest = spawnSync(localBin('vitest'), args, { cwd: APP, stdio: 'inherit' })
if (vitest.status !== 0) process.exit(vitest.status ?? 1)

const check = spawnSync(process.execPath, ['scripts/check-arena-diff-cover.ts'], {
  cwd: ROOT,
  stdio: 'inherit',
})
process.exit(check.status ?? 1)
