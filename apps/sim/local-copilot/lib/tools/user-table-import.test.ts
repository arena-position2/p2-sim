/**
 * @vitest-environment node
 *
 * Failure modes under test:
 * - missing filePath / tableId → rejected before orchestration
 * - non-csv path → rejected
 * - import_file replace → performTableCsvImport with stream from VFS bytes
 * - create_from_file → performCreateTableFromCsv then optional rename
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  executeCopilotTableUseCase,
  executeCopilotFileUseCase,
  resolveCopilotWorkspaceFileReference,
  performTableCsvImport,
  performCreateTableFromCsv,
  getUserSettings,
} = vi.hoisted(() => ({
  executeCopilotTableUseCase: vi.fn(),
  executeCopilotFileUseCase: vi.fn(),
  resolveCopilotWorkspaceFileReference: vi.fn(),
  performTableCsvImport: vi.fn(),
  performCreateTableFromCsv: vi.fn(),
  getUserSettings: vi.fn(),
}))

vi.mock('@/lib/mothership/application/execute-table-use-case', () => ({
  executeCopilotTableUseCase,
}))

vi.mock('@/lib/mothership/application/execute-file-use-case', () => ({
  executeCopilotFileUseCase,
  resolveCopilotWorkspaceFileReference,
}))

vi.mock('@/lib/table/orchestration', () => ({
  performTableCsvImport,
  performCreateTableFromCsv,
}))

vi.mock('@/lib/users/queries', () => ({
  getUserSettings,
}))

vi.mock('@/lib/mothership/application/execute-workflow-use-case', () => ({
  executeCopilotWorkflowUseCase: vi.fn(),
  messageForCopilotWorkflowError: (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback,
}))

import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'
import { executeUserTable } from '@/local-copilot/lib/tools/user-table'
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

describe('user_table CSV import ops', () => {
  beforeEach(() => {
    executeCopilotTableUseCase.mockReset()
    executeCopilotFileUseCase.mockReset()
    resolveCopilotWorkspaceFileReference.mockReset()
    performTableCsvImport.mockReset()
    performCreateTableFromCsv.mockReset()
    getUserSettings.mockReset()
    getUserSettings.mockResolvedValue({ timezone: 'UTC' })
    resolveCopilotWorkspaceFileReference.mockResolvedValue({
      id: 'file-1',
      name: 'casa_onboarding_rows.csv',
    })
    executeCopilotFileUseCase.mockResolvedValue({
      content: Buffer.from('Sheet,ID\nA,1\n'),
    })
  })

  it('rejects import_file without tableId', async () => {
    const result = await executeUserTable(
      { operation: 'import_file', args: { filePath: 'files/rows.csv' } },
      toolCtx()
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/tableId/i)
    expect(performTableCsvImport).not.toHaveBeenCalled()
  })

  it('rejects non-csv file paths', async () => {
    const result = await executeUserTable(
      {
        operation: 'import_file',
        args: { tableId: 'tbl_1', filePath: 'files/notes.md' },
      },
      toolCtx()
    )
    expect(result.success).toBe(false)
    expect(result.error).toMatch(/\.csv or \.tsv/i)
    expect(performTableCsvImport).not.toHaveBeenCalled()
  })

  it('imports into an existing table with replace mode', async () => {
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: 'tbl_1',
        name: 'CASA_Onboarding',
        description: null,
        workspaceId: 'workspace-1',
        schema: { columns: [{ name: 'Sheet', type: 'string' }] },
        archivedAt: null,
        jobStatus: 'idle',
      },
    })
    performTableCsvImport.mockResolvedValue({
      success: true,
      data: {
        tableId: 'tbl_1',
        mode: 'replace',
        insertedCount: 2,
        deletedCount: 0,
        mappedColumns: ['Sheet'],
        skippedHeaders: [],
        unmappedColumns: [],
        sourceFile: 'casa_onboarding_rows.csv',
      },
    })

    const result = await executeUserTable(
      {
        operation: 'import_file',
        args: {
          tableId: 'tbl_1',
          filePath: 'files/Arena/casa_onboarding_rows.csv',
          mode: 'replace',
        },
      },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(performTableCsvImport).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'replace',
        workspaceId: 'workspace-1',
        userId: 'user-1',
        capabilityGovernedUserId: 'user-1',
        fileName: 'casa_onboarding_rows.csv',
      })
    )
    expect(result.result).toMatchObject({
      success: true,
      data: expect.objectContaining({ insertedCount: 2, mode: 'replace' }),
    })
  })

  it('creates a table from a CSV file and renames when name is provided', async () => {
    performCreateTableFromCsv.mockResolvedValue({
      success: true,
      data: {
        table: {
          id: 'tbl_new',
          name: 'casa_onboarding_rows',
          description: 'Imported from casa_onboarding_rows.csv',
          schema: { columns: [{ name: 'Sheet', type: 'string' }] },
          rowCount: 2,
        },
      },
    })
    executeCopilotTableUseCase.mockResolvedValue({
      table: {
        id: 'tbl_new',
        name: 'CASA_Onboarding_Questionnaire',
        description: 'Arena CASA questionnaire',
        workspaceId: 'workspace-1',
        schema: { columns: [{ name: 'Sheet', type: 'string' }] },
      },
      applied: true,
    })

    const result = await executeUserTable(
      {
        operation: 'create_from_file',
        args: {
          filePath: 'files/Arena/casa_onboarding_rows.csv',
          name: 'CASA Onboarding Questionnaire',
          description: 'Arena CASA questionnaire',
        },
      },
      toolCtx()
    )

    expect(result.success).toBe(true)
    expect(performCreateTableFromCsv).toHaveBeenCalled()
    expect(executeCopilotTableUseCase).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({
        tableId: 'tbl_new',
        name: 'CASA_Onboarding_Questionnaire',
        description: 'Arena CASA questionnaire',
      }),
      expect.anything()
    )
    expect(result.result).toMatchObject({
      success: true,
      data: expect.objectContaining({
        table: expect.objectContaining({ name: 'CASA_Onboarding_Questionnaire' }),
      }),
    })
  })
})
