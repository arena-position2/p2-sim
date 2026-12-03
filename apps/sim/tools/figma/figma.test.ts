import { describe, expect, it } from 'vitest'
import { evaluateSubBlockCondition } from '@/lib/workflows/subblocks/visibility'
import { FigmaBlock } from '@/blocks/blocks/figma'
import { getFileTool } from '@/tools/figma/get_file'
import { getFileImagesTool } from '@/tools/figma/get_file_images'
import { getFileNodesTool } from '@/tools/figma/get_file_nodes'
import {
  buildFigmaOutline,
  normalizeNodeIds,
  parseFigmaUrl,
  resolveFigmaTarget,
} from '@/tools/figma/utils'

/**
 * Calls a declarative `url` builder with the untyped shape a tool really receives: block inputs
 * and LLM tool calls both deliver values as text.
 */
function builtUrl(tool: { request: { url: unknown } }, params: Record<string, unknown>): string {
  const build = tool.request.url as (params: Record<string, unknown>) => string
  return build(params)
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 })
}

function isRequired(fieldId: string, values: Record<string, unknown>): boolean {
  const field = FigmaBlock.subBlocks.find((subBlock) => subBlock.id === fieldId)
  if (!field || typeof field.required !== 'function') {
    throw new Error(`${fieldId} does not define a dynamic required condition`)
  }
  return evaluateSubBlockCondition(field.required, values)
}

describe('parseFigmaUrl', () => {
  it.each([
    ['https://www.figma.com/file/AbC123xyz/My-File', 'AbC123xyz'],
    ['https://www.figma.com/design/AbC123xyz/My-Design?t=abc-1', 'AbC123xyz'],
    ['https://www.figma.com/proto/AbC123xyz/Flow?starting-point-node-id=1-2', 'AbC123xyz'],
    ['https://figma.com/board/AbC123xyz/Brainstorm', 'AbC123xyz'],
    ['  www.figma.com/design/AbC123xyz/No-Scheme  ', 'AbC123xyz'],
  ])('reads the file key from %s', (url, fileKey) => {
    expect(parseFigmaUrl(url)).toEqual({ fileKey })
  })

  it('converts the link node-id to API form', () => {
    expect(parseFigmaUrl('https://www.figma.com/design/AbC123xyz/App?node-id=12-345&t=x')).toEqual({
      fileKey: 'AbC123xyz',
      nodeId: '12:345',
    })
    expect(parseFigmaUrl('https://www.figma.com/file/AbC123xyz/App?node-id=12%3A345')).toEqual({
      fileKey: 'AbC123xyz',
      nodeId: '12:345',
    })
  })

  it('uses the branch key for a branch link', () => {
    expect(
      parseFigmaUrl('https://www.figma.com/design/MainKey111/branch/BranchKey222/App?node-id=1-2')
    ).toEqual({ fileKey: 'BranchKey222', nodeId: '1:2' })
  })

  it.each([
    '',
    'not a url',
    'https://example.com/design/AbC123xyz/App',
    'https://notfigma.com/design/AbC123xyz/App',
    'https://www.figma.com/community/file/1234567890',
    'https://www.figma.com/design/',
    'https://www.figma.com/files/recent',
  ])('rejects %j', (url) => {
    expect(() => parseFigmaUrl(url)).toThrow('Invalid Figma URL')
  })
})

describe('normalizeNodeIds', () => {
  it('accepts arrays and comma-separated strings in either ID form', () => {
    expect(normalizeNodeIds('1:2, 3-4 ,,')).toEqual(['1:2', '3:4'])
    expect(normalizeNodeIds(['5:6', ' 7-8 '])).toEqual(['5:6', '7:8'])
    expect(normalizeNodeIds(undefined)).toEqual([])
    expect(normalizeNodeIds('')).toEqual([])
  })
})

