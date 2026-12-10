/**
 * Large-source transform jobs: create a deck/doc from a long brief, or edit a
 * slide/page range. Full content stays in files/integrations; the model works
 * from an outline or a bounded working set.
 */

/** Create / prepare a deck, Google Slides, or presentation from a source. */
const CREATE_FROM_LARGE_SOURCE_SIGNAL =
  /\b(prepare|create|generate|build|make|produce|draft|convert|turn)\b[\s\S]{0,200}\b(deck|slide\s*deck|slides?|presentation|google\s*slides?|pptx|powerpoint)\b|\b(google\s*slides?|slide\s*deck|presentation)\b[\s\S]{0,80}\b(from|using|with)\b[\s\S]{0,80}\b(pdf|doc|document|upload|brief)\b/i

/** Edit / rewrite / analyse a numbered slide or page range. */
const EDIT_RANGE_SIGNAL =
  /\b(analy[sz]e|rewrite|revise|edit|update|improve|fix|regenerate)\b[\s\S]{0,160}\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b|\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b[\s\S]{0,100}\b(analy[sz]e|rewrite|revise|edit|update|improve|fix)\b/i

const GOOGLE_DOC_OR_SLIDES_URL = /docs\.google\.com\/(document|presentation|spreadsheets)\//i

/**
 * True when the user wants a new deck/Slides/presentation from a large source.
 */
export function looksLikeCreateFromLargeSourceIntent(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return CREATE_FROM_LARGE_SOURCE_SIGNAL.test(text)
}

/**
 * True when the user wants to analyse/rewrite a slide or page range.
 */
export function looksLikeEditRangeIntent(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return EDIT_RANGE_SIGNAL.test(text)
}

/**
 * True when the message points at a Google Docs/Slides/Sheets URL as source.
 */
export function hasGoogleWorkspaceSourceUrl(message: string): boolean {
  return GOOGLE_DOC_OR_SLIDES_URL.test(message)
}

/**
 * System fence for create-from-large-source: durable ingest → outline → emit.
 */
export function buildCreateFromLargeSourceJobSystemMessage(): string {
  return (
    '[System] Create-from-large-source job (deck/Slides/doc from a long brief). ' +
    'Do NOT try to hold the full PDF/Doc in chat context. Follow this pipeline:\n' +
    '1) Ingest once: materialize uploads/… into files/…; for a Google Doc/Drive URL use ' +
    'authenticated google_docs_read / google_drive_* (or export) into files/ — never ' +
    'download_to_workspace_file on an unauthenticated /api/files/serve/ URL.\n' +
    '2) Extract once: function_execute (or read slices) → durable files/…/source-text.txt ' +
    '(or plan-text.txt). After that file exists, stop re-paging the PDF/Doc body.\n' +
    '3) Outline once: create_file files/…/deck-outline.md with bullet sections (one slide ' +
    'per heading). Emphasize bullets over paragraphs when the user asked for that.\n' +
    '4) Emit in batches from the outline: prefer list_integration_tools({ integration: ' +
    '"google_slides" }) then google_slides_create / add_slide / write (or workspace PPTX ' +
    'then Drive upload). Do not invent tool ids. Do not require a Position2 workflow unless ' +
    'the user named one.\n' +
    '5) Verify with google_slides_read (structureOnly or the new slides) and return the link.\n' +
    'Progress = durable files + API writes, not reloading the same artifact.'
  )
}

/**
 * Soft continuation when the model is still paging the source.
 */
export function buildCreateFromLargeSourceContinuationMessage(): string {
  return (
    '[System] Create-from-large-source: stop re-reading the source. If source-text / ' +
    'plan-text is not written yet, extract to files/…/source-text.txt once. Otherwise ' +
    'create_file the deck-outline.md (bullets), then emit Google Slides from that outline. ' +
    'Do not load the full brief into context again.'
  )
}

/**
 * System fence for edit-range: structure → working set → write-back.
 */
export function buildEditRangeJobSystemMessage(): string {
  return (
    '[System] Edit-range job (analyse/rewrite specific slides or pages). ' +
    'Do NOT load the whole presentation/document into context.\n' +
    '1) Structure first: google_slides_read with structureOnly=true (titles + slide ids + ' +
    'indices only). For Docs page ranges, materialize/export to PDF or use heading map — ' +
    'plain Docs text has no reliable page numbers.\n' +
    '2) Working set: resolve the user range to slide object ids; load ONLY those via ' +
    'google_slides_get_page (or filtered reads). Optionally write files/…/edit-plan.md.\n' +
    '3) Write-back: rewrite/replace only those slides (batch write / replace).\n' +
    '4) Verify: re-read the same range only; return the link and what changed.'
  )
}

/**
 * Soft continuation for range edit when the model re-reads everything.
 */
export function buildEditRangeContinuationMessage(): string {
  return (
    '[System] Edit-range: use structureOnly read (or TOC), then load ONLY the requested ' +
    'slide/page range, then write those slides back. Do not re-read the entire deck.'
  )
}

/**
 * Compact lattice reminder injected for large-source / range jobs (and general
 * prompt). Unknown phrasings should still map to one of these rows.
 */
export function buildLargeDocumentJobLatticeHint(): string {
  return (
    '[System] Large-document job lattice — pick one row and keep a small working set:\n' +
    '- create_from_large_source: materialize → source-text → outline → emit Slides/doc in batches\n' +
    '- edit_range: structure (ids/titles) → load range only → write-back → verify\n' +
    '- edit_by_topic: TOC/search → matching ids → same write-back as edit_range\n' +
    '- analyze_qa: TOC or chunks → answer in chat (no full rewrite)\n' +
    '- global_rewrite: outline/rewrite-plan.md → apply in batches\n' +
    'Full content stays in files/ or Google; never paste the whole brief into one tool call.'
  )
}
