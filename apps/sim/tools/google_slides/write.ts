import { createLogger } from '@sim/logger'
import { generateRandomString } from '@sim/utils/random'
import { outboundFetch } from '@/lib/core/network/outbound-fetch.server'
import type { GoogleSlidesToolParams, GoogleSlidesWriteResponse } from '@/tools/google_slides/types'
import {
  batchUpdateUrl,
  extractPageText,
  type SlidesPage,
  slidesPresentationUrl,
} from '@/tools/google_slides/utils'
import {
  buildGoogleSlidesWriteRequests,
  collectTextShapeObjectIds,
  normalizeGoogleSlidesWriteMode,
} from '@/tools/google_slides/write-requests'
import type { ToolConfig } from '@/tools/types'

const logger = createLogger('GoogleSlidesWriteTool')

export const writeTool: ToolConfig<GoogleSlidesToolParams, GoogleSlidesWriteResponse> = {
  id: 'google_slides_write',
  name: 'Write to Google Slides Presentation',
  description:
    'Write content to a slide. Default mode=append adds a new text box and leaves existing text in place. ' +
    'Use mode=replace to set slide content (required for keep-only / rewrite): on TITLE_AND_BODY layouts ' +
    'fills title/body placeholders (first line = title, rest = body) instead of stacking a floating text ' +
    'box over "Click to add…". BLANK slides still use a text box. After writing, output.slideTextAfter ' +
    'is the slide plain text — confirm it matches before telling the user Done.',
  version: '1.1',
  oauth: {
    required: true,
    provider: 'google-drive',
  },
  params: {
    accessToken: {
      type: 'string',
      required: true,
      visibility: 'hidden',
      description: 'The access token for the Google Slides API',
    },
    presentationId: {
      type: 'string',
      required: true,
      visibility: 'user-or-llm',
      description: 'Google Slides presentation ID',
    },
    content: {
      type: 'string',
      required: true,
      visibility: 'user-or-llm',
      description: 'The content to write to the slide',
    },
    slideIndex: {
      type: 'number',
      required: false,
      visibility: 'user-or-llm',
      description: 'Zero-based index of the slide to write to (defaults to 0 = first slide)',
    },
    mode: {
      type: 'string',
      required: false,
      visibility: 'user-or-llm',
      description:
        'append (default): add a new text box, keep old text. replace: fill TITLE/BODY placeholders when present (first line = title), else clear text shapes and write a text box.',
    },
  },

  request: {
    url: (params) => {
      const presentationId = params.presentationId?.trim() || params.manualPresentationId?.trim()
      return slidesPresentationUrl(presentationId)
    },
    method: 'GET',
    headers: (params) => {
      if (!params.accessToken) {
        throw new Error('Access token is required')
      }

      return {
        Authorization: `Bearer ${params.accessToken}`,
      }
    },
  },

  postProcess: async (result, params) => {
    if (!result.success) {
      return result
    }

    if (!params.content) {
      throw new Error('Content is required')
    }

    const presentationId = params.presentationId?.trim() || params.manualPresentationId?.trim()

    if (!presentationId) {
      throw new Error('Presentation ID is required')
    }

    const mode = normalizeGoogleSlidesWriteMode(params.mode)

    try {
      const presentationData = await outboundFetch(slidesPresentationUrl(presentationId), {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
        },
      }).then((res) => res.json())

      const metadata = {
        presentationId,
        title: presentationData.title || 'Updated Presentation',
        mimeType: 'application/vnd.google-apps.presentation',
        url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
      }

      const slideIndex =
        typeof params.slideIndex === 'string'
          ? Number.parseInt(params.slideIndex, 10)
          : (params.slideIndex ?? 0)
      const slide = presentationData.slides?.[slideIndex] as SyncedSlide | undefined

      if (Number.isNaN(slideIndex) || slideIndex < 0) {
        return {
          success: false,
          error: 'Slide index must be a non-negative number',
          output: {
            updatedContent: false,
            mode,
            metadata,
          },
        }
      }

      if (!slide?.objectId) {
        return {
          success: false,
          error: `Slide at index ${slideIndex} not found`,
          output: {
            updatedContent: false,
            mode,
            metadata,
          },
        }
      }

      const textBoxId = `textbox_${Date.now()}_${generateRandomString(6)}`
      const textShapeObjectIds =
        mode === 'replace' ? collectTextShapeObjectIds(slide as SlidesPage) : []
      const requests = buildGoogleSlidesWriteRequests({
        slideObjectId: slide.objectId,
        content: params.content,
        mode,
        textShapeObjectIds,
        textBoxId,
        slide: slide as SlidesPage,
      })

      const updateResponse = await outboundFetch(batchUpdateUrl(presentationId), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      })

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text()
        logger.error('Failed to update presentation:', { errorText, mode, slideIndex })
        return {
          success: false,
          error: 'Failed to update presentation',
          output: {
            updatedContent: false,
            mode,
            metadata,
          },
        }
      }

      // Read-back verify: return what the slide actually contains after the write.
      let slideTextAfter = ''
      try {
        const verified = await outboundFetch(slidesPresentationUrl(presentationId), {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${params.accessToken}`,
          },
        }).then((res) => res.json())
        const verifiedSlide = verified.slides?.[slideIndex] as SyncedSlide | undefined
        slideTextAfter = extractPageText(verifiedSlide as SlidesPage | undefined)
      } catch (verifyError) {
        logger.warn('Slide write succeeded but read-back failed', { verifyError, slideIndex })
      }

      return {
        success: true,
        output: {
          updatedContent: true,
          mode,
          slideIndex,
          clearedShapeCount: textShapeObjectIds.length,
          slideTextAfter,
          metadata,
          verifyHint:
            'Compare slideTextAfter to the requested content before telling the user Done. ' +
            'If they asked to keep only / replace content and old bullets remain, retry with mode=replace.',
        },
      }
    } catch (error) {
      logger.error('Error in postProcess:', { error })
      throw error
    }
  },

  outputs: {
    updatedContent: {
      type: 'boolean',
      description: 'Indicates if presentation content was updated successfully',
    },
    mode: {
      type: 'string',
      description: 'Write mode used: append or replace',
      optional: true,
    },
    slideIndex: {
      type: 'number',
      description: 'Zero-based slide index that was written',
      optional: true,
    },
    clearedShapeCount: {
      type: 'number',
      description: 'Number of shapes cleared when mode=replace',
      optional: true,
    },
    slideTextAfter: {
      type: 'string',
      description: 'Plain text on the slide after the write (read-back verify)',
      optional: true,
    },
    verifyHint: {
      type: 'string',
      description: 'Reminder to confirm slideTextAfter before claiming Done',
      optional: true,
    },
    metadata: {
      type: 'json',
      description: 'Updated presentation metadata including ID, title, and URL',
      properties: {
        presentationId: {
          type: 'string',
          description: 'The presentation ID',
        },
        title: {
          type: 'string',
          description: 'The presentation title',
        },
        mimeType: {
          type: 'string',
          description: 'The mime type of the presentation',
        },
        url: {
          type: 'string',
          description: 'URL to open the presentation',
        },
      },
    },
  },

  transformResponse: async (response: Response) => {
    const data = await response.json()

    const metadata = {
      presentationId: data.presentationId,
      title: data.title || 'Presentation',
      mimeType: 'application/vnd.google-apps.presentation',
      url: `https://docs.google.com/presentation/d/${data.presentationId}/edit`,
    }

    return {
      success: true,
      output: {
        updatedContent: false,
        metadata,
      },
    }
  },
}

/** Minimal slide shape used when typing presentation GET payloads. */
type SyncedSlide = SlidesPage & { objectId?: string }