describe('resolveFigmaTarget', () => {
  it('takes the file and node from the link', () => {
    expect(
      resolveFigmaTarget({ figmaUrl: 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2' })
    ).toEqual({ fileKey: 'AbC123xyz', ids: ['1:2'], fromUrl: true })
  })

  it('lets explicit node IDs override the node in the link', () => {
    expect(
      resolveFigmaTarget({
        figmaUrl: 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2',
        ids: '9:9,8:8',
      }).ids
    ).toEqual(['9:9', '8:8'])
  })

  it('prefers the link over a file key left in the block', () => {
    expect(
      resolveFigmaTarget({
        figmaUrl: 'https://www.figma.com/design/FromLink1/App',
        fileKey: 'StaleKey9',
      }).fileKey
    ).toBe('FromLink1')
  })

  it('accepts a link pasted into the file key field', () => {
    expect(
      resolveFigmaTarget({ fileKey: 'https://www.figma.com/file/AbC123xyz/App?node-id=3-4' })
    ).toEqual({ fileKey: 'AbC123xyz', ids: ['3:4'], fromUrl: true })
  })

  it('keeps plain file keys working', () => {
    expect(resolveFigmaTarget({ fileKey: ' AbC123xyz ', ids: ['1:2'] })).toEqual({
      fileKey: 'AbC123xyz',
      ids: ['1:2'],
      fromUrl: false,
    })
  })

  it('requires a link or a file key', () => {
    expect(() => resolveFigmaTarget({ figmaUrl: '  ', fileKey: '' })).toThrow(
      'A Figma URL or file key is required'
    )
  })

  it('rejects a link that is not a Figma file', () => {
    expect(() => resolveFigmaTarget({ figmaUrl: 'https://example.com/page' })).toThrow(
      'Invalid Figma URL'
    )
  })
})

describe('Figma request URLs', () => {
  const link = 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2'

  it('get_file_nodes fetches the node the link points at', () => {
    expect(builtUrl(getFileNodesTool, { figmaUrl: link })).toBe(
      'https://api.figma.com/v1/files/AbC123xyz/nodes?ids=1%3A2'
    )
  })

  it('get_file_nodes falls back to the whole file for a link without a node-id', () => {
    expect(
      builtUrl(getFileNodesTool, { figmaUrl: 'https://www.figma.com/design/AbC123xyz/App' })
    ).toBe('https://api.figma.com/v1/files/AbC123xyz')
  })

  it('get_file_nodes still accepts a file key with node IDs', () => {
    expect(builtUrl(getFileNodesTool, { fileKey: 'AbC123xyz', ids: '1:2,3:4', depth: 2 })).toBe(
      'https://api.figma.com/v1/files/AbC123xyz/nodes?ids=1%3A2%2C3%3A4&depth=2'
    )
  })

  it('get_file_nodes requires node IDs when only a file key is given', () => {
    expect(() => builtUrl(getFileNodesTool, { fileKey: 'AbC123xyz' })).toThrow(
      'Node IDs are required'
    )
  })

  it('get_file returns the whole file even when the link points at a node', () => {
    expect(builtUrl(getFileTool, { figmaUrl: link })).toBe(
      'https://api.figma.com/v1/files/AbC123xyz'
    )
    expect(builtUrl(getFileTool, { fileKey: 'AbC123xyz', ids: ['1:2'] })).toBe(
      'https://api.figma.com/v1/files/AbC123xyz?ids=1%3A2'
    )
  })

  it('get_file_images exports the node the link points at', () => {
    const url = new URL(builtUrl(getFileImagesTool, { figmaUrl: link, format: 'svg' }))
    expect(url.pathname).toBe('/v1/images/AbC123xyz')
    expect(url.searchParams.get('ids')).toBe('1:2')
    expect(url.searchParams.get('format')).toBe('svg')
  })

  it('get_file_images requires a node to export', () => {
    expect(() =>
      builtUrl(getFileImagesTool, { figmaUrl: 'https://www.figma.com/design/AbC123xyz/App' })
    ).toThrow('Node IDs are required to export images')
  })
})

const loginFrame = {
  id: '1:2',
  name: 'Login',
  type: 'FRAME',
  absoluteBoundingBox: { x: 0, y: 0, width: 375, height: 812 },
  fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 1 } }],
  layoutMode: 'VERTICAL',
  children: [
    {
      id: '1:3',
      name: 'Title',
      type: 'TEXT',
      absoluteBoundingBox: { x: 16, y: 40, width: 120, height: 24.4 },
      characters: 'Sign in\nto continue',
      style: { fontFamily: 'Inter', fontSize: 14, fontWeight: 600, lineHeightPx: 20 },
      fills: [{ type: 'SOLID', color: { r: 0.4, g: 0.4, b: 0.4, a: 1 }, opacity: 0.5 }],
    },
    {
      id: '1:4',
      name: 'Hidden helper',
      type: 'TEXT',
      visible: false,
      characters: 'should not appear',
    },
    {
      id: '1:5',
      name: 'Button',
      type: 'INSTANCE',
      absoluteBoundingBox: { x: 16, y: 100, width: 343, height: 32 },
      componentProperties: { State: { type: 'VARIANT', value: 'Disabled' } },
      strokes: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0, a: 1 } }],
      strokeWeight: 1,
      children: [{ id: '1:6', name: 'Label', type: 'TEXT', characters: 'Continue' }],
    },
  ],
}

