import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'

export function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
}

interface WrittenPrdFile {
  prdPath: string
  fileId: string
  fileName: string
}

/**
 * Writes the agent's PRD markdown to workspace Files: over the file at `prdPath` when it still
 * exists, otherwise as a new `agent-builder/<slug>/<slug>-prd.md`.
 */
export async function writeAgentPrdFile(params: {
  workspaceId: string
  userId: string
  agentName: string
  prdPath: string | null
  markdown: string
}): Promise<WrittenPrdFile> {
  const { workspaceId, userId, markdown } = params
  const content = Buffer.from(markdown, 'utf-8')

  if (params.prdPath) {
    const segments = params.prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    const folderId =
      fileName && segments.length > 0
        ? await findWorkspaceFileFolderIdByPath(workspaceId, segments)
        : null
    const existing = fileName
      ? await getWorkspaceFileByName(workspaceId, fileName, { folderId: folderId ?? null })
      : null
    if (existing) {
      await updateWorkspaceFileContent(workspaceId, existing.id, userId, content, 'text/markdown', {
        version: { source: 'api', authorUserId: userId },
      })
      return { prdPath: params.prdPath, fileId: existing.id, fileName: existing.name }
    }
  }

  const slug = toAgentSlug(params.agentName)
  const folderSegments = ['agent-builder', slug]
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId,
    userId,
    pathSegments: folderSegments,
  })
  const uploaded = await uploadWorkspaceFile(
    workspaceId,
    userId,
    content,
    `${slug}-prd.md`,
    'text/markdown',
    { folderId, notifyWorkspaceChange: true }
  )
  return {
    prdPath: `${folderSegments.join('/')}/${uploaded.name}`,
    fileId: uploaded.id,
    fileName: uploaded.name,
  }
}
