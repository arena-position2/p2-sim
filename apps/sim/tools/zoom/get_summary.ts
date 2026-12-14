import type { InternalToolConfig, ToolResponse } from '@/tools/types'

export interface ZoomGetSummaryParams {
  meetingId?: string
  meetingTopic?: string
}

export interface ZoomSummaryOutput {
  id: string
  meetingUuid: string | null
  meetingTopic: string | null
  meetingStartTime: string | null
  meetingEndTime: string | null
  summaryStartTime: string | null
  summaryEndTime: string | null
  summaryCreatedTime: string | null
  summaryLastModifiedTime: string | null
  summaryTitle: string | null
  summary: string | null
  summaryDocUrl: string | null
  createdAt: string | null
  updatedAt: string | null
  meetingId: string | null
}

export interface ZoomGetSummaryResponse extends ToolResponse {
  output: {
    summaries: ZoomSummaryOutput[]
    found: boolean
  }
}

const summaryProperties = {
  id: { type: 'string', description: 'Summary row id' },
  meetingUuid: { type: 'string', description: 'Zoom meeting UUID' },
  meetingTopic: { type: 'string', description: 'Meeting topic' },
  meetingStartTime: { type: 'string', description: 'Meeting start time' },
  meetingEndTime: { type: 'string', description: 'Meeting end time' },
  summaryStartTime: { type: 'string', description: 'Summary start time' },
  summaryEndTime: { type: 'string', description: 'Summary end time' },
  summaryCreatedTime: { type: 'string', description: 'When Zoom created the summary' },
  summaryLastModifiedTime: { type: 'string', description: 'When Zoom last modified the summary' },
  summaryTitle: { type: 'string', description: 'Summary title' },
  summary: { type: 'string', description: 'Summary text' },
  summaryDocUrl: { type: 'string', description: 'Summary document URL' },
  createdAt: { type: 'string', description: 'Row created time' },
  updatedAt: { type: 'string', description: 'Row updated time' },
  meetingId: { type: 'string', description: 'Zoom meeting ID' },
} as const

export const zoomGetSummaryTool: InternalToolConfig<ZoomGetSummaryParams, ZoomGetSummaryResponse> =
  {
    id: 'zoom_get_summary',
    name: 'Zoom Get Summary',
    description: 'Read a stored Zoom meeting summary by meeting ID, meeting title, or both.',
    version: '1.0.0',
    effect: 'read',

    params: {
      meetingId: {
        type: 'string',
        required: false,
        visibility: 'user-or-llm',
        description: 'Zoom meeting ID. Exact match. When a title is also set, both must match.',
      },
      meetingTopic: {
        type: 'string',
        required: false,
        visibility: 'user-or-llm',
        description:
          'Meeting title. Matches any part of the stored topic, including part of a word, and returns every matching row. When a meeting ID is also set, both must match.',
      },
    },

    operation: {
      input: (params) => {
        const meetingId = typeof params.meetingId === 'string' ? params.meetingId.trim() : ''
        const meetingTopic =
          typeof params.meetingTopic === 'string' ? params.meetingTopic.trim() : ''
        return {
          ...(meetingId ? { meetingId } : {}),
          ...(meetingTopic ? { meetingTopic } : {}),
        }
      },
    },

    outputs: {
      found: {
        type: 'boolean',
        description: 'Whether any stored summary matched',
      },
      summaries: {
        type: 'array',
        description: 'Stored summaries for the meeting ID or matching topic',
        items: {
          type: 'object',
          properties: summaryProperties,
        },
      },
    },
  }
