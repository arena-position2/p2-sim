/**
 * @vitest-environment node
 *
 * Failure modes under test:
 * - missing required args → rejected before file APIs
 * - no workspace → denied
 * - unsupported namespaces (agent/, workflows/, …) → empty/note, not Tool not found
 * - glob / read happy path over workspace files (regression: must not 404)
 * - read without secret-trace registry → provenance unavailable (Cloud parity)
 * - executor early intercept for glob/grep/read
 * - read of an image upload returns the image to the model only (never inside `output`)
 * - read of a non-image upload never touches the image reader
 * - oversized/unpreparable image upload → text explanation, no image part
 * - images per turn are capped, including parallel reads on `{ ...toolCtx }` copies
 * - an image that is not attached (missing, unreadable, thrown) does not spend a slot
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { executeCopilotFileUseCase, listChatUploads, readChatUpload } = vi.hoisted(() => ({
  executeCopilotFileUseCase: vi.fn(),
  listChatUploads: vi.fn(),
  readChatUpload: vi.fn(),
}))

vi.mock('@/lib/mothership/application/execute-file-use-case', () => ({
  executeCopilotFileUseCase,
}))
vi.mock('@/lib/mothership/tools/handlers/upload-file-reader', () => ({
  listChatUploads,
  readChatUpload,
}))

import { encodeVfsSegment } from '@/lib/vfs/path'
import { createIncompleteResolvedSecretTraceRegistry } from '@/executor/utils/resolved-secret-trace-registry'
import {
  executeLocalCopilotTool,
  type ToolExecutionContext,
} from '@/local-copilot/lib/tools/executor'
import {
  createCopilotModelImageBudget,
  MAX_MODEL_IMAGES_PER_TURN,
} from '@/local-copilot/lib/tools/model-image-budget'
import { executeLocalVfsTool } from '@/local-copilot/lib/tools/vfs-read-tools'
import type { LocalCopilotStructuredContext } from '@/local-copilot/lib/types'

const workspaceId = 'workspace-1'
const userId = 'user-1'

function toolCtx(overrides?: Partial<ToolExecutionContext>): ToolExecutionContext {
  const structuredContext: LocalCopilotStructuredContext = {
    workspace: { id: workspaceId, name: 'Workspace', environment: 'self_hosted' },
    connectedIntegrations: [],
    envVariables: [],
    hostedKeysAvailable: false,
    execution: {
      lastRunStatus: 'unknown',
      logs: [],
      failedBlockId: null,
      error: null,
    },
    availableIntegrations: [],
    availableBlocks: [],
  }
  return {
    userId,
    workspaceId,
    userPermission: 'admin',
    structuredContext,
    resolvedSecretTraceRegistry: createIncompleteResolvedSecretTraceRegistry({
      userId,
      workspaceId,
    }),
    ...overrides,
  }
}

function mockWorkspaceFiles(files: Array<{ name: string; folderPath?: string | null }>): void {
  executeCopilotFileUseCase.mockImplementation(async (_ctx, _useCase, input: unknown) => {
    const record = input as Record<string, unknown>
    if (record.scope === 'active') {
      return {
        files: files.map((file) => ({
          id: `file-${file.name}`,
          name: file.name,
          folderPath: file.folderPath ?? null,
        })),
      }
    }
    if (typeof record.reference === 'string') {
      const reference = record.reference
      const leaf = reference.split('/').pop() ?? reference
      return {
        text: `content-of-${leaf}\nsecond-line`,
        truncated: false,
        degraded: false,
        degradedReason: null,
        byteCount: 20,
        file: { id: 'f1', name: leaf },
      }
    }
    throw new Error(`Unexpected executeCopilotFileUseCase input: ${JSON.stringify(input)}`)
  })
}

describe('executeLocalVfsTool', () => {
  beforeEach(() => {
    executeCopilotFileUseCase.mockReset()
    listChatUploads.mockReset()
    listChatUploads.mockResolvedValue([])
  })

  it('rejects glob without pattern before listing files', async () => {
    const result = await executeLocalVfsTool('glob', {}, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/pattern/i)
    expect(executeCopilotFileUseCase).not.toHaveBeenCalled()
  })

  it('rejects read without path before reading files', async () => {
    const result = await executeLocalVfsTool('read', {}, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/path/i)
    expect(executeCopilotFileUseCase).not.toHaveBeenCalled()
  })

  it('denies when workspace context is missing', async () => {
    const result = await executeLocalVfsTool(
      'glob',
      { pattern: 'files/**' },
      toolCtx({ workspaceId: '' })
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/workspace/i)
  })

  it('returns an empty glob with guidance for agent/ MCP paths', async () => {
    const result = await executeLocalVfsTool('glob', { pattern: 'agent/mcp*' }, toolCtx())
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({
      files: [],
      note: expect.stringMatching(/manage_mcp_connection/i),
    })
    expect(executeCopilotFileUseCase).not.toHaveBeenCalled()
  })

  it('globs workspace files under files/', async () => {
    mockWorkspaceFiles([{ name: 'page.html' }, { name: 'data.csv', folderPath: 'Reports' }])

    const result = await executeLocalVfsTool('glob', { pattern: 'files/**/*.html' }, toolCtx())
    expect(result.success).toBe(true)
    expect(result.output).toEqual({
      files: expect.arrayContaining(['files/page.html']),
    })
    expect((result.output as { files: string[] }).files).not.toContain('files/Reports/data.csv')
  })

  it('reads a files/ path with offset/limit windowing', async () => {
    mockWorkspaceFiles([{ name: 'page.html' }])

    const result = await executeLocalVfsTool(
      'read',
      { path: 'files/page.html/content', offset: 1, limit: 1 },
      toolCtx()
    )
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({
      content: 'second-line',
      totalLines: 2,
    })
  })

  it('rejects read of unsupported namespaces', async () => {
    const result = await executeLocalVfsTool('read', { path: 'workflows/abc' }, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/files\/ and uploads\//i)
  })

  it('refuses read when file delivery provenance cannot be observed', async () => {
    mockWorkspaceFiles([{ name: 'notes.md' }])

    const result = await executeLocalVfsTool(
      'read',
      { path: 'files/notes.md' },
      toolCtx({ resolvedSecretTraceRegistry: undefined })
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/File read provenance is unavailable/i)
    expect(executeCopilotFileUseCase).not.toHaveBeenCalled()
  })
})

