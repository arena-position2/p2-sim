import type { RevisionAttachment } from '@/lib/app-builder/revise'
import type { UserFile } from '@/executor/types'

export const MAX_REVISION_ATTACHMENTS = 4

/** Builds the revision payload for one uploaded builder-chat file. The server reads the stored bytes. */
export async function prepareRevisionAttachment(
  file: File,
  uploaded: UserFile
): Promise<RevisionAttachment> {
  return {
    name: uploaded.name || file.name,
    type: uploaded.type || file.type,
    size: uploaded.size || file.size,
    url: uploaded.url,
    key: uploaded.key,
  }
}