describe('buildFigmaOutline', () => {
  it('describes each visible layer with the details a design review needs', () => {
    const outline = buildFigmaOutline([loginFrame])

    expect(outline.text.split('\n')).toEqual([
      '- FRAME "Login" [1:2] 375x812 | fill #FFFFFF | auto-layout vertical',
      '  - TEXT "Title" [1:3] 120x24 | text "Sign in to continue" | font Inter 14px weight 600 line-height 20px | fill #666666 50%',
      '  - INSTANCE "Button" [1:5] 343x32 | stroke #000000 1px | props State=Disabled',
      '    - TEXT "Label" [1:6] | text "Continue"',
    ])
    expect(outline.totalLayers).toBe(4)
    expect(outline.shownLayers).toBe(4)
  })

  it('cuts whole levels to fit the budget and marks what was left out', () => {
    const outline = buildFigmaOutline([loginFrame], 310)

    expect(outline.text.split('\n')).toEqual([
      '- FRAME "Login" [1:2] 375x812 | fill #FFFFFF | auto-layout vertical',
      '  - TEXT "Title" [1:3] 120x24 | text "Sign in to continue" | font Inter 14px weight 600 line-height 20px | fill #666666 50%',
      '  - INSTANCE "Button" [1:5] 343x32 | stroke #000000 1px | props State=Disabled | +1 nested layers not shown',
    ])
    expect(outline.totalLayers).toBe(4)
    expect(outline.shownLayers).toBe(3)
  })

  it('never exceeds the budget once more than one layer is shown', () => {
    const wide = {
      id: '0:1',
      name: 'Page',
      type: 'CANVAS',
      children: Array.from({ length: 200 }, (_, index) => ({
        id: `2:${index}`,
        name: `Frame ${index}`,
        type: 'FRAME',
      })),
    }
    const outline = buildFigmaOutline([wide], 1000)

    expect(outline.text.length).toBeLessThanOrEqual(1000)
    expect(outline.shownLayers).toBeLessThan(outline.totalLayers)
  })
})

