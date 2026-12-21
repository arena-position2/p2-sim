/**
 * @vitest-environment node
 *
 * Failure modes under test:
 * - missing operation → rejected without table use-case calls
 * - unsupported operation → clear Local message (not "Tool not found")
 * - get_schema without tableId → rejected
 * - spaced display titles on create → sanitized before the use case
 * - a table name passed as tableId → resolved workspace-wide, then scoped to the canonical id
 * - create on a taken name → fails with the existing table's id
 * - list → bounded page of ids and names
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { executeCopilotTableUseCase } = vi.hoisted(() => ({
  executeCopilotTableUseCase: vi.fn(),
}))

vi.mock('@/lib/mothership/application/execute-table-use-case', () => ({
  executeCopilotTableUseCase,
}))

vi.mock('@/lib/mothership/application/execute-workflow-use-case', () => ({
  executeCopilotWorkflowUseCase: vi.fn(),
  messageForCopilotWorkflowError: (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback,
}))

import { TableConflictError } from '@/lib/table/service'
import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'
import {
  executeUserTable,
  prepareUserTableCall,
  resolveLocalTableName,
} from '@/local-copilot/lib/tools/user-table'
import type { LocalCopilotStructuredContext } from '@/local-copilot/lib/types'

const TABLE_ID = 'tbl_6f1c2d3e4a5b46c7d8e9f0a1b2c3d4e5'

function toolCtx(): ToolExecutionContext {
  const structuredContext: LocalCopilotStructuredContext = {
    workspace: { id: 'workspace-1', name: 'Workspace', environment: 'self_hosted' },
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
    userId: 'user-1',
    workspaceId: 'workspace-1',
    userPermission: 'admin',
    structuredContext,
    activeToolCallId: 'tool-1',
  }
}

describe('executeUserTable', () => {
  beforeEach(() => {
    executeCopilotTableUseCase.mockReset()
  })

  it('rejects a missing operation', async () => {
    const result = await executeUserTable({ args: { tableId: TABLE_ID } }, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/operation/i)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('rejects unsupported operations with a Local message', async () => {
    const result = await executeUserTable(
      { operation: 'add_enrichment', args: { tableId: TABLE_ID } },
      toolCtx()
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/not available in Arena Local Copilot/i)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('sanitizes spaced table names on create', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: TABLE_ID,
        name: 'CASA_Onboarding_Questionnaire',
        description: 'title',
        workspaceId: 'workspace-1',
        schema: { columns: [{ name: 'Answer', type: 'string' }] },
      },
      folderPath: '/',
    })

    const result = await executeUserTable(
      {
        operation: 'create',
        args: {
          name: 'CASA Onboarding Questionnaire',
          description: 'Arena CASA questionnaire',
          schema: { columns: [{ name: 'Answer', type: 'string' }] },
        },
      },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(executeCopilotTableUseCase).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ name: 'CASA_Onboarding_Questionnaire' })
    )
    expect(result.result).toMatchObject({
      success: true,
      data: expect.objectContaining({
        requestedName: 'CASA Onboarding Questionnaire',
        sanitizedName: 'CASA_Onboarding_Questionnaire',
      }),
    })
  })

  it('leaves already-valid table names unchanged', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: 'tbl_22222222222222222222222222222222',
        name: 'casa_onboarding_questionnaire',
        description: null,
        workspaceId: 'workspace-1',
        schema: { columns: [] },
      },
      folderPath: '/',
    })

    const result = await executeUserTable(
      { operation: 'create', args: { name: 'casa_onboarding_questionnaire' } },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(executeCopilotTableUseCase).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ name: 'casa_onboarding_questionnaire' })
    )
    const data = (result.result as { data?: Record<string, unknown> }).data
    expect(data?.requestedName).toBeUndefined()
  })

  it('rejects get_schema without tableId', async () => {
    const result = await executeUserTable({ operation: 'get_schema', args: {} }, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/tableId/i)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('loads schema through the table use case', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: TABLE_ID,
        name: 'Scrapes',
        description: null,
        workspaceId: 'workspace-1',
        schema: { columns: [{ name: 'title', type: 'string' }] },
      },
      folderPath: '/',
    })

    const result = await executeUserTable(
      { operation: 'get_schema', args: { tableId: TABLE_ID } },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(result.result).toMatchObject({
      success: true,
      data: {
        table: expect.objectContaining({ id: TABLE_ID, name: 'Scrapes' }),
      },
    })
  })

  it('rewrites table_insert_row onto user_table insert_row with a flat row payload', () => {
    expect(
      prepareUserTableCall('table_insert_row', {
        tableId: TABLE_ID,
        values: { title: 'Ada' },
      })
    ).toEqual({
      toolName: 'user_table',
      args: expect.objectContaining({
        operation: 'insert_row',
        args: expect.objectContaining({
          tableId: TABLE_ID,
          data: { title: 'Ada' },
        }),
      }),
    })
  })

  it('inserts a row keyed by column id', async () => {
    executeCopilotTableUseCase
      .mockResolvedValueOnce({
        table: {
          id: TABLE_ID,
          name: 'Scrapes',
          schema: { columns: [{ id: 'col_title', name: 'title', type: 'string' }] },
          workspaceId: 'workspace-1',
        },
        folderPath: '/',
      })
      .mockResolvedValueOnce({ kind: 'single', row: { id: 'row_1' } })

    const result = await executeUserTable(
      {
        operation: 'insert_row',
        args: { tableId: TABLE_ID },
        data: { col_title: 'Ada' },
      },
      toolCtx()
    )

    expect(result.success).toBe(true)
    const insertCall = executeCopilotTableUseCase.mock.calls[1]
    expect(insertCall?.[2]).toMatchObject({
      dataKeying: 'names',
      data: { title: 'Ada' },
    })
  })
})

describe('executeUserTable table references', () => {
  const signalsTable = {
    id: TABLE_ID,
    name: 'competitive_signals',
    description: null,
    workspaceId: 'workspace-1',
    schema: { columns: [{ name: 'company', type: 'string' }] },
  }

  beforeEach(() => {
    executeCopilotTableUseCase.mockReset()
  })

  it('resolves a table name without a table-scoped delegation, then scopes to the canonical id', async () => {
    executeCopilotTableUseCase.mockResolvedValue({ table: signalsTable, folderPath: '/' })

    const result = await executeUserTable(
      { operation: 'get_schema', args: { tableId: 'competitive_signals' } },
      toolCtx()
    )

    expect(result.success).toBe(true)
    const [lookup, read] = executeCopilotTableUseCase.mock.calls
    expect(lookup?.[2]).toEqual({ tableId: 'competitive_signals', workspaceId: 'workspace-1' })
    expect(lookup?.[3]).toBeUndefined()
    expect(read?.[2]).toEqual({ tableId: TABLE_ID, workspaceId: 'workspace-1' })
    expect(read?.[3]).toEqual({ tableId: TABLE_ID })
  })

  it('uses an id-shaped reference directly', async () => {
    executeCopilotTableUseCase.mockResolvedValue({ table: signalsTable, folderPath: '/' })

    await executeUserTable({ operation: 'get', args: { tableId: TABLE_ID } }, toolCtx())

    expect(executeCopilotTableUseCase).toHaveBeenCalledTimes(1)
    expect(executeCopilotTableUseCase.mock.calls[0]?.[3]).toEqual({ tableId: TABLE_ID })
  })

  it('returns the existing table id when create hits a taken name', async () => {
    executeCopilotTableUseCase
      .mockRejectedValueOnce(new TableConflictError('competitive_signals'))
      .mockResolvedValueOnce({ table: signalsTable, folderPath: '/' })

    const result = await executeUserTable(
      { operation: 'create', args: { name: 'competitive_signals' } },
      toolCtx()
    )

    expect(result.success).toBe(false)
    expect(result.error).toContain(TABLE_ID)
    expect(result.result).toMatchObject({
      data: { alreadyExists: true, table: expect.objectContaining({ id: TABLE_ID }) },
    })
  })

  it('still surfaces other create failures', async () => {
    executeCopilotTableUseCase.mockRejectedValueOnce(new Error('Table limit reached'))

    const result = await executeUserTable(
      { operation: 'create', args: { name: 'competitive_signals' } },
      toolCtx()
    )

    expect(result.success).toBe(false)
    expect(result.error).toContain('Table limit reached')
    expect(executeCopilotTableUseCase).toHaveBeenCalledTimes(1)
  })

  it('lists tables with a clamped limit', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      tables: [{ table: signalsTable, folderPath: '/' }],
      nextKeys: null,
    })

    const result = await executeUserTable(
      { operation: 'list', args: { search: 'signals', limit: 5000 } },
      toolCtx()
    )

    expect(executeCopilotTableUseCase.mock.calls[0]?.[2]).toMatchObject({
      workspaceId: 'workspace-1',
      search: 'signals',
      limit: 100,
    })
    expect(result.result).toMatchObject({
      success: true,
      data: {
        tables: [{ id: TABLE_ID, name: 'competitive_signals', columnCount: 1, folderPath: '/' }],
        hasMore: false,
      },
    })
  })
})

describe('resolveLocalTableName', () => {
  it('converts display titles to NAME_PATTERN identifiers', () => {
    expect(resolveLocalTableName('CASA Onboarding Questionnaire')).toEqual({
      name: 'CASA_Onboarding_Questionnaire',
      requestedName: 'CASA Onboarding Questionnaire',
      sanitized: true,
    })
  })

  it('keeps valid snake_case names', () => {
    expect(resolveLocalTableName('casa_onboarding_questionnaire')).toEqual({
      name: 'casa_onboarding_questionnaire',
      requestedName: 'casa_onboarding_questionnaire',
      sanitized: false,
    })
  })
})
