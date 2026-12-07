/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { formatBuildErrorsSummary } from '@/lib/development/format-generated-app-build-errors'

describe('formatBuildErrorsSummary', () => {
  it('reports structure issues instead of a raw build log', () => {
    const summary = formatBuildErrorsSummary(
      'error TS2322: Type string is not assignable to type number.',
      ['Missing file for import @/components/missing']
    )
    expect(summary).toBe('Missing file for import @/components/missing')
    expect(summary).not.toContain('TS2322')
  })

  it('extracts TypeScript errors from a noisy build log', () => {
    const log = [
      'npm warn deprecated something',
      'app/page.tsx:12:5 - error TS2322: Type string is not assignable to type number.',
      'info  Compiled with warnings',
    ].join('\n')
    expect(formatBuildErrorsSummary(log)).toBe(
      'app/page.tsx:12:5 - error TS2322: Type string is not assignable to type number.'
    )
  })
})
