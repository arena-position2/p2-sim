import { createLogger } from '@sim/logger'
import type { JsonRepair } from './parseLoose'

const logger = createLogger('AppBuilderStreamJson')

/** Run a parser or derivation and return `fallback` if it throws, so bad data degrades instead of crashing the page. */
export function safe<T>(fn: () => T, fallback: T, label = 'stream-json'): T {
  try {
    return fn()
  } catch (error) {
    logger.error('Recovered from a parse failure', { label, error })
    return fallback
  }
}

const REPAIR_COPY: Record<JsonRepair, string> = {
  fences: 'removed code fences around the data',
  embedded: 'ignored text around the data',
  decoded: 'unpacked data that was sent as text',
  'control-chars': 'fixed line breaks inside text values',
  'trailing-commas': 'fixed stray commas',
  'trailing-text': 'ignored extra characters after the data',
  'smart-quotes': 'fixed curly quotes',
  'closed-truncated': 'closed data that was cut off',
  'skipped-invalid': 'skipped a part that could not be read',
}

/** Repairs that change what the user sees: content may be missing, not only reformatted. */
const LOSSY_REPAIRS = new Set<JsonRepair>(['closed-truncated', 'skipped-invalid', 'trailing-text'])

export function describeRepairs(repairs: readonly JsonRepair[]): string[] {
  return [...new Set(repairs)].map((repair) => REPAIR_COPY[repair])
}

export function hasLossyRepair(repairs: readonly JsonRepair[]): boolean {
  return repairs.some((repair) => LOSSY_REPAIRS.has(repair))
}
