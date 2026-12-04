/**
 * Fails when a core Arena failure mode has no test titled for that mode.
 *
 * The list is the regression set, not a line-coverage target. Prompt bodies,
 * design guidelines, and type-only modules are intentionally absent.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { missingFailureModes } from './arena-failure-modes'

const ROOT = path.resolve(import.meta.dir, '..')

function readTest(relativePath: string): string | undefined {
  try {
    return readFileSync(path.join(ROOT, relativePath), 'utf8')
  } catch {
    return undefined
  }
}

function main(): void {
  const missing = missingFailureModes(readTest)
  if (missing.length === 0) {
    console.log('Arena failure modes: every listed mode has its test.')
    return
  }
  console.error(`Arena failure modes: ${missing.length} mode(s) have no test.`)
  for (const line of missing) console.error(`  ${line}`)
  process.exit(1)
}

if (import.meta.main) main()
