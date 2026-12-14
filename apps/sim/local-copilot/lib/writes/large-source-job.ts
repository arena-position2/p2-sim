/**
 * Large-source transform jobs: create a deck/doc from a long brief, or edit a
 * slide/page range. Full content stays in files/integrations; the model works
 * from an outline or a bounded working set.
 */

import { CREATE_FROM_DOCUMENT_SUPPRESSED_TOOLS } from '@/local-copilot/lib/writes/create-from-document-intent'
import {
  buildDiyCleanExtractContractHint,
  LARGE_SOURCE_OUTLINE_FILE,
  LARGE_SOURCE_SOURCE_TEXT_FILE,
} from '@/local-copilot/lib/writes/pdf-extract-text'

export {
  buildDiyCleanExtractContractHint,
  buildSourceTextFromPdfPages,
  cleanPdfExtractedText,
  isLargeSourceOutlinePath,
  isLargeSourceSourceTextPath,
  LARGE_SOURCE_OUTLINE_FILE,
  LARGE_SOURCE_SOURCE_TEXT_FILE,
} from '@/local-copilot/lib/writes/pdf-extract-text'

/** Same explore/sandbox strip as create-from-document once outline/emit is forced. */
export const CREATE_FROM_LARGE_SOURCE_SUPPRESSED_TOOLS = CREATE_FROM_DOCUMENT_SUPPRESSED_TOOLS

/** Create / prepare a deck, Google Slides, or presentation from a source. */
const CREATE_FROM_LARGE_SOURCE_SIGNAL =
  /\b(prepare|create|generate|build|make|produce|draft|convert|turn)\b[\s\S]{0,200}\b(deck|slide\s*deck|slides?|presentation|google\s*slides?|pptx|powerpoint)\b|\b(google\s*slides?|slide\s*deck|presentation)\b[\s\S]{0,80}\b(from|using|with)\b[\s\S]{0,80}\b(pdf|doc|document|upload|brief)\b/i

/** Edit / rewrite / analyse a numbered slide or page range. */
const EDIT_RANGE_SIGNAL =
  /\b(analy[sz]e|rewrite|revise|edit|update|improve|fix|regenerate)\b[\s\S]{0,160}\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b|\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b[\s\S]{0,100}\b(analy[sz]e|rewrite|revise|edit|update|improve|fix)\b/i

const GOOGLE_DOC_OR_SLIDES_URL = /docs\.google\.com\/(document|presentation|spreadsheets)\//i

/**
 * Skill / workflow names that imply a themed deck generator (e.g. Position2 template).
 * When matched, prefer run_workflow over DIY google_slides_create.
 */
const DECK_WORKFLOW_ROUTE_SIGNAL =
  /\b(deck|slides?|presentation|pptx|powerpoint|position\s*2|position2|themed\s*presentation|ppt\s*generator|template\s*generator|slide\s*generator)\b/i

/**
 * True when the user wants a new deck/Slides/presentation from a large source.
 */
export function looksLikeCreateFromLargeSourceIntent(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return CREATE_FROM_LARGE_SOURCE_SIGNAL.test(text)
}

/**
 * True when a loaded skill or workspace workflow is a deck/template generator.
 * Drives the skill-first route so Case-3 (run_workflow with Doc URL) is the
 * default whenever that path exists — not a lucky late pivot after export thrash.
 */