describe('Figma design responses', () => {
  it('get_file_nodes puts the layer outline in content and keeps raw nodes in metadata', async () => {
    const nodes = { '1:2': { document: loginFrame } }
    const result = await getFileNodesTool.transformResponse?.(
      jsonResponse({ name: 'Mobile App', nodes }),
      { figmaUrl: 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2' }
    )

    expect(result?.success).toBe(true)
    const lines = result?.output.content.split('\n') ?? []
    expect(lines[0]).toBe('Successfully retrieved 1 nodes from Figma file "Mobile App"')
    expect(lines).toContain('- FRAME "Login" [1:2] 375x812 | fill #FFFFFF | auto-layout vertical')
    expect(result?.output.content).not.toContain('should not appear')
    expect(result?.output.metadata).toEqual({ nodes, fileKey: 'AbC123xyz' })
  })

  it('get_file_nodes reports IDs that are missing from the file', async () => {
    const result = await getFileNodesTool.transformResponse?.(
      jsonResponse({ name: 'Mobile App', nodes: { '1:2': { document: loginFrame }, '9:9': null } }),
      { fileKey: 'AbC123xyz', ids: '1:2,9:9' }
    )

    expect(result?.output.content.split('\n').slice(0, 2)).toEqual([
      'Successfully retrieved 1 nodes from Figma file "Mobile App"',
      'Not found: 9:9',
    ])
  })

  it('get_file_nodes fails when none of the nodes exist', async () => {
    await expect(
      getFileNodesTool.transformResponse?.(jsonResponse({ nodes: { '9:9': null } }), {
        fileKey: 'AbC123xyz',
        ids: '9:9',
      })
    ).rejects.toThrow('No matching nodes found in the Figma file: 9:9')
  })

  it('get_file_nodes handles the whole-file fallback response', async () => {
    const document = { id: '0:0', name: 'Document', type: 'DOCUMENT', children: [loginFrame] }
    const result = await getFileNodesTool.transformResponse?.(
      jsonResponse({ name: 'Mobile App', document }),
      { figmaUrl: 'https://www.figma.com/design/AbC123xyz/App' }
    )

    expect(result?.output.metadata.nodes).toEqual({ '0:0': { document } })
    expect(result?.output.content).toContain('  - FRAME "Login" [1:2] 375x812')
  })

  it('get_file outlines the document and reports the file key', async () => {
    const document = { id: '0:0', name: 'Document', type: 'DOCUMENT', children: [loginFrame] }
    const result = await getFileTool.transformResponse?.(
      jsonResponse({ name: 'Mobile App', lastModified: '2026-01-01T00:00:00Z', document }),
      { figmaUrl: 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2' }
    )

    expect(result?.output.content.split('\n')[0]).toBe(
      'Successfully retrieved Figma file "Mobile App"'
    )
    expect(result?.output.content).toContain('- DOCUMENT "Document" [0:0]')
    expect(result?.output.metadata.file.key).toBe('AbC123xyz')
    expect(result?.output.metadata.document).toEqual(document)
  })
})

describe('Figma block URL field', () => {
  const link = 'https://www.figma.com/design/AbC123xyz/App?node-id=1-2'

  it('shows the URL field only for operations that read a file', () => {
    const field = FigmaBlock.subBlocks.find((subBlock) => subBlock.id === 'figmaUrl')
    expect(field?.condition).toEqual({
      field: 'operation',
      value: ['figma_get_file', 'figma_get_file_nodes', 'figma_get_file_images'],
    })
  })

  it('stops requiring File Key and Node IDs once a link is entered', () => {
    for (const operation of ['figma_get_file_nodes', 'figma_get_file_images']) {
      expect(isRequired('fileKey', { operation })).toBe(true)
      expect(isRequired('ids', { operation })).toBe(true)
      expect(isRequired('fileKey', { operation, figmaUrl: link })).toBe(false)
      expect(isRequired('ids', { operation, figmaUrl: link })).toBe(false)
    }
    expect(isRequired('fileKey', { operation: 'figma_get_file' })).toBe(true)
    expect(isRequired('fileKey', { operation: 'figma_get_file', figmaUrl: link })).toBe(false)
  })

  it('still requires File Key for operations that cannot take a link', () => {
    expect(isRequired('fileKey', { operation: 'figma_get_comments', figmaUrl: link })).toBe(true)
    expect(isRequired('fileKey', { operation: 'figma_to_html_ai' })).toBe(true)
  })
})
