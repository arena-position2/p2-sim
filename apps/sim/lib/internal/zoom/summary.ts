import { db } from '@sim/db'
import { sql } from 'drizzle-orm'

const SUMMARY_ROW_LIMIT = 50

export interface ZoomSummaryRecord {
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

function asText(value: unknown): string | null {
  if (value == null) return null
  if (value instanceof Date) return value.toISOString()
  const text = String(value)
  return text.length > 0 ? text : null
}

function ilikeContains(value: string): string {
  const escaped = value.replace(/[\\%_]/g, (character) => `\\${character}`)
  return `%${escaped}%`
}

function mapSummaryRow(row: Record<string, unknown>): ZoomSummaryRecord {
  return {
    id: asText(row.id) ?? '',
    meetingUuid: asText(row.meeting_uuid),
    meetingTopic: asText(row.meeting_topic),
    meetingStartTime: asText(row.meeting_start_time),
    meetingEndTime: asText(row.meeting_end_time),
    summaryStartTime: asText(row.summary_start_time),
    summaryEndTime: asText(row.summary_end_time),
    summaryCreatedTime: asText(row.summary_created_time),
    summaryLastModifiedTime: asText(row.summary_last_modified_time),
    summaryTitle: asText(row.summary_title),
    summary: asText(row.summary),
    summaryDocUrl: asText(row.summary_doc_url),
    createdAt: asText(row.created_at),
    updatedAt: asText(row.updated_at),
    meetingId: asText(row.meeting_id),
  }
}

const SUMMARY_COLUMNS = sql`
  id,
  meeting_uuid,
  meeting_topic,
  meeting_start_time,
  meeting_end_time,
  summary_start_time,
  summary_end_time,
  summary_created_time,
  summary_last_modified_time,
  summary_title,
  summary,
  summary_doc_url,
  created_at,
  updated_at,
  meeting_id
`

/**
 * Reads stored Zoom meeting summaries. A meeting id is an exact match. A topic
 * is a case-insensitive partial match on `meeting_topic`.
 */
export async function findZoomSummaries(input: {
  meetingId?: string
  meetingTopic?: string
}): Promise<ZoomSummaryRecord[]> {
  const meetingId = input.meetingId?.trim()
  const meetingTopic = input.meetingTopic?.trim()
  if (!meetingId && !meetingTopic) {
    throw new Error('Enter a meeting ID or a meeting title.')
  }

  const rows = meetingId
    ? await db.execute(sql`
        SELECT ${SUMMARY_COLUMNS}
        FROM zoom_summary
        WHERE meeting_id::text = ${meetingId}
        ORDER BY meeting_start_time DESC NULLS LAST, created_at DESC NULLS LAST
        LIMIT ${SUMMARY_ROW_LIMIT}
      `)
    : await db.execute(sql`
        SELECT ${SUMMARY_COLUMNS}
        FROM zoom_summary
        WHERE meeting_topic ILIKE ${ilikeContains(meetingTopic ?? '')} ESCAPE '\\'
        ORDER BY meeting_start_time DESC NULLS LAST, created_at DESC NULLS LAST
        LIMIT ${SUMMARY_ROW_LIMIT}
      `)

  return [...rows].map((row) => mapSummaryRow(row as Record<string, unknown>))
}