export function prefersDeckWorkflowRoute(options: {
  skillNames?: readonly string[]
  skillGuidance?: string | null
  workflowNames?: readonly string[]
}): boolean {
  const parts: string[] = []
  for (const name of options.skillNames ?? []) {
    if (name.trim()) parts.push(name)
  }
  for (const name of options.workflowNames ?? []) {
    if (name.trim()) parts.push(name)
  }
  const guidance = options.skillGuidance?.trim()
  if (guidance) parts.push(guidance)
  if (parts.length === 0) return false
  return DECK_WORKFLOW_ROUTE_SIGNAL.test(parts.join('\n'))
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

export type CreateFromLargeSourceRoute = 'workflow' | 'diy'

/**
 * System fence for create-from-large-source: durable ingest → outline → emit,
 * or skill/workflow-first when a deck generator is available.
 */
export function buildCreateFromLargeSourceJobSystemMessage(options?: {
  route?: CreateFromLargeSourceRoute
}): string {
  if (options?.route === 'workflow') {
    return (
      '[System] Create-from-large-source job — matching deck skill/workflow route (PREFERRED).\n' +
      '1) Call get_workflow_run_options then run_workflow on the deck/template workflow FIRST ' +
      '(from the loaded skill or workspaceWorkflows). Do this before DIY google_slides_create.\n' +
      '2) Pass workflow_input.input with the source Doc/PDF URL (or a durable files/… path) and ' +
      'any page range (e.g. "pages 3–13 ONLY"). files: [] is OK when the workflow can open the URL.\n' +
      '3) Do NOT thrash download_to_workspace_file on /api/files/serve/ or mount raw copilot/ keys. ' +
      'If you already exported via google_drive_export, use output.workspacePath under files/.\n' +
      '4) DIY google_slides_create / outline only if run_workflow fails or no matching workflow exists.\n' +
      '5) Return the presentation link from the workflow result. If page range was only instructed ' +
      '(not locally extracted), say so briefly — do not invent page fidelity.'
    )
  }

  return (
    '[System] Create-from-large-source job (deck/Slides/doc from a long brief) — DIY route ' +
    '(no matching deck skill/workflow). Do NOT try to hold the full PDF/Doc in chat context.\n' +
    '1) Ingest once: materialize uploads/… into files/…; for a Google Doc/Drive URL use ' +
    'authenticated google_docs_read / google_drive_export (PDF) — export results include ' +
    'workspacePath under files/ (promoted automatically). Never download_to_workspace_file on ' +
    '/api/files/serve/ or mount copilot/ keys.\n' +
    `2) Clean extract once (CRITICAL): ${buildDiyCleanExtractContractHint()} ` +
    `Canonical paths: files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} then files/…/${LARGE_SOURCE_OUTLINE_FILE}. ` +
    'After source-text exists, do NOT re-print pages into chat — you will thrash on truncation.\n' +
    `3) Outline once: create_file files/…/${LARGE_SOURCE_OUTLINE_FILE} with ## headings and ` +
    'bullets (one slide per heading). Emphasize bullets over paragraphs when the user asked ' +
    'for that. Do not put the full source-text into the outline file.\n' +
    '4) Emit in ONE or few batches (CRITICAL): list_integration_tools google_slides → ' +
    'google_slides_create once → prefer google_slides_batch_update with multiple createSlide ' +
    'requests for remaining shells (one atomic call). Then google_slides_write with mode=replace ' +
    `per ${LARGE_SOURCE_OUTLINE_FILE} slide IMMEDIATELY. Empty shells are not Done — do NOT ` +
    're-extract PDF pages after create. Do NOT fire many parallel google_slides_add_slide with ' +
    'the same args — they serialize and stall. Always keep/return the presentation URL.\n' +
    '5) Verify with google_slides_read (structureOnly or slideTextAfter) and return the link. ' +
    'If shells exist but content is incomplete, keep writing or share the link + remaining ' +
    'slide count (Continue) — never end silent after create.\n' +
    'Progress = google_slides_write (or run_workflow), not create/batch shells or artifact reloads.'
  )
}

export type CreateFromLargeSourceForcePhase = 'outline' | 'populate'

/**
 * Soft continuation when the model is still paging the source, or has shells
 * but has not written slide content yet.
 */
export function buildCreateFromLargeSourceContinuationMessage(options?: {
  route?: CreateFromLargeSourceRoute
  phase?: CreateFromLargeSourceForcePhase
}): string {
  if (options?.route === 'workflow') {
    return (
      '[System] Create-from-large-source: stop re-reading/exporting the source. A matching deck ' +
      'skill/workflow is available — call get_workflow_run_options then run_workflow NOW with the ' +
      'source Doc/PDF URL and page-range instructions in workflow_input.input. Do not create_file ' +
      'outline or google_slides_create this round unless the workflow run fails. ' +
      'read/grep/load_copilot_artifact are unavailable this round.'
    )
  }

  if (options?.phase === 'populate') {
    return (
      '[System] Create-from-large-source: slide shells already exist — stop re-extracting the ' +
      'source PDF/pages. Write content NOW with google_slides_write mode=replace (one call per ' +
      `slide, from files/…/${LARGE_SOURCE_OUTLINE_FILE} — or skim ${LARGE_SOURCE_SOURCE_TEXT_FILE} ` +
      'only if the outline is missing). Do NOT function_execute or load_copilot_artifact to ' +
      're-page the brief — those tools are unavailable this round. After writes, verify with ' +
      'google_slides_read / slideTextAfter and return the presentation URL. Empty shells are not Done.'
    )
  }

  return (
    '[System] Create-from-large-source: stop re-reading source pages into chat. ' +
    `If files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} is missing, run the clean extract once ` +
    `(newlines→spaces, outputs.files, tiny stdout). Then create_file NOW for ` +
    `files/…/${LARGE_SOURCE_OUTLINE_FILE} (## headings + bullets, one slide per heading), then ` +
    'list_integration_tools google_slides and emit via google_slides_create + ' +
    'google_slides_batch_update (multiple createSlide) + writes (mode=replace). ' +
    'Do not N× parallel google_slides_add_slide. ' +
    'Do not read/grep/load_copilot_artifact the source again — those tools are unavailable this ' +
    'round. Do not try to hold the full 20KB plan in context.'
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
    'google_slides_get_page or google_slides_read startSlide/endSlide. Optionally write ' +
    'files/…/edit-plan.md.\n' +
    '3) Write-back: google_slides_write with mode=replace and 0-based slideIndex for each ' +
    'target slide (append leaves old bullets).\n' +
    '4) Verify: check slideTextAfter (or re-read the same range) before saying Done.'
  )
}

/**
 * Soft continuation for range edit when the model re-reads everything.
 */
export function buildEditRangeContinuationMessage(): string {
  return (
    '[System] Edit-range: use structureOnly read (or TOC), then load ONLY the requested ' +
    'slide/page range, then write those slides back. Do not re-read the entire deck. ' +
    'Full-deck read/grep are unavailable this round — write the range now.'
  )
}

/**
 * Compact lattice reminder injected for large-source / range jobs.
 */
export function buildLargeDocumentJobLatticeHint(options?: {
  preferDeckWorkflow?: boolean
}): string {
  const createRow = options?.preferDeckWorkflow
    ? '- create_from_large_source: matching deck skill/workflow → run_workflow(URL + page range) first; DIY only on failure\n'
    : `- create_from_large_source: materialize → clean ${LARGE_SOURCE_SOURCE_TEXT_FILE} → ${LARGE_SOURCE_OUTLINE_FILE} → batch emit Slides/doc\n`
  return (
    '[System] Large-document job lattice — pick one row and keep a small working set:\n' +
    createRow +
    '- edit_range: structure (ids/titles) → load range only → write-back → verify\n' +
    '- edit_by_topic: TOC/search → matching ids → same write-back as edit_range\n' +
    '- analyze_qa: TOC or chunks → answer in chat (no full rewrite)\n' +
    '- global_rewrite: outline/rewrite-plan.md → apply in batches\n' +
    'Full content stays in files/ or Google; never paste the whole brief into one tool call.'
  )
}

function integrationToolIdFromResult(result: unknown): string {
  if (!result || typeof result !== 'object' || Array.isArray(result)) return ''
  const record = result as Record<string, unknown>
  if (typeof record.toolId === 'string') return record.toolId
  const output = record.output
  if (output && typeof output === 'object' && !Array.isArray(output)) {
    const nested = (output as Record<string, unknown>).toolId
    if (typeof nested === 'string') return nested
  }
  return ''
}

/** Presentation shell tools — create / add empty slides. Not content populate. */
const GOOGLE_SLIDES_SHELL_TOOL_IDS = new Set([
  'google_slides_create',
  'google_slides_add_slide',
  'google_slides_batch_update',
])

type LargeSourceToolRecord = { name: string; success: boolean; result?: unknown }

/**
 * Durable outline / plan file progress (create_file deck-outline, edit_content, …).
 */
export function turnHasLargeSourceOutlineProgress(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => {
    if (!record.success) return false
    return (
      record.name === 'create_file' ||
      record.name === 'workspace_file' ||
      record.name === 'edit_content'
    )
  })
}

