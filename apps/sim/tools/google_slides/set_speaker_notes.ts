import { createLogger } from '@sim/logger'
import { outboundFetch } from '@/lib/core/network/outbound-fetch.server'
import {
  buildSpeakerNotesRequests,
  parseSpeakerNoteInputs,
} from '@/tools/google_slides/speaker-notes-requests'
import {
  authJsonHeaders,
  batchUpdateUrl,
  extractSpeakerNotes,
  presentationUrl,
  type SlidesPage,
  slidesPresentationUrl,
} from '@/tools/google_slides/utils'
import type { ToolConfig } from '@/tools/types'

const logger = createLogger('GoogleSlidesSetSpeakerNotesTool')

const PREVIEW_CHARS = 120

/** Only the notes pages are needed to find each slide's notes box and verify the write. */
const NOTES_FIELDS =
  'title,slides(objectId,slideProperties(notesPage(notesProperties,' +
  'pageElements(objectId,shape(text(textElements(textRun(content))))))))'

interface SetSpeakerNotesParams {
  accessToken: string
  presentationId: string
  notes: Array<{ slideIndex: number | string; text: string }> | string
}

interface SpeakerNotesResult {
  slideIndex: number
  replacedExisting: boolean
  characters: number
  matches?: boolean
  preview?: string
}

interface SetSpeakerNotesResponse {
  success: boolean
  output: {
    updated: boolean
    slideCount: number
    notes: SpeakerNotesResult[]
    metadata: { presentationId: string; url: string }
  }
}

function notesUrl(presentationId: string | undefined): string {
  return slidesPresentationUrl(presentationId, undefined, `?fields=${NOTES_FIELDS}`)
}

async function apiErrorMessage(response: Response, fallback: string): Promise<string> {
  const data = (await response.json().catch(() => null)) as {
    error?: { message?: string }
  } | null
  return data?.error?.message ?? fallback
}

export const setSpeakerNotesTool: ToolConfig<SetSpeakerNotesParams, SetSpeakerNotesResponse> = {
  id: 'google_slides_set_speaker_notes',
  name: 'Set Google Slides Speaker Notes',
  description:
    'Write speaker notes for one or many slides in a single call. Pass notes as an array of ' +
    '{ slideIndex, text } (slideIndex is 0-based: the 4th slide is 3). Existing notes on a slide are ' +
    'replaced. All slides are written atomically; if any slide is invalid nothing is written and the ' +
    'error names every bad slide. output.notes[].matches confirms each note was saved.',
  version: '1.0.0',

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
    notes: {
      type: 'json',
      required: true,
      visibility: 'user-or-llm',
      description:
        'Array of { "slideIndex": number (0-based), "text": string } objects, one per slide. Example: [{"slideIndex":0,"text":"Welcome everyone."},{"slideIndex":1,"text":"Walk through the revenue chart."}]',
    },
  },

  request: {
    url: (params) => notesUrl(params.presentationId),
    method: 'GET',
    headers: (params) => authJsonHeaders(params.accessToken),
  },

  transformResponse: async (response: Response) => {
    if (!response.ok) {
      throw new Error(await apiErrorMessage(response, 'Failed to read the presentation'))
    }
    const data = await response.json()
    return {
      success: true,
      output: {
        updated: false,
        slideCount: Array.isArray(data.slides) ? data.slides.length : 0,
        notes: [],
        slides: data.slides ?? [],
        metadata: { presentationId: '', url: '' },
      },
    }
  },

  postProcess: async (result, params) => {
    if (!result.success) return result

    const presentationId = params.presentationId.trim()
    const metadata = { presentationId, url: presentationUrl(presentationId) }
    const failure = (error: string) => ({
      success: false,
      error,
      output: { updated: false, slideCount: result.output.slideCount, notes: [], metadata },
    })

    const slides = (result.output as { slides?: SlidesPage[] }).slides ?? []
    let plan: ReturnType<typeof buildSpeakerNotesRequests>
    let inputs: ReturnType<typeof parseSpeakerNoteInputs>
    try {
      inputs = parseSpeakerNoteInputs(params.notes)
      plan = buildSpeakerNotesRequests(slides, inputs)
    } catch (error) {
      return failure((error as Error).message)
    }

    const updateResponse = await outboundFetch(batchUpdateUrl(presentationId), {
      method: 'POST',
      headers: authJsonHeaders(params.accessToken),
      body: JSON.stringify({ requests: plan.requests }),
    })
    if (!updateResponse.ok) {
      const message = await apiErrorMessage(updateResponse, 'Failed to write speaker notes')
      logger.error('Speaker notes batchUpdate failed', { message })
      return failure(message)
    }

    const written: SpeakerNotesResult[] = plan.targets.map((target) => {
      const text = inputs.find((input) => input.slideIndex === target.slideIndex)?.text ?? ''
      return {
        slideIndex: target.slideIndex,
        replacedExisting: target.replacesExisting,
        characters: text.length,
      }
    })

    try {
      const verified = await outboundFetch(notesUrl(presentationId), {
        method: 'GET',
        headers: { Authorization: `Bearer ${params.accessToken}` },
      }).then((res) => res.json())
      const verifiedSlides: SlidesPage[] = verified.slides ?? []
      for (const entry of written) {
        const expected = inputs.find((input) => input.slideIndex === entry.slideIndex)?.text ?? ''
        const actual = extractSpeakerNotes(verifiedSlides[entry.slideIndex])
        entry.matches = actual === expected.trimEnd()
        entry.preview = actual.slice(0, PREVIEW_CHARS)
      }
    } catch (verifyError) {
      logger.warn('Speaker notes written but read-back failed', { verifyError })
    }

    return {
      success: true,
      output: {
        updated: true,
        slideCount: slides.length,
        notes: written,
        metadata,
      },
    }
  },

  outputs: {
    updated: {
      type: 'boolean',
      description: 'Whether the speaker notes were written',
    },
    slideCount: {
      type: 'number',
      description: 'Number of slides in the presentation',
    },
    notes: {
      type: 'array',
      description: 'One entry per slide written, with a read-back check',
      items: {
        type: 'object',
        properties: {
          slideIndex: { type: 'number', description: 'Zero-based slide index' },
          replacedExisting: {
            type: 'boolean',
            description: 'Whether existing notes on the slide were replaced',
          },
          characters: { type: 'number', description: 'Characters written' },
          matches: {
            type: 'boolean',
            description: 'Whether the saved notes equal the requested text (read-back)',
            optional: true,
          },
          preview: {
            type: 'string',
            description: 'Start of the notes as saved',
            optional: true,
          },
        },
      },
    },
    metadata: {
      type: 'object',
      description: 'Presentation metadata',
      properties: {
        presentationId: { type: 'string', description: 'The presentation ID' },
        url: { type: 'string', description: 'URL to open the presentation' },
      },
    },
  },
}
