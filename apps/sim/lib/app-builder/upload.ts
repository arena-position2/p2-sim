import { createLogger } from '@sim/logger'
import { uploadWorkspaceFileSession } from '@/lib/uploads/client/session-upload'
import type { UserFile } from '@/executor/types'

const logger = createLogger('AppBuilderUpload')

let workspaceId = ''

/** Sets the workspace that generated-app file inputs upload into. */
export function setAppBuilderWorkspaceId(id: string): void {
  workspaceId = id.trim()
}

function userFileFromUpload(uploaded: {
  id: string
  name: string
  size: number
  type: string
  key: string
}): UserFile {
  return {
    id: uploaded.id,
    name: uploaded.name,
    size: uploaded.size,
    type: uploaded.type,
    url: `/api/files/serve/${encodeURIComponent(uploaded.key)}?context=workspace`,
    key: uploaded.key,
    context: 'workspace',
  }
}

/** Uploads one local file into the current workspace and returns the execute UserFile shape. */
async function uploadAppBuilderFile(file: File): Promise<UserFile> {
  if (!workspaceId) {
    throw new Error('A workspace is required to upload a file.')
  }
  const uploaded = await uploadWorkspaceFileSession({ workspaceId, file })
  return userFileFromUpload(uploaded)
}

/** Uploads each local file. A failed file is skipped after it is logged. */
export async function uploadAppBuilderFiles(files: File[]): Promise<UserFile[]> {
  const uploaded: UserFile[] = []
  for (const file of files) {
    try {
      uploaded.push(await uploadAppBuilderFile(file))
    } catch (error) {
      logger.error('File upload failed', { name: file.name, error })
    }
  }
  return uploaded
}