/**
 * Empty slide shells exist (create / batch createSlide / add_slide).
 * Does NOT mean content was written — that is populate progress.
 */
export function turnHasLargeSourceShellProgress(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => {
    if (!record.success || record.name !== 'invoke_integration_tool') return false
    return GOOGLE_SLIDES_SHELL_TOOL_IDS.has(integrationToolIdFromResult(record.result))
  })
}

/**
 * Real deck content progress: google_slides_write or a successful deck workflow run.
 * Shells alone must not count — otherwise mid-stream suppress lifts and source re-page resumes.
 */
export function turnHasLargeSourcePopulateProgress(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => {
    if (!record.success) return false
    if (record.name === 'run_workflow') return true
    if (record.name === 'invoke_integration_tool') {
      return integrationToolIdFromResult(record.result) === 'google_slides_write'
    }
    return false
  })
}

/**
 * Any forward progress past raw extract (outline, shells, or populate).
 * Used by edit_range mid-stream; DIY create-from-large-source gates on populate instead.
 */
export function turnHasLargeSourceEmitProgress(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return (
    turnHasLargeSourceOutlineProgress(records) ||
    turnHasLargeSourceShellProgress(records) ||
    turnHasLargeSourcePopulateProgress(records)
  )
}

/**
 * Soft force until slide content (or workflow) exists — shells alone are not enough.
 */
