import type { Principal } from '@sim/auth/principal'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import {
  REVISION_IMAGE_TYPES,
  type RevisionAttachment,
  type RevisionImageType,
} from '@/lib/app-builder/revise'
import { MAX_BUFFERED_TRANSFER_BYTES } from '@/lib/uploads/shared/types'
import { fetchAuthorizedServableWorkspaceFileBuffer } from '@/lib/workspace-files/application/fetch-servable-workspace-file-buffer'
import { readWorkspaceFileRecordByKey } from '@/lib/workspace-files/application/read-workspace-file-record-by-key'
import { readWorkspaceFileText } from '@/lib/workspace-files/application/read-workspace-file-text'
import { prepareImageForVision } from '@/lib/workspace-files/prepare-image-for-vision'

const logger = createLogger('AppBuilderAttachments')

const MAX_TEXT_CHARS = 12_000
const MAX_IMAGE_BASE64 = 2_000_000
const IMAGE_TYPES = new Set<string>(REVISION_IMAGE_TYPES)

function isImageType(value: string): value is RevisionImageType {
  return IMAGE_TYPES.has(value)
}

function looksLikeImage(attachment: RevisionAttachment, fileType: string): boolean {
  return (
    isImageType(attachment.type) ||
    attachment.type.startsWith('image/') ||
    fileType.startsWith('image/')
  )
}

/** Reads stored workspace files for a revision so later turns can still see earlier attachments. */
export async function hydrateRevisionAttachments(params: {
  principal: Principal
  workspaceId: string
  attachments: RevisionAttachment[]
  request?: Request
}): Promise<RevisionAttachment[]> {
  const hydrated: RevisionAttachment[] = []
  for (const attachment of params.attachments) {
    if (!attachment.key) {
      hydrated.push(attachment)
      continue
    }
    try {
      const { file } = await readWorkspaceFileRecordByKey.execute({
        principal: params.principal,
        input: { key: attachment.key, assertedWorkspaceId: params.workspaceId },
        request: params.request,
      })
      const next: RevisionAttachment = {
        ...attachment,
        name: file.name || attachment.name,
        type: file.type || attachment.type,
        size: file.size ?? attachment.size,
        url: attachment.url || `/api/files/serve/${encodeURIComponent(file.key)}?context=workspace`,
      }
      if (looksLikeImage(next, file.type)) {
        const stored = await fetchAuthorizedServableWorkspaceFileBuffer(file, params.principal, {
          maxBytes: MAX_BUFFERED_TRANSFER_BYTES,
        })
        const prepared = await prepareImageForVision(stored.buffer)
        const data = prepared.buffer.toString('base64')
        if (
          !isImageType(prepared.mediaType) ||
          data.length === 0 ||
          data.length > MAX_IMAGE_BASE64
        ) {
          throw new Error(`Could not prepare "${next.name}" for the model.`)
        }
        next.image = { mediaType: prepared.mediaType, data }
      } else {
        try {
          const extracted = await readWorkspaceFileText.execute({
            principal: params.principal,
            input: {
              workspaceId: params.workspaceId,
              reference: file.id,
              maxBytes: 64_000,
              allowPlainText: true,
            },
            request: params.request,
          })
          const text = extracted.text.trim()
          if (text) next.text = text.slice(0, MAX_TEXT_CHARS)
        } catch (error) {
          logger.info('Attachment text extract skipped', {
            name: next.name,
            error: getErrorMessage(error),
          })
        }
      }
      hydrated.push(next)
    } catch (error) {
      logger.warn('Attachment hydrate failed', {
        name: attachment.name,
        error: getErrorMessage(error),
      })
      throw new Error(`Could not read attached file "${attachment.name}".`)
    }
  }
  return hydrated
}
