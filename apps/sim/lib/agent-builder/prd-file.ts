import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'

const logger = createLogger('AgentBuilderPrdFile')

const MAX_PRD_BYTES = 2 * 1024 * 1024

/** Loads the saved Agent PRD markdown, or an empty string when the file is missing. */
export async function loadAgentPrdContent(
  workspaceId: string,
  prdPath: string | null
): Promise<string> {
  if (!prdPath) return ''
  try {
    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return ''
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return ''
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })
    return buffer.toString('utf-8')
  } catch (error) {
    logger.warn('Could not load Agent PRD file', {
      workspaceId,
      prdPath,
      error: getErrorMessage(error),
    })
    return ''
  }
}