describe('read of chat upload images', () => {
  const IMAGE_BASE64 = 'aW1hZ2UtYnl0ZXM='

  beforeEach(() => {
    executeCopilotFileUseCase.mockReset()
    listChatUploads.mockReset()
    readChatUpload.mockReset()
    listChatUploads.mockResolvedValue([])
  })

  it('returns the image as a model-only part, never inside the tool output', async () => {
    readChatUpload.mockResolvedValue({
      content: 'Image: shot.png (1.0KB, image/png)',
      totalLines: 1,
      attachment: {
        type: 'image',
        name: 'shot.png',
        source: { type: 'base64', media_type: 'image/png', data: IMAGE_BASE64 },
      },
    })

    const result = await executeLocalVfsTool(
      'read',
      { path: 'uploads/shot.png' },
      toolCtx({ chatId: 'chat-1' })
    )

    expect(readChatUpload).toHaveBeenCalledWith('shot.png', 'chat-1')
    expect(result.success).toBe(true)
    expect(result.modelImages).toEqual([
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: IMAGE_BASE64 } },
    ])
    expect(JSON.stringify(result.output)).not.toContain(IMAGE_BASE64)
    expect(executeCopilotFileUseCase).not.toHaveBeenCalled()
  })

  it('decodes percent-encoded upload names before looking the image up', async () => {
    readChatUpload.mockResolvedValue(null)
    await executeLocalVfsTool(
      'read',
      { path: `uploads/${encodeVfsSegment('Screen Shot 1.png')}` },
      toolCtx({ chatId: 'chat-1' })
    )

    expect(readChatUpload).toHaveBeenCalledWith('Screen Shot 1.png', 'chat-1')
  })

  it('does not use the image reader for non-image uploads', async () => {
    mockWorkspaceFiles([])
    const result = await executeLocalVfsTool(
      'read',
      { path: 'uploads/report.pdf' },
      toolCtx({ chatId: 'chat-1' })
    )

    expect(readChatUpload).not.toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(result.modelImages).toBeUndefined()
  })

  it('explains an unpreparable image in text without attaching anything', async () => {
    readChatUpload.mockResolvedValue({
      content: '[Image "huge.png" could not be prepared for vision]',
      totalLines: 1,
    })

    const result = await executeLocalVfsTool(
      'read',
      { path: 'uploads/huge.png' },
      toolCtx({ chatId: 'chat-1' })
    )

    expect(result.success).toBe(true)
    expect(result.modelImages).toBeUndefined()
    expect(result.output).toMatchObject({ content: expect.stringContaining('huge.png') })
  })

  describe('per-turn image cap', () => {
    function imageResult(name: string) {
      return {
        content: `Image: ${name}`,
        totalLines: 1,
        attachment: {
          type: 'image',
          name,
          source: { type: 'base64', media_type: 'image/png', data: IMAGE_BASE64 },
        },
      }
    }

    it('attaches at most MAX_MODEL_IMAGES_PER_TURN images, then explains in text', async () => {
      readChatUpload.mockImplementation(async (name: string) => imageResult(name))
      const ctx = toolCtx({ chatId: 'chat-1' })

      const results = []
      for (let i = 1; i <= MAX_MODEL_IMAGES_PER_TURN + 2; i++) {
        results.push(await executeLocalVfsTool('read', { path: `uploads/shot-${i}.png` }, ctx))
      }

      const attached = results.filter((result) => result.modelImages?.length)
      expect(attached).toHaveLength(MAX_MODEL_IMAGES_PER_TURN)
      const refused = results.slice(MAX_MODEL_IMAGES_PER_TURN)
      for (const result of refused) {
        expect(result.success).toBe(true)
        expect(result.modelImages).toBeUndefined()
        expect(result.output).toMatchObject({
          content: expect.stringMatching(/Image limit reached/),
        })
      }
      expect(readChatUpload).toHaveBeenCalledTimes(MAX_MODEL_IMAGES_PER_TURN)
    })

    it('shares one budget across parallel reads on ctx copies', async () => {
      readChatUpload.mockImplementation(async (name: string) => imageResult(name))
      const ctx = toolCtx({ chatId: 'chat-1', modelImageBudget: createCopilotModelImageBudget() })

      const results = await Promise.all(
        Array.from({ length: 6 }, (_, i) =>
          executeLocalVfsTool('read', { path: `uploads/p-${i}.png` }, { ...ctx })
        )
      )

      expect(results.filter((result) => result.modelImages?.length)).toHaveLength(
        MAX_MODEL_IMAGES_PER_TURN
      )
    })

    it('does not spend a slot on an image that could not be attached', async () => {
      readChatUpload.mockImplementation(async (name: string) =>
        name.startsWith('bad') ? null : imageResult(name)
      )
      const ctx = toolCtx({ chatId: 'chat-1' })

      for (let i = 0; i < MAX_MODEL_IMAGES_PER_TURN + 2; i++) {
        await executeLocalVfsTool('read', { path: `uploads/bad-${i}.png` }, ctx)
      }
      const ok = await executeLocalVfsTool('read', { path: 'uploads/good.png' }, ctx)

      expect(ok.modelImages).toHaveLength(1)
    })

    it('does not spend a slot when the image reader throws', async () => {
      readChatUpload.mockRejectedValueOnce(new Error('storage down'))
      readChatUpload.mockImplementation(async (name: string) => imageResult(name))
      const ctx = toolCtx({ chatId: 'chat-1' })

      const failed = await executeLocalVfsTool('read', { path: 'uploads/a.png' }, ctx)
      expect(failed.success).toBe(false)
      expect(ctx.modelImageBudget?.remaining).toBe(MAX_MODEL_IMAGES_PER_TURN)
    })

    it('leaves the budget alone for non-image reads', async () => {
      mockWorkspaceFiles([])
      const ctx = toolCtx({ chatId: 'chat-1' })
      await executeLocalVfsTool('read', { path: 'uploads/report.pdf' }, ctx)
      expect(ctx.modelImageBudget).toBeUndefined()
    })
  })

  it('carries the image through the executor without leaking it into the result', async () => {
    readChatUpload.mockResolvedValue({
      content: 'Image: shot.png (1.0KB, image/png)',
      totalLines: 1,
      attachment: {
        type: 'image',
        source: { type: 'base64', media_type: 'image/png', data: IMAGE_BASE64 },
      },
    })

    const result = await executeLocalCopilotTool(
      'read',
      { path: 'uploads/shot.png' },
      toolCtx({ chatId: 'chat-1' })
    )

    expect(result.success).toBe(true)
    expect(result.modelImages).toHaveLength(1)
    expect(JSON.stringify(result.result)).not.toContain(IMAGE_BASE64)
  })
})

describe('executeLocalCopilotTool(glob/grep/read)', () => {
  beforeEach(() => {
    executeCopilotFileUseCase.mockReset()
    listChatUploads.mockReset()
    listChatUploads.mockResolvedValue([])
    mockWorkspaceFiles([{ name: 'notes.md' }])
  })

  it('executes glob locally instead of mothership Tool not found', async () => {
    const result = await executeLocalCopilotTool('glob', { pattern: 'files/**' }, toolCtx())
    expect(result.success).toBe(true)
    expect(result.toolName).toBe('glob')
    expect(result.result).toMatchObject({
      files: expect.arrayContaining(['files/notes.md']),
    })
    expect(result.error).toBeUndefined()
  })

  it('executes read locally and remembers the path', async () => {
    const ctx = toolCtx()
    const result = await executeLocalCopilotTool('read', { path: 'files/notes.md' }, ctx)
    expect(result.success).toBe(true)
    expect(result.toolName).toBe('read')
    expect(result.result).toMatchObject({
      content: expect.stringContaining('content-of-notes.md'),
    })
    expect(ctx.readVfsPaths?.has('files/notes.md')).toBe(true)
  })
})
