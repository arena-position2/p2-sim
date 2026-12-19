import { isRecordLike } from '@sim/utils/object'
import {
  isCitationTool,
  isWebResearchTool,
  toCitationResult,
} from '@/lib/mothership/chat/citation-evidence'

const WEB_SEARCH_DIGEST_TOOL = 'search_online'
const WEB_SEARCH_DIGEST_MAX_RESULTS = 5
const WEB_SEARCH_DIGEST_MAX_TITLE = 200
const WEB_SEARCH_DIGEST_MAX_LINK = 2048
const WEB_SEARCH_DIGEST_MAX_SNIPPET = 300
const WEB_SEARCH_DIGEST_MAX_QUERY = 300

function boundedString(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

/**
 * Bounded digest of a `search_online` result (query, source, top titles, links and
 * snippets) kept in stored history so a later turn can tell what the search returned
 * instead of seeing a bare `success` and concluding it found nothing.
 */
export function compactWebSearchDigest(toolName: string, raw: unknown): unknown {
  if (toolName !== WEB_SEARCH_DIGEST_TOOL) return undefined
  let output: unknown = raw
  if (typeof output === 'string') {
    try {
      output = JSON.parse(output)
    } catch {
      return undefined
    }
  }
  if (!isRecordLike(output) || output.success === false || !Array.isArray(output.results)) {
    return undefined
  }
  const results = output.results.slice(0, WEB_SEARCH_DIGEST_MAX_RESULTS).flatMap((entry) => {
    if (!isRecordLike(entry)) return []
    const title = boundedString(entry.title, WEB_SEARCH_DIGEST_MAX_TITLE)
    const link = boundedString(entry.link ?? entry.url, WEB_SEARCH_DIGEST_MAX_LINK)
    const snippet = boundedString(entry.snippet, WEB_SEARCH_DIGEST_MAX_SNIPPET)
    if (!title && !link) return []
    return [{ title, link, ...(snippet ? { snippet } : {}) }]
  })
  const query = boundedString(output.query, WEB_SEARCH_DIGEST_MAX_QUERY)
  const source = boundedString(output.source, 32)
  return {
    success: true,
    ...(query ? { query } : {}),
    ...(source ? { source } : {}),
    totalResults:
      typeof output.totalResults === 'number' ? output.totalResults : output.results.length,
    results,
  }
}

/**
 * Keeps only bounded display evidence when large retrieval results leave the live stream,
 * plus a partial-coverage marker so an empty timed-out search never reads as "No results".
 */
export function compactRetrievalCitations(toolName: string, raw: unknown): unknown {
  if (!isCitationTool(toolName)) return undefined
  let output: unknown = raw
  if (typeof output === 'string') {
    try {
      output = JSON.parse(output)
    } catch {
      return undefined
    }
  }
  if (!isRecordLike(output) || output.success === false) return undefined
  const data = isRecordLike(output.data) ? output.data : output
  const results = Array.isArray(data.results) ? data.results : [data]
  // A live document reference permits 4,000 characters, plus the document: citation prefix.
  const citations = results.slice(0, 50).flatMap((raw) => {
    const item = isRecordLike(raw) ? toCitationResult(toolName, raw) : raw
    if (
      !isRecordLike(item) ||
      typeof item.citationId !== 'string' ||
      item.citationId.length > 4009 ||
      typeof item.citationUrl !== 'string' ||
      item.citationUrl.length > 2048
    )
      return []
    const citation: Record<string, string> = {
      citationId: item.citationId,
      citationUrl: item.citationUrl,
    }
    for (const key of [
      'documentName',
      'knowledgeBaseName',
      'siteName',
      'connectorType',
      'author',
      'sourceModifiedAt',
      'sourceDate',
      'content',
    ]) {
      const value = item[key]
      if (typeof value === 'string') citation[key] = value.slice(0, 500)
    }
    return [citation]
  })
  if (citations.length === 0 && isWebResearchTool(toolName)) return undefined
  const partial = isRecordLike(data.retrieval) && data.retrieval.status === 'partial'
  return {
    success: true,
    data: { results: citations, ...(partial ? { retrieval: { status: 'partial' } } : {}) },
  }
}
