/**
 * @vitest-environment node
 *
 * Failure modes under test:
 * - missing operation → rejected without table use-case calls
 * - unsupported operation → clear Local message (not "Tool not found")
 * - import_file / create_from_file → hint to create + batch_insert_rows
 * - get_schema without tableId → rejected
 * - spaced display titles on create → sanitized before the use case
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

import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'
import {
  executeUserTable,
  prepareUserTableCall,
  resolveLocalTableName,
} from '@/local-copilot/lib/tools/user-table'
import type { LocalCopilotStructuredContext } from '@/local-copilot/lib/types'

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
    const result = await executeUserTable({ args: { tableId: 'tbl_1' } }, toolCtx())
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/operation/i)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('rejects unsupported operations with a Local message', async () => {
    const result = await executeUserTable(
      { operation: 'add_enrichment', args: { tableId: 'tbl_1' } },
      toolCtx()
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/not available in Arena Local Copilot/i)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('rejects import_file with a create + batch_insert_rows hint', async () => {
    const result = await executeUserTable(
      {
        operation: 'import_file',
        args: { tableId: 'tbl_1', filePath: 'files/rows.csv', mode: 'replace' },
      },
      toolCtx()
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/import_file/i)
    expect(result.error).toMatch(/batch_insert_rows/i)
    expect(result.error).not.toMatch(/import_file \/ create_from_file/)
    expect(executeCopilotTableUseCase).not.toHaveBeenCalled()
  })

  it('sanitizes spaced table names on create', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: 'tbl_1',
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
        id: 'tbl_2',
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
        id: 'tbl_1',
        name: 'Scrapes',
        description: null,
        workspaceId: 'workspace-1',
        schema: { columns: [{ name: 'title', type: 'string' }] },
      },
      folderPath: '/',
    })

    const result = await executeUserTable(
      { operation: 'get_schema', args: { tableId: 'tbl_1' } },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(result.result).toMatchObject({
      success: true,
      data: {
        table: expect.objectContaining({ id: 'tbl_1', name: 'Scrapes' }),
      },
    })
  })

  it('rewrites table_insert_row onto user_table insert_row with a flat row payload', () => {
    expect(
      prepareUserTableCall('table_insert_row', {
        tableId: 'tbl_1',
        values: { title: 'Ada' },
      })
    ).toEqual({
      toolName: 'user_table',
      args: expect.objectContaining({
        operation: 'insert_row',
        args: expect.objectContaining({
          tableId: 'tbl_1',
          data: { title: 'Ada' },
        }),
      }),
    })
  })

  it('inserts a row keyed by column id', async () => {
    executeCopilotTableUseCase
      .mockResolvedValueOnce({
        table: {
          id: 'tbl_1',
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
        args: { tableId: 'tbl_1' },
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