export function shouldForceCreateFromLargeSourceContinuation(options: {
  postBuildToolMode: string
  isCreateFromLargeSourceJob: boolean
  forcedContinuations: number
  maxForcedContinuations: number
  round: number
  maxToolRounds: number
  /** True only after google_slides_write or run_workflow — not after create/batch shells. */
  hasPopulateProgress: boolean
}): boolean {
  if (!options.isCreateFromLargeSourceJob) return false
  if (options.postBuildToolMode !== 'all') return false
  if (options.hasPopulateProgress) return false
  if (options.forcedContinuations >= options.maxForcedContinuations) return false
  if (options.round >= options.maxToolRounds - 1) return false
  return true
}

/**
 * Which continuation copy to inject given current DIY progress.
 */
export function resolveCreateFromLargeSourceForcePhase(options: {
  hasShellProgress: boolean
  hasPopulateProgress: boolean
}): CreateFromLargeSourceForcePhase {
  if (options.hasPopulateProgress) return 'populate'
  if (options.hasShellProgress) return 'populate'
  return 'outline'
}

/**
 * Mid-stream: after extract or N inspects, strip explore until populate completes.
 * Shells must NOT clear this — otherwise function_execute re-paging resumes after create.
 */
export function shouldActivateCreateFromLargeSourceMidStreamSuppress(options: {
  turnJob: string
  alreadyActive: boolean
  inspectionCount: number
  inspectionsBeforeEmitNudge: number
  hasSuccessfulFunctionExecute: boolean
  /** True only after google_slides_write or run_workflow. */
  hasPopulateProgress: boolean
  forcedContinuations: number
  maxForcedContinuations: number
}): boolean {
  if (options.turnJob !== 'create_from_large_source') return false
  if (options.hasPopulateProgress) return false
  if (options.alreadyActive) return true
  if (options.forcedContinuations >= options.maxForcedContinuations) return false
  if (options.hasSuccessfulFunctionExecute) return true
  if (options.inspectionCount >= options.inspectionsBeforeEmitNudge) return true
  return false
}

/**
 * Soft force for edit_range when no range write-back happened.
 */
export function shouldForceEditRangeContinuation(options: {
  postBuildToolMode: string
  isEditRangeJob: boolean
  forcedContinuations: number
  maxForcedContinuations: number
  round: number
  maxToolRounds: number
  hasEmitProgress: boolean
}): boolean {
  if (!options.isEditRangeJob) return false
  if (options.postBuildToolMode !== 'all') return false
  if (options.hasEmitProgress) return false
  if (options.forcedContinuations >= options.maxForcedContinuations) return false
  if (options.round >= options.maxToolRounds - 1) return false
  return options.round >= 1
}

/**
 * Mid-stream edit_range: after N inspects without write-back, force range edit.
 */
export function shouldActivateEditRangeMidStreamSuppress(options: {
  turnJob: string
  alreadyActive: boolean
  inspectionCount: number
  inspectionsBeforeEmitNudge: number
  hasEmitProgress: boolean
  forcedContinuations: number
  maxForcedContinuations: number
}): boolean {
  if (options.turnJob !== 'edit_range') return false
  if (options.hasEmitProgress) return false
  if (options.alreadyActive) return true
  if (options.forcedContinuations >= options.maxForcedContinuations) return false
  if (options.inspectionCount >= options.inspectionsBeforeEmitNudge) return true
  return false
}

/**
 * After mid-stream force, strip explore/sandbox so paging cannot resume.
 */
export function filterCreateFromLargeSourceForcedTools<T extends { name: string }>(
  tools: T[],
  active: boolean
): T[] {
  if (!active) return tools
  const filtered = tools.filter((tool) => !CREATE_FROM_LARGE_SOURCE_SUPPRESSED_TOOLS.has(tool.name))
  return filtered.length > 0 ? filtered : tools
}
