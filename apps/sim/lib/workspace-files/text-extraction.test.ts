/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { parseWorkspaceFileText } from '@/lib/workspace-files/text-extraction'

const HTML_DOCUMENT = [
  '<!DOCTYPE html>',
  '<html><head><style>.card{max-width:1350px}</style></head>',
  '<body><div class="card"><table><tr><th>Player</th></tr></table></div>',
  '<script>const players = []</script></body></html>',
].join('\n')

describe('parseWorkspaceFileText', () => {
  it('keeps markup intact for a .txt read of a full HTML document when textMode is literal', async () => {
    const result = await parseWorkspaceFileText(Buffer.from(HTML_DOCUMENT), 'txt', {
      maxTextBytes: 1024 * 1024,
      textMode: 'literal',
    })

    expect(result.content).toContain('<div class="card">')
    expect(result.content).toContain('<script>const players = []</script>')
    expect(result.content).toContain('.card{max-width:1350px}')
  })
})
