/**
 * @vitest-environment node
 *
 * Prose document reads stay inline up to the document budget so a long review
 * does not page through 8k windows; markup and encoded blobs keep the small
 * budget that protects the next Claude thinking round.
 */
import { describe, expect, it } from 'vitest'
import { createArtifactStore } from '@/local-copilot/lib/context/artifacts'
import {
  formatToolResultForLlm,
  LOCAL_COPILOT_DOCUMENT_READ_MAX_CHARS,
} from '@/local-copilot/lib/tools/format-tool-result'

const CONTRACT_LINE =
  '7.1 Limitation of Liability. Neither party shall be liable for indirect or consequential damages, except as set out below.'

function proseOfLength(chars: number): string {
  const lines: string[] = []
  let length = 0
  while (length < chars) {
    lines.push(CONTRACT_LINE)
    length += CONTRACT_LINE.length + 1
  }
  return lines.join('\n').slice(0, chars)
}

function formatRead(content: string) {
  const artifactStore = createArtifactStore()
  const formatted = formatToolResultForLlm(
    'read',
    { content, totalLines: content.split('\n').length },
    { artifactStore }
  )
  return { parsed: JSON.parse(formatted) as Record<string, unknown>, artifactStore }
}

describe('document read budget', () => {
  it('keeps a contract-sized prose read inline in full', () => {
    const content = proseOfLength(31_107)

    const { parsed, artifactStore } = formatRead(content)

    expect(parsed.artifactId).toBeUndefined()
    expect(parsed.content).toBe(content)
    expect(artifactStore.artifacts.size).toBe(0)
  })

  it('cuts an oversized prose read at a line break and says where to continue', () => {
    const content = proseOfLength(90_000)

    const { parsed, artifactStore } = formatRead(content)

    expect(artifactStore.artifacts.size).toBe(0)
    const shown = String(parsed.content)
    expect(shown.length).toBeLessThanOrEqual(LOCAL_COPILOT_DOCUMENT_READ_MAX_CHARS)
    expect(content.startsWith(`${shown}\n`)).toBe(true)
    expect(parsed.linesShown).toBe(shown.split('\n').length)
    expect(String(parsed.truncationHint)).toContain(`offset increased by ${parsed.linesShown}`)
  })

  it('still offloads a large copy-heavy HTML read to an artifact', () => {
    const row = '<p>Quarterly revenue grew across all regions this year and margins improved.</p>'
    const content = Array.from({ length: 400 }, () => row).join('\n')

    const { parsed, artifactStore } = formatRead(content)

    expect(typeof parsed.artifactId).toBe('string')
    expect(artifactStore.artifacts.size).toBe(1)
  })

  it('still offloads a large encoded blob to an artifact', () => {
    const content = `data:image/png;base64,${'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB'.repeat(1_000)}`

    const { parsed, artifactStore } = formatRead(content)

    expect(typeof parsed.artifactId).toBe('string')
    expect(artifactStore.artifacts.size).toBe(1)
  })
})
