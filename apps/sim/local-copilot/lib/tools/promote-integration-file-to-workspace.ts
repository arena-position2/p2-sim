/**
 * After google_drive_export / google_drive_download, Copilot turns store the
 * binary under `copilot/…` (not mountable by function_execute). Promote a copy
 * into `files/…` so extract/page-range work can mount the path directly.
 */

import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { resolveCopilotFilePrincipal } from '@/lib/mothership/auth/file-delegation'
import { downloadCopilotFile } from '@/lib/uploads/contexts/copilot'
import { createWorkspaceFileBufferByPath } from '@/lib/workspace-files/application/write-workspace-file-by-path'
import { MAX_WORKSPACE_FILE_CONTENT_BYTES } from '@/lib/workspace-files/orchestration/content'
import { toCopilotServerToolContext } from '@/local-copilot/lib/tools/copilot-server-tool-context'
import { workspaceDownloadPath } from '@/local-copilot/lib/tools/download-to-workspace-file'
import type { ToolExecutionContext } from '@/local-copilot/lib/tools/executor'

const logger = createLogger('PromoteIntegrationFileToWorkspace')

/** Integration tools whose binary output lands in copilot/ storage on Local turns. */
export const INTEGRATION_FILE_PROMOTE_TOOL_IDS = new Set([
  'google_drive_export',
  'google_drive_download',
])

export const INTEGRATION_FILE_MOUNT_HINT =
  'Mount workspacePath via function_execute inputs.files (path under files/). ' +
  'Do NOT download_to_workspace_file the serve URL, and do NOT mount the copilot/ key.'

export interface PromotedIntegrationFile {
  workspacePath: string
  workspaceFileId: string
  name: string
  size: number
  contentType: string
  sourceKey: string
  mountHint: string
}

export interface ExtractedIntegrationUserFile {
  key: string
  name: string
  type: string
  size?: number
  url?: string
  id?: string
  context?: string
}

/**
 * True when a storage key is Copilot-context (unmountable by the sandbox).
 */
export function isCopilotStorageKey(key: string): boolean {
  const normalized = key.replace(/^\/+/, '')
  return normalized.startsWith('copilot/')
}

/**
 * Pulls the primary UserFile-shaped descriptor from an integration tool output.
 */
export function extractIntegrationUserFile(output: unknown): ExtractedIntegrationUserFile | null {
  if (!output || typeof output !== 'object' || Array.isArray(output)) return null
  const record = output as Record<string, unknown>
  const candidates: unknown[] = [record.file, record.output]
  const nested = record.output
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    candidates.push((nested as Record<string, unknown>).file)
  }

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) continue
    const file = candidate as Record<string, unknown>
    const key = typeof file.key === 'string' ? file.key.trim() : ''
    const name = typeof file.name === 'string' ? file.name.trim() : ''
    const type =
      (typeof file.type === 'string' && file.type.trim()) ||
      (typeof file.mimeType === 'string' && file.mimeType.trim()) ||
      'application/octet-stream'
    if (!key || !name) continue
    return {
      key,
      name,
      type,
      ...(typeof file.size === 'number' ? { size: file.size } : {}),
      ...(typeof file.url === 'string' ? { url: file.url } : {}),
      ...(typeof file.id === 'string' ? { id: file.id } : {}),
      ...(typeof file.context === 'string' ? { context: file.context } : {}),
    }
  }
  return null
}

/**
 * Destination under files/ for a promoted Drive export/download.
 */
export function promotedIntegrationWorkspacePath(fileName: string): string {
  return workspaceDownloadPath('files/Drive Exports/', fileName)
}

/**
 * Whether this successful integration result should be copied into files/.
 */
export function shouldPromoteIntegrationFileToWorkspace(
  toolId: string,
  output: unknown
): ExtractedIntegrationUserFile | null {
  if (!INTEGRATION_FILE_PROMOTE_TOOL_IDS.has(toolId)) return null
  const file = extractIntegrationUserFile(output)
  if (!file) return null
  if (file.context === 'copilot' || isCopilotStorageKey(file.key)) return file
  return null
}

/**
 * Copies a copilot/-stored integration file into files/ and returns mount metadata.
 * On failure returns null — the original export still succeeded.
 */
export async function promoteIntegrationFileToWorkspace(options: {
  toolId: string
  output: unknown
  ctx: ToolExecutionContext
}): Promise<PromotedIntegrationFile | null> {
  const file = shouldPromoteIntegrationFileToWorkspace(options.toolId, options.output)
  if (!file) return null
  if (!options.ctx.workspaceId) {
    logger.warn('Skip promote: workspaceId missing', { toolId: options.toolId, key: file.key })
    return null
  }

  try {
    const buffer = await downloadCopilotFile(file.key, {
      maxBytes: MAX_WORKSPACE_FILE_CONTENT_BYTES,
    })
    const path = promotedIntegrationWorkspacePath(file.name)
    const written = await createWorkspaceFileBufferByPath.execute({
      principal: resolveCopilotFilePrincipal(toCopilotServerToolContext(options.ctx)),
      input: {
        workspaceId: options.ctx.workspaceId,
        path,
        content: buffer,
        contentType: file.type || 'application/octet-stream',
        mode: 'create',
        // Allow unique suffix if the same export name already exists.
        exactName: false,
      },
    })

    logger.info('Promoted integration file into workspace files/', {
      toolId: options.toolId,
      sourceKey: file.key,
      workspacePath: written.vfsPath,
      workspaceFileId: written.id,
      size: written.size,
    })

    return {
      workspacePath: written.vfsPath,
      workspaceFileId: written.id,
      name: written.name,
      size: written.size,
      contentType: written.contentType,
      sourceKey: file.key,
      mountHint: INTEGRATION_FILE_MOUNT_HINT,
    }
  } catch (error) {
    logger.warn('Failed to promote integration file into files/', {
      toolId: options.toolId,
      key: file.key,
      error: getErrorMessage(error),
    })
    return null
  }
}

/**
 * Merges promote metadata onto the invoke_integration result output object.
 */
export function mergePromotedFileIntoOutput(
  output: unknown,
  promoted: PromotedIntegrationFile
): Record<string, unknown> {
  const base =
    output && typeof output === 'object' && !Array.isArray(output)
      ? { ...(output as Record<string, unknown>) }
      : { value: output }
  return {
    ...base,
    workspacePath: promoted.workspacePath,
    workspaceFileId: promoted.workspaceFileId,
    mountHint: promoted.mountHint,
  }
}
