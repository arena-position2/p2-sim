/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  extractIntegrationUserFile,
  isCopilotStorageKey,
  mergePromotedFileIntoOutput,
  promotedIntegrationWorkspacePath,
  shouldPromoteIntegrationFileToWorkspace,
} from '@/local-copilot/lib/tools/promote-integration-file-to-workspace'

describe('isCopilotStorageKey', () => {
  it('detects copilot/ keys', () => {
    expect(isCopilotStorageKey('copilot/abc/file.pdf')).toBe(true)
    expect(isCopilotStorageKey('/copilot/abc/file.pdf')).toBe(true)
    expect(isCopilotStorageKey('files/Drive Exports/file.pdf')).toBe(false)
    expect(isCopilotStorageKey('execution/run/file.pdf')).toBe(false)
  })
})

describe('extractIntegrationUserFile', () => {
  it('reads file from export-shaped output', () => {
    expect(
      extractIntegrationUserFile({
        file: {
          id: 'f1',
          name: 'Plan.pdf',
          key: 'copilot/u1/Plan.pdf',
          type: 'application/pdf',
          size: 12,
          url: 'https://example/serve',
          context: 'copilot',
        },
        exportedMimeType: 'application/pdf',
      })
    ).toEqual(
      expect.objectContaining({
        key: 'copilot/u1/Plan.pdf',
        name: 'Plan.pdf',
        type: 'application/pdf',
        context: 'copilot',
      })
    )
  })

  it('reads nested output.file', () => {
    expect(
      extractIntegrationUserFile({
        output: {
          file: { name: 'x.docx', key: 'copilot/x/x.docx', type: 'application/msword' },
        },
      })
    ).toEqual(
      expect.objectContaining({
        key: 'copilot/x/x.docx',
        name: 'x.docx',
      })
    )
  })

  it('returns null when file is missing', () => {
    expect(extractIntegrationUserFile({ success: true })).toBeNull()
    expect(extractIntegrationUserFile(null)).toBeNull()
  })
})

describe('shouldPromoteIntegrationFileToWorkspace', () => {
  const copilotFile = {
    file: {
      name: 'Plan.pdf',
      key: 'copilot/u1/Plan.pdf',
      type: 'application/pdf',
      context: 'copilot',
    },
  }

  it('promotes drive export/download from copilot storage', () => {
    expect(shouldPromoteIntegrationFileToWorkspace('google_drive_export', copilotFile)).toEqual(
      expect.objectContaining({ key: 'copilot/u1/Plan.pdf' })
    )
    expect(shouldPromoteIntegrationFileToWorkspace('google_drive_download', copilotFile)).toEqual(
      expect.objectContaining({ key: 'copilot/u1/Plan.pdf' })
    )
  })

  it('skips unrelated tools and non-copilot keys', () => {
    expect(shouldPromoteIntegrationFileToWorkspace('google_docs_read', copilotFile)).toBeNull()
    expect(
      shouldPromoteIntegrationFileToWorkspace('google_drive_export', {
        file: {
          name: 'Plan.pdf',
          key: 'execution/run/Plan.pdf',
          type: 'application/pdf',
          context: 'execution',
        },
      })
    ).toBeNull()
  })
})

describe('promotedIntegrationWorkspacePath', () => {
  it('places exports under files/Drive Exports', () => {
    expect(promotedIntegrationWorkspacePath('Position2_2027_Business_Plan.pdf')).toBe(
      'files/Drive Exports/Position2_2027_Business_Plan.pdf'
    )
  })
})

describe('mergePromotedFileIntoOutput', () => {
  it('adds workspacePath and mountHint without dropping export fields', () => {
    const merged = mergePromotedFileIntoOutput(
      {
        file: { key: 'copilot/u1/Plan.pdf', name: 'Plan.pdf' },
        exportedMimeType: 'application/pdf',
      },
      {
        workspacePath: 'files/Drive Exports/Plan.pdf',
        workspaceFileId: 'wf_1',
        name: 'Plan.pdf',
        size: 10,
        contentType: 'application/pdf',
        sourceKey: 'copilot/u1/Plan.pdf',
        mountHint: 'Mount workspacePath',
      }
    )
    expect(merged.exportedMimeType).toBe('application/pdf')
    expect(merged.workspacePath).toBe('files/Drive Exports/Plan.pdf')
    expect(merged.workspaceFileId).toBe('wf_1')
    expect(merged.mountHint).toMatch(/Mount workspacePath/)
  })
})
