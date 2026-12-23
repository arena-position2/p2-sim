/**
 * Large-source transform jobs: create a deck/doc from a long brief, or edit a
 * slide/page range. Full content stays in files/integrations; the model works
 * from an outline or a bounded working set.
 */

import { CREATE_FROM_DOCUMENT_SUPPRESSED_TOOLS } from '@/local-copilot/lib/writes/create-from-document-intent'
import {
  buildDiyCleanExtractContractHint,
  buildTemplateCleanExtractContractHint,
  LARGE_SOURCE_OUTLINE_FILE,
  LARGE_SOURCE_SOURCE_TEXT_FILE,
} from '@/local-copilot/lib/writes/pdf-extract-text'

export {
  buildDiyCleanExtractContractHint,
  buildSourceTextFromPdfPages,
  buildTemplateCleanExtractContractHint,
  cleanPdfExtractedText,
  isLargeSourceOutlinePath,
  isLargeSourceSourceTextPath,
  LARGE_SOURCE_OUTLINE_FILE,
  LARGE_SOURCE_SOURCE_TEXT_FILE,
} from '@/local-copilot/lib/writes/pdf-extract-text'

/** Same explore/sandbox strip as create-from-document once outline/emit is forced. */
export const CREATE_FROM_LARGE_SOURCE_SUPPRESSED_TOOLS = CREATE_FROM_DOCUMENT_SUPPRESSED_TOOLS

/**
 * Workflow runners stripped on generic Doc→Slides (DIY) so a loaded Position2 skill
 * cannot call run_workflow unless the user named a template/theme.
 */
export const CREATE_FROM_LARGE_SOURCE_DIY_BLOCKED_WORKFLOW_TOOLS = new Set([
  'get_workflow_run_options',
  'run_workflow',
  'run_workflow_until_block',
])

/**
 * DIY Slides emit tools blocked on named-template asks so the model cannot
 * escape into a plain deck after get_workflow_run_options.
 */
export const TEMPLATE_BLOCKED_DIY_SLIDES_TOOL_IDS = new Set([
  'google_slides_create',
  'google_slides_add_slide',
  'google_slides_batch_update',
  'google_slides_write',
])

export function isDiySlidesToolBlockedForTemplate(toolId: string): boolean {
  return TEMPLATE_BLOCKED_DIY_SLIDES_TOOL_IDS.has(toolId.trim())
}

export function buildTemplateDiySlidesBlockedMessage(): string {
  return (
    'DIY Google Slides is blocked for this named-template ask. Call get_workflow_run_options ' +
    'then run_workflow on the named template generator with the extracted source-text as ' +
    'workflow_input. Do not google_slides_create / google_slides_write.'
  )
}

/** Create / prepare a deck, Google Slides, or presentation from a source. */
const CREATE_FROM_LARGE_SOURCE_SIGNAL =
  /\b(prepare|create|generate|build|make|produce|draft|convert|turn)\b[\s\S]{0,200}\b(deck|slide\s*deck|slides?|presentation|google\s*slides?|pptx|powerpoint)\b|\b(google\s*slides?|slide\s*deck|presentation)\b[\s\S]{0,80}\b(from|using|with)\b[\s\S]{0,80}\b(pdf|doc|document|upload|brief)\b/i

/** Edit / rewrite / analyse a numbered slide or page range. */
const EDIT_RANGE_SIGNAL =
  /\b(analy[sz]e|rewrite|revise|edit|update|improve|fix|regenerate)\b[\s\S]{0,160}\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b|\b((\d+\s*[-–—to]+\s*\d+|\d+)\s+(pages?|slides?)|(slides?|pages?)\s*(\d+\s*[-–—to]+\s*\d+|\d+))\b[\s\S]{0,100}\b(analy[sz]e|rewrite|revise|edit|update|improve|fix)\b/i

const GOOGLE_DOC_OR_SLIDES_URL = /docs\.google\.com\/(document|presentation|spreadsheets)\//i

/**
 * User named a deck template / theme / branded generator (e.g. Position2).
 * Generic "convert this Doc into slides" must stay DIY even when a deck skill is loaded.
 */
const DECK_TEMPLATE_ASK_SIGNAL =
  /\b(position\s*2|position2|p2\s+(template|theme|format|deck|brand)|branded\s+(deck|slides?|presentation)|themed\s+(deck|slides?|presentation)|(deck|slides?|presentation)\s+template|template\s+(deck|slides?|presentation|workflow|generator)|official\s+template|brand\s+template|deck\s+generator|template\s+generator)\b/i

/**
 * True when the user wants a new deck/Slides/presentation from a large source.
 */
export function looksLikeCreateFromLargeSourceIntent(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return CREATE_FROM_LARGE_SOURCE_SIGNAL.test(text)
}

/**
 * True when the user explicitly asked for a named template/theme (Position2, branded, etc.).
 * Skills alone must not satisfy this — only the user message.
 */
export function userAskedForDeckTemplate(message: string): boolean {
  const text = message.trim()
  if (!text) return false
  return DECK_TEMPLATE_ASK_SIGNAL.test(text)
}

/**
 * @deprecated Always false. DIY Google Slides is the create-from-large-source path.
 * Named-template asks use {@link userAskedForDeckTemplate}; skills do not flip the route.
 */
export function prefersDeckWorkflowRoute(_options?: {
  skillNames?: readonly string[]
  skillGuidance?: string | null
  workflowNames?: readonly string[]
}): boolean {
  return false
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

/** @deprecated Route is always DIY; kept for call-site compatibility. */
export type CreateFromLargeSourceRoute = 'diy'

/**
 * System fence for create-from-large-source: durable ingest → outline → Google Slides.
 * Generic asks are DIY only. Named template asks use the template workflow only —
 * {@link userAskedForDeckTemplate} must be true for this user message.
 */
export function buildCreateFromLargeSourceJobSystemMessage(options?: {
  route?: CreateFromLargeSourceRoute | 'workflow'
  /** True only when the user named a template/theme (e.g. Position2). */
  allowDeckWorkflow?: boolean
}): string {
  const allowDeckWorkflow = options?.allowDeckWorkflow === true

  if (allowDeckWorkflow) {
    return (
      '[System] Create-from-large-source job (named deck template/theme) — run the named ' +
      'template generator workflow. The workflow creates the themed presentation and fills ' +
      'slides. DIY google_slides_create / write is BLOCKED this turn.\n' +
      '1) Ingest once: materialize uploads/… into files/…; for a Google Doc/Drive URL use ' +
      'authenticated google_docs_read / google_drive_export (PDF) — export results include ' +
      'workspacePath under files/ (promoted automatically). Never download_to_workspace_file on ' +
      '/api/files/serve/ or mount copilot/ keys.\n' +
      `2) Clean extract once (CRITICAL): ${buildTemplateCleanExtractContractHint()} ` +
      `Canonical path: files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} (honor page/slide ranges).\n` +
      '3) get_workflow_run_options for the named template generator → run_workflow IMMEDIATELY ' +
      'with the extracted content (or a tight prompt from source-text) as workflow_input. ' +
      'Follow a matching loaded skill for workflow id/name. Do not stop after run options.\n' +
      '4) When run_workflow returns a presentation URL, return that link and STOP. If it says ' +
      'the run is continuing in the background (status running / executionId present), call ' +
      'query_logs with that executionId until the run finishes, then return the presentation ' +
      'URL from the logs/outputs.\n' +
      '5) Do NOT create_file a DIY deck-outline. Do NOT open a plain presentation. One themed ' +
      'deck from the workflow only.\n' +
      'Progress = run_workflow (or query_logs of that run) with a presentation URL — not DIY ' +
      'create/batch/write, not unrelated workflows, not artifact reloads.'
    )
  }

  return (
    '[System] Create-from-large-source job (deck/Slides from a long brief) — build Google Slides ' +
    'directly (DIY). Do NOT call get_workflow_run_options / run_workflow. Ignore loaded ' +
    'deck/template skills (e.g. Position2) that tell you to run a workflow — the user did not ' +
    'name a template. One DIY deck only. Do NOT try to hold the full PDF/Doc in chat context.\n' +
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
    'Progress = google_slides_write only — not create/batch shells, not run_workflow, not artifact reloads.'
  )
}

export type CreateFromLargeSourceForcePhase = 'outline' | 'populate' | 'workflow'

/**
 * Soft continuation when the model is still paging the source, or has shells
 * but has not written slide content yet. Named-template asks force the workflow path.
 */
export function buildCreateFromLargeSourceContinuationMessage(options?: {
  route?: CreateFromLargeSourceRoute | 'workflow'
  phase?: CreateFromLargeSourceForcePhase
  allowDeckWorkflow?: boolean
}): string {
  if (options?.allowDeckWorkflow || options?.phase === 'workflow') {
    return (
      '[System] Named-template deck: call get_workflow_run_options then run_workflow NOW with ' +
      `the extracted files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} content (honor any page range). ` +
      'Do NOT google_slides_create, google_slides_batch_update, or google_slides_write — the ' +
      'template workflow owns the themed deck. If a prior run_workflow is still in the ' +
      'background, call query_logs with its executionId until it finishes, then return the ' +
      'presentation URL. Do not ask the user to choose DIY vs template.'
    )
  }

  if (options?.phase === 'populate') {
    return (
      '[System] Create-from-large-source: slide shells already exist — stop re-extracting the ' +
      'source PDF/pages. Write content NOW with google_slides_write mode=replace (one call per ' +
      `slide, from files/…/${LARGE_SOURCE_OUTLINE_FILE} — or skim ${LARGE_SOURCE_SOURCE_TEXT_FILE} ` +
      'only if the outline is missing). Do NOT run_workflow, function_execute, or ' +
      'load_copilot_artifact to re-page the brief — explore/sandbox tools are unavailable this ' +
      'round. After writes, verify with google_slides_read / slideTextAfter and return the ' +
      'presentation URL. Empty shells are not Done.'
    )
  }

  return (
    '[System] Create-from-large-source: stop re-reading source pages into chat. Do NOT ' +
    'run_workflow for this ask. ' +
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
export function buildLargeDocumentJobLatticeHint(_options?: {
  preferDeckWorkflow?: boolean
}): string {
  return (
    '[System] Large-document job lattice — pick one row and keep a small working set:\n' +
    `- create_from_large_source (generic): materialize → clean ${LARGE_SOURCE_SOURCE_TEXT_FILE} → ` +
    `${LARGE_SOURCE_OUTLINE_FILE} → google_slides_create/batch → google_slides_write (DIY)\n` +
    `- create_from_large_source (named template): materialize → clean ${LARGE_SOURCE_SOURCE_TEXT_FILE} → ` +
    'run_workflow template generator → return presentation URL (no DIY Slides)\n' +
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
 * Real DIY deck content progress: google_slides_write, or a google_slides_batch_update that
 * put shapes/tables/images on a slide (see {@link collectSlidesBatchPopulatedPageIds}).
 * Shells and run_workflow must not count here — a random successful workflow was clearing
 * DIY force and blocking Slides (empty-deck / wrong-workflow regression).
 * Template asks use {@link turnHasLargeSourceDeckCompletion} for workflow URL success.
 */
export function turnHasLargeSourcePopulateProgress(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => {
    if (!record.success || record.name !== 'invoke_integration_tool') return false
    if (integrationToolIdFromResult(record.result) === 'google_slides_write') return true
    return readPopulatedSlideIds(record.result).length > 0
  })
}

function resultContainsPresentationUrl(result: unknown): boolean {
  if (result == null) return false
  try {
    return /docs\.google\.com\/presentation\//i.test(JSON.stringify(result))
  } catch {
    return false
  }
}

/**
 * Successful run_workflow (or query_logs of that run) that returned a Google Slides URL.
 * Only treat as deck completion when the user asked for a named template.
 */
export function turnHasSuccessfulPresentationWorkflow(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => {
    if (!record.success) return false
    if (record.name !== 'run_workflow' && record.name !== 'query_logs') return false
    return resultContainsPresentationUrl(record.result)
  })
}

/**
 * Durable deck success for force/suppress: DIY writes, or (template ask only) a
 * workflow that returned a presentation URL. Unrelated workflows never count.
 */
export function turnHasLargeSourceDeckCompletion(
  records: ReadonlyArray<LargeSourceToolRecord>,
  options?: { allowWorkflowCompletion?: boolean }
): boolean {
  if (turnHasLargeSourcePopulateProgress(records)) return true
  if (!options?.allowWorkflowCompletion) return false
  return turnHasSuccessfulPresentationWorkflow(records)
}

export const TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID = 'template:run_workflow'

function turnHasAttemptedRunWorkflow(records: ReadonlyArray<LargeSourceToolRecord>): boolean {
  return records.some((record) => record.name === 'run_workflow')
}

function turnHasSuccessfulWorkflowRunOptions(
  records: ReadonlyArray<LargeSourceToolRecord>
): boolean {
  return records.some((record) => record.name === 'get_workflow_run_options' && record.success)
}

function turnHasTemplateExtractProgress(records: ReadonlyArray<LargeSourceToolRecord>): boolean {
  if (turnHasLargeSourceOutlineProgress(records)) return true
  return records.some((record) => {
    if (!record.success) return false
    if (record.name === 'function_execute') return true
    if (record.name === 'invoke_integration_tool') {
      const toolId = integrationToolIdFromResult(record.result)
      return (
        toolId === 'google_drive_export' ||
        toolId === 'google_docs_read' ||
        toolId === 'google_drive_download'
      )
    }
    return false
  })
}

/**
 * Hard follow-up for named-template asks: must call run_workflow (after options
 * and/or extract). Cleared when a presentation URL arrives from the workflow.
 */
export function detectTemplateDeckMandatoryFollowUp(options: {
  allowDeckWorkflow: boolean
  records: ReadonlyArray<LargeSourceToolRecord>
}): { id: string; hint: string; resolveWith: string[] } | null {
  if (!options.allowDeckWorkflow) return null
  if (turnHasLargeSourceDeckCompletion(options.records, { allowWorkflowCompletion: true })) {
    return null
  }
  if (turnHasAttemptedRunWorkflow(options.records)) {
    // Background detach uses run_workflow:query-logs; do not re-nag run_workflow.
    return null
  }

  if (turnHasSuccessfulWorkflowRunOptions(options.records)) {
    return {
      id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
      hint:
        'Named-template ask: you already loaded run options. Call run_workflow NOW with the ' +
        `extracted files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} (or page-range extract) as ` +
        'workflow_input. Do not google_slides_create / DIY a plain deck.',
      resolveWith: ['run_workflow'],
    }
  }

  if (turnHasTemplateExtractProgress(options.records)) {
    return {
      id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
      hint:
        'Named-template ask: source extract is ready. Call get_workflow_run_options then ' +
        'run_workflow on the named template generator with that content as workflow_input. ' +
        'Do not google_slides_create / DIY a plain deck.',
      resolveWith: ['get_workflow_run_options', 'run_workflow'],
    }
  }

  return null
}

type TemplateFollowUpItem = {
  id: string
  hint: string
  resolveWith: string[]
}

/**
 * Merge template run_workflow follow-up into pending list.
 * Replaces when extract/options demand it; clears after run_workflow / deck URL;
 * keeps an existing DIY-block follow-up when extract is not ready yet.
 */
export function mergeTemplateDeckMandatoryFollowUp<T extends TemplateFollowUpItem>(
  pending: T[],
  options: {
    allowDeckWorkflow: boolean
    records: ReadonlyArray<LargeSourceToolRecord>
  }
): T[] {
  if (!options.allowDeckWorkflow) return pending

  const templateFollowUp = detectTemplateDeckMandatoryFollowUp(options)
  if (templateFollowUp) {
    return [
      ...pending.filter((item) => item.id !== TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID),
      templateFollowUp as T,
    ]
  }

  if (
    turnHasLargeSourceDeckCompletion(options.records, { allowWorkflowCompletion: true }) ||
    turnHasAttemptedRunWorkflow(options.records)
  ) {
    return pending.filter((item) => item.id !== TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID)
  }

  return pending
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
 * Soft force until durable deck success — shells alone are not enough.
 */
export function shouldForceCreateFromLargeSourceContinuation(options: {
  postBuildToolMode: string
  isCreateFromLargeSourceJob: boolean
  forcedContinuations: number
  maxForcedContinuations: number
  round: number
  maxToolRounds: number
  /**
   * True after google_slides_write, or (template ask) run_workflow with a presentation URL.
   * Prefer {@link turnHasLargeSourceDeckCompletion}.
   */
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
 * Which continuation copy to inject given current DIY / template progress.
 */
export function resolveCreateFromLargeSourceForcePhase(options: {
  hasShellProgress: boolean
  hasPopulateProgress: boolean
  /** Named-template asks always force the workflow path. */
  allowDeckWorkflow?: boolean
}): CreateFromLargeSourceForcePhase {
  if (options.allowDeckWorkflow) return 'workflow'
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
  /** True only after google_slides_write. */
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

/**
 * Generic Doc→Slides: remove workflow runners for the whole turn so a loaded
 * deck skill cannot run Position2 unless the user named that template.
 */
export function filterCreateFromLargeSourceDiyWorkflowTools<T extends { name: string }>(
  tools: T[],
  options: {
    isCreateFromLargeSourceJob: boolean
    allowDeckWorkflow: boolean
    /** Editing an existing deck: no generator workflow may run, whatever the job. */
    blockForDeckEdit?: boolean
  }
): T[] {
  const blocked =
    options.blockForDeckEdit || (options.isCreateFromLargeSourceJob && !options.allowDeckWorkflow)
  if (!blocked) return tools
  const filtered = tools.filter(
    (tool) => !CREATE_FROM_LARGE_SOURCE_DIY_BLOCKED_WORKFLOW_TOOLS.has(tool.name)
  )
  return filtered.length > 0 ? filtered : tools
}

export interface GoogleSlidesPresentationRef {
  presentationId: string
  url: string
  title?: string
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return value as Record<string, unknown>
}

function presentationUrlFromId(presentationId: string): string {
  return `https://docs.google.com/presentation/d/${presentationId}/edit`
}

function readPresentationFields(node: unknown): {
  presentationId: string
  url: string
  title: string
} {
  const record = asRecord(node)
  const metadata = asRecord(record.metadata)
  const nestedOutput = asRecord(record.output)
  const nestedMeta = asRecord(nestedOutput.metadata)
  const presentationId =
    (typeof metadata.presentationId === 'string' && metadata.presentationId.trim()) ||
    (typeof nestedMeta.presentationId === 'string' && nestedMeta.presentationId.trim()) ||
    (typeof record.presentationId === 'string' && record.presentationId.trim()) ||
    ''
  const url =
    (typeof metadata.url === 'string' && metadata.url.trim()) ||
    (typeof nestedMeta.url === 'string' && nestedMeta.url.trim()) ||
    (typeof record.url === 'string' && record.url.trim()) ||
    (presentationId ? presentationUrlFromId(presentationId) : '')
  const title =
    (typeof metadata.title === 'string' && metadata.title.trim()) ||
    (typeof nestedMeta.title === 'string' && nestedMeta.title.trim()) ||
    ''
  return { presentationId, url, title }
}

/**
 * Presentation id/url from successful Slides create/add/batch/write results this turn.
 */
export function extractGoogleSlidesPresentationRef(
  records: ReadonlyArray<LargeSourceToolRecord>
): GoogleSlidesPresentationRef | null {
  let found: GoogleSlidesPresentationRef | null = null
  for (const record of records) {
    if (!record.success || record.name !== 'invoke_integration_tool') continue
    const toolId = integrationToolIdFromResult(record.result)
    if (
      toolId !== 'google_slides_create' &&
      toolId !== 'google_slides_add_slide' &&
      toolId !== 'google_slides_batch_update' &&
      toolId !== 'google_slides_write' &&
      toolId !== 'google_slides_read'
    ) {
      continue
    }
    const payload = asRecord(record.result)
    const fields = readPresentationFields(payload.output)
    const fallback = readPresentationFields(payload)
    const presentationId = fields.presentationId || fallback.presentationId
    const url = fields.url || fallback.url
    const title = fields.title || fallback.title
    if (!presentationId && !url) continue
    const id = presentationId || (url.match(/\/presentation\/d\/([^/]+)/)?.[1] ?? '')
    if (!id && !url) continue
    found = {
      presentationId: id,
      url: url || (id ? presentationUrlFromId(id) : ''),
      ...(title ? { title } : {}),
    }
    if (toolId === 'google_slides_create' && found.url) return found
  }
  return found
}

function countCreateSlideReplies(output: unknown): number {
  const record = asRecord(output)
  const nested = asRecord(record.output)
  const replies = Array.isArray(record.replies)
    ? record.replies
    : Array.isArray(nested.replies)
      ? nested.replies
      : []
  let count = 0
  for (const reply of replies) {
    if (reply && typeof reply === 'object' && !Array.isArray(reply) && 'createSlide' in reply) {
      count += 1
    }
  }
  return count
}

/**
 * Approximate slide shells created this turn (create + add_slide + batch createSlide).
 */
export function countGoogleSlidesShellSlides(
  records: ReadonlyArray<LargeSourceToolRecord>
): number {
  let count = 0
  for (const record of records) {
    if (!record.success || record.name !== 'invoke_integration_tool') continue
    const toolId = integrationToolIdFromResult(record.result)
    if (toolId === 'google_slides_create') {
      // A reused create (same deck returned again) adds no new shell to populate.
      if (asRecord(record.result).reused !== true) count += 1
      continue
    }
    if (toolId === 'google_slides_add_slide') {
      count += 1
      continue
    }
    if (toolId === 'google_slides_batch_update') {
      count += countCreateSlideReplies(asRecord(record.result).output)
    }
  }
  return count
}

const SLIDE_CONTENT_BATCH_REQUESTS = [
  'createShape',
  'createTable',
  'createImage',
  'createLine',
  'createVideo',
  'createSheetsChart',
] as const

/**
 * Slides a `google_slides_batch_update` puts content on: the `pageObjectId` of each
 * create-shape/table/image/line request. `createSlide` alone is an empty shell.
 */
export function collectSlidesBatchPopulatedPageIds(params: unknown): string[] {
  let requests: unknown = asRecord(params).requests
  if (typeof requests === 'string') {
    try {
      requests = JSON.parse(requests)
    } catch {
      return []
    }
  }
  if (!Array.isArray(requests)) return []
  const ids = new Set<string>()
  for (const request of requests) {
    const body = asRecord(request)
    for (const key of SLIDE_CONTENT_BATCH_REQUESTS) {
      const pageId = asRecord(asRecord(body[key]).elementProperties).pageObjectId
      if (typeof pageId === 'string' && pageId.trim()) ids.add(pageId.trim())
    }
  }
  return [...ids]
}

function readPopulatedSlideIds(result: unknown): string[] {
  const ids = asRecord(result).populatedSlideIds
  return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : []
}

/**
 * Keys of the slides one Slides tool call put content on, recorded on its result as
 * `populatedSlideIds`: `page:<id>` per batch-updated page, `index:<n>` for a `google_slides_write`
 * slide, and `index:0` for a `google_slides_create` that carried title content.
 */
export function collectSlidesPopulatedKeys(toolId: string, params: unknown): string[] {
  const record = asRecord(params)
  if (toolId === 'google_slides_batch_update') {
    return collectSlidesBatchPopulatedPageIds(params).map((id) => `page:${id}`)
  }
  if (toolId === 'google_slides_create') {
    return typeof record.content === 'string' && record.content.trim() ? ['index:0'] : []
  }
  if (toolId === 'google_slides_write') {
    const index = record.slideIndex
    return typeof index === 'number' && Number.isInteger(index) && index >= 0
      ? [`index:${index}`]
      : []
  }
  return []
}

/**
 * Distinct slides given content this turn. A repeated write to one slide counts once; a write
 * with no recorded slide index (older results) counts as one slide.
 */
export function countPopulatedSlides(records: ReadonlyArray<LargeSourceToolRecord>): number {
  const keys = new Set<string>()
  let unkeyedWrites = 0
  for (const record of records) {
    if (!record.success || record.name !== 'invoke_integration_tool') continue
    const ids = readPopulatedSlideIds(record.result)
    for (const id of ids) keys.add(id)
    if (ids.length === 0 && integrationToolIdFromResult(record.result) === 'google_slides_write') {
      unkeyedWrites += 1
    }
  }
  return keys.size + unkeyedWrites
}

/** Successful google_slides_write calls this turn. */
export function countGoogleSlidesWriteCalls(records: ReadonlyArray<LargeSourceToolRecord>): number {
  let count = 0
  for (const record of records) {
    if (!record.success || record.name !== 'invoke_integration_tool') continue
    if (integrationToolIdFromResult(record.result) === 'google_slides_write') count += 1
  }
  return count
}

/**
 * Slides still needing content: shells − writes. Null when no presentation this turn.
 */
export function estimateRemainingSlidesToPopulate(
  records: ReadonlyArray<LargeSourceToolRecord>
): number | null {
  if (!extractGoogleSlidesPresentationRef(records)) return null
  const shells = countGoogleSlidesShellSlides(records)
  const populated = countPopulatedSlides(records)
  if (shells <= 0) {
    // Presentation known (e.g. write/read only) but no shell ops — treat as unfinished if no writes.
    return populated > 0 ? 0 : null
  }
  return Math.max(0, shells - populated)
}

const PRESENTATION_URL_PATTERN = /docs\.google\.com\/presentation\/d\//i
const CONTINUE_FILL_PATTERN = /\bcontinue\b/i

/**
 * True when create-from-large-source still owes the user a link + Continue closer.
 * Named-template asks skip DIY incomplete closers — the workflow owns the deck.
 */
export function shouldEmitIncompleteLargeSourceCloser(options: {
  isCreateFromLargeSourceJob: boolean
  records: ReadonlyArray<LargeSourceToolRecord>
  visibleText: string
  allowDeckWorkflow?: boolean
}): boolean {
  if (!options.isCreateFromLargeSourceJob) return false
  if (options.allowDeckWorkflow) return false
  const remaining = estimateRemainingSlidesToPopulate(options.records)
  if (remaining === null) return false
  if (remaining <= 0) return false
  const presentation = extractGoogleSlidesPresentationRef(options.records)
  if (!presentation?.url) return false

  const visible = options.visibleText.trim()
  if (!visible) return true
  const hasUrl =
    PRESENTATION_URL_PATTERN.test(visible) ||
    (presentation.presentationId.length > 0 && visible.includes(presentation.presentationId))
  const asksContinue = CONTINUE_FILL_PATTERN.test(visible)
  // Already a proper incomplete closer.
  if (hasUrl && asksContinue) return false
  // Model claimed Done with a link but shells still outnumber writes — still nudge Continue.
  if (hasUrl && remaining > 0) return true
  return true
}

/**
 * User-facing incomplete deck closer: presentation URL + remaining count + Continue.
 * Prefer this over generic "couldn't finish" when a presentation already exists.
 */
export function buildIncompleteLargeSourceCloserMessage(options: {
  records: ReadonlyArray<LargeSourceToolRecord>
  /** False when the deck was created outside a large-source job (no outline file to resume from). */
  hasOutline?: boolean
  /** True when the reply already shows the deck link, so the closer must not repeat it. */
  omitLink?: boolean
}): string | null {
  const presentation = extractGoogleSlidesPresentationRef(options.records)
  if (!presentation?.url) return null
  const remaining = estimateRemainingSlidesToPopulate(options.records)
  if (remaining === null || remaining <= 0) return null

  const populated = countPopulatedSlides(options.records)
  const titleBit = presentation.title ? ` (“${presentation.title}”)` : ''
  const progressBit =
    populated > 0
      ? `I filled ${populated} slide${populated === 1 ? '' : 's'} so far`
      : 'Slide shells are ready but content is not finished yet'
  const opening = options.omitLink
    ? `${progressBit}.\n\n`
    : `${progressBit}${titleBit}. Open the deck here:\n${presentation.url}\n\n`

  return (
    opening +
    `About ${remaining} slide${remaining === 1 ? '' : 's'} still need content. ` +
    (options.hasOutline === false
      ? 'Reply "Continue" and I will keep filling the slides.'
      : 'Reply "Continue" and I will keep writing from the outline — do not re-upload the source.')
  )
}

/**
 * A stop (stagnation / loop guard) after a presentation was created must hand back the
 * deck link, never a generic "re-run the workflow" line — for any job, not only
 * create-from-large-source.
 */
export function resolveLargeSourceStopOrCloserMessage(options: {
  isCreateFromLargeSourceJob: boolean
  records: ReadonlyArray<LargeSourceToolRecord>
  fallbackMessage: string | null
}): string | null {
  const closer = buildIncompleteLargeSourceCloserMessage({
    records: options.records,
    hasOutline: options.isCreateFromLargeSourceJob,
  })
  if (closer) return closer
  return buildStoppedDeckMessage(options.records) ?? options.fallbackMessage
}

/**
 * Stop message for a turn that changed an existing deck but cannot say how many slides remain
 * (no shells were created this turn): the link plus a Continue prompt, never a bare failure line.
 */
function buildStoppedDeckMessage(records: ReadonlyArray<LargeSourceToolRecord>): string | null {
  const presentation = extractGoogleSlidesPresentationRef(records)
  if (!presentation?.url) return null
  const populated = countPopulatedSlides(records)
  if (populated <= 0) return null
  const titleBit = presentation.title ? ` (“${presentation.title}”)` : ''
  return (
    `I updated ${populated} slide${populated === 1 ? '' : 's'} in the deck${titleBit} but stopped before finishing. ` +
    `Open the deck here:\n${presentation.url}\n\n` +
    'Reply "Continue" and I will pick up from where the deck stands.'
  )
}

/**
 * Finish-turn gate: emit/replace with incomplete closer when the turn stops mid-deck.
 */
export function shouldEnsureIncompleteLargeSourceClosingMessage(options: {
  isCreateFromLargeSourceJob: boolean
  records: ReadonlyArray<LargeSourceToolRecord>
  streamedUserFacingText: string
  allowDeckWorkflow?: boolean
}): boolean {
  return shouldEmitIncompleteLargeSourceCloser({
    isCreateFromLargeSourceJob: options.isCreateFromLargeSourceJob,
    records: options.records,
    visibleText: options.streamedUserFacingText,
    allowDeckWorkflow: options.allowDeckWorkflow,
  })
}

/**
 * Real external gates the user must act on — never suppress these as false settles
 * on the *first* ask. Duplicate same-family asks are deduped separately.
 */
export function isRealUserFacingBlockerNarration(text: string): boolean {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized) return false
  if (/\b(permission denied|not authorized|access denied|403)\b/i.test(normalized)) {
    return true
  }
  const asksAuth =
    /\b(connect|authorize|authorise|oauth|sign[\s-]?in|log[\s-]?in)\b/i.test(normalized) &&
    /\b(google|drive|docs|slides|gmail|slack|sheets|account|credential|integration)\b/i.test(
      normalized
    )
  return asksAuth
}

/**
 * Fingerprint for OAuth / external-blocker settles so we can dedupe repeats this turn.
 * Null when the text is not a blocker-style settle.
 */
export function resolveBlockerFingerprint(text: string): string | null {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized || normalized.length < 40) return null

  const lower = normalized.toLowerCase()
  const oauthish =
    isRealUserFacingBlockerNarration(normalized) ||
    (/\b(connect|authorize|authorise|sign[\s-]?in)\b/i.test(normalized) &&
      /\b(drive|gmail|slack|sheets|docs|integration|credential)\b/i.test(normalized))

  if (oauthish) {
    if (/\bgoogle[\s-]?drive\b|\bdrive\b/i.test(lower)) return 'oauth:google-drive'
    if (/\bgmail\b|google[\s-]?email/i.test(lower)) return 'oauth:gmail'
    if (/\bslack\b/i.test(lower)) return 'oauth:slack'
    if (/\bsheets?\b/i.test(lower)) return 'oauth:google-sheets'
    if (/\bdocs?\b/i.test(lower)) return 'oauth:google-docs'
    return 'oauth:generic'
  }

  // Repeated "still blocked" essays without a fresh tool path.
  if (
    /\b(i'?m |i am )?(still )?blocked\b/i.test(normalized) ||
    /\bnothing has changed\b/i.test(normalized)
  ) {
    if (/\bdrive\b/i.test(lower)) return 'oauth:google-drive'
    return 'blocker:generic'
  }

  return null
}

/** True when previous and next prose ask the same external-blocker family. */
export function isDuplicateBlockerSettle(previous: string, next: string): boolean {
  const prevFp = resolveBlockerFingerprint(previous)
  const nextFp = resolveBlockerFingerprint(next)
  if (!prevFp || !nextFp) return false
  return prevFp === nextFp
}

/**
 * Hold streaming when this turn already showed the same OAuth/blocker ask.
 * First ask still streams; paraphrases of the same family do not.
 */
export function shouldHoldDuplicateBlockerProse(options: {
  display: string
  alreadyStreamedText: string
}): boolean {
  if (!options.alreadyStreamedText.trim()) return false
  if (!options.display.trim()) return false
  return isDuplicateBlockerSettle(options.alreadyStreamedText, options.display)
}

/**
 * Stop force-continuing tools after a real Connect/blocker settle this turn.
 * Resets on the next user message (new orchestrator run). Does not block a
 * different provider fingerprint or a later turn after the user says Connected.
 */
export function shouldSuppressToolForceAfterBlockerSettle(options: {
  streamedUserFacingText: string
  roundDisplayText: string
}): boolean {
  const streamed = options.streamedUserFacingText.trim()
  const round = options.roundDisplayText.trim()
  if (round && isRealUserFacingBlockerNarration(round)) return true
  if (streamed && isRealUserFacingBlockerNarration(streamed)) return true
  if (streamed && round && isDuplicateBlockerSettle(streamed, round)) return true
  return false
}

/**
 * Mid-turn prose that waits on the user while Copilot could still act (Layer 2).
 * Incomplete closer (URL + Continue) and real OAuth prompts are excluded.
 */
export function isLikelyFalseSettleNarration(text: string): boolean {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized || normalized.length < 40) return false
  if (isRealUserFacingBlockerNarration(normalized)) return false

  // Valid incomplete/finish closer — not a false settle.
  if (
    PRESENTATION_URL_PATTERN.test(normalized) &&
    CONTINUE_FILL_PATTERN.test(normalized) &&
    !/\bwhich (do you|would you)\b/i.test(normalized) &&
    !/\bhow (would|do) you (like|want) to proceed\b/i.test(normalized)
  ) {
    return false
  }

  const asksChoice =
    /\bwhich (do you|would you|option)\b/i.test(normalized) ||
    /\bhow (would|do) you (like|want) to proceed\b/i.test(normalized) ||
    /\b(two ways|two options|option [12])\b/i.test(normalized) ||
    /\b(workflow|generator|template).{0,48}\b(or|vs\.?|versus)\b.{0,48}\b(diy|direct|manual|plain)\b/i.test(
      normalized
    ) ||
    /\b(diy|direct|manual|plain).{0,48}\b(or|vs\.?|versus)\b.{0,48}\b(workflow|generator|template)\b/i.test(
      normalized
    )

  const asksPaste =
    /\b(paste|resend|share|provide)\b[\s\S]{0,48}\b(content|pages?|text|titles?|details|source)\b/i.test(
      normalized
    )

  const claimsBlocked =
    /\b(i'?m blocked|i am blocked|i'?m stuck|i am stuck)\b/i.test(normalized) ||
    /\b(can'?t|cannot|unable to) (proceed|continue|finish|read|load|access|build)\b/i.test(
      normalized
    ) ||
    /\b(isn'?t|is not|not) available (in this|this|right now|for)\b/i.test(normalized) ||
    /\bartifact[- ]load/i.test(normalized)

  const defersNextTurn =
    /\b(retry|try again) (in )?the next turn\b/i.test(normalized) ||
    /\bif .{0,60}(available|works).{0,40}(then|i'?ll)\b/i.test(normalized)

  const confessesConflict =
    /\b(conflict|contradict|haven'?t resolved)\b/i.test(normalized) &&
    /\b(skill|system|instruction|hint)\b/i.test(normalized)

  return asksChoice || asksPaste || claimsBlocked || defersNextTurn || confessesConflict
}

/**
 * True when create-from-large-source has not reached a durable done state yet.
 */
export function isCreateFromLargeSourceJobIncomplete(
  records: ReadonlyArray<LargeSourceToolRecord>,
  options?: { allowWorkflowCompletion?: boolean }
): boolean {
  const remaining = estimateRemainingSlidesToPopulate(records)
  if (remaining !== null && remaining > 0) return true
  if (turnHasLargeSourcePopulateProgress(records) && (remaining === null || remaining === 0)) {
    return false
  }
  // Named-template ask: workflow returned a presentation URL and no DIY shells remain.
  if (
    options?.allowWorkflowCompletion &&
    turnHasSuccessfulPresentationWorkflow(records) &&
    remaining === null
  ) {
    return false
  }
  return !turnHasLargeSourcePopulateProgress(records)
}

/**
 * Layer 1+2+3: text-only settle that waits on the user while the deck job is still open.
 */
export function shouldForceContinueAfterFalseSettle(options: {
  postBuildToolMode: string
  isCreateFromLargeSourceJob: boolean
  hasToolCallsThisRound: boolean
  forcedContinuations: number
  maxForcedContinuations: number
  round: number
  maxToolRounds: number
  records: ReadonlyArray<LargeSourceToolRecord>
  roundDisplayText: string
  allowWorkflowCompletion?: boolean
}): boolean {
  if (!options.isCreateFromLargeSourceJob) return false
  if (options.postBuildToolMode !== 'all') return false
  if (options.hasToolCallsThisRound) return false
  if (options.forcedContinuations >= options.maxForcedContinuations) return false
  if (options.round >= options.maxToolRounds - 1) return false

  const text = options.roundDisplayText.trim()
  if (!text) return false
  if (isRealUserFacingBlockerNarration(text)) return false
  if (
    !isCreateFromLargeSourceJobIncomplete(options.records, {
      allowWorkflowCompletion: options.allowWorkflowCompletion,
    })
  ) {
    return false
  }

  if (isLikelyFalseSettleNarration(text)) return true
  // Structural: long incomplete answer that ends by asking the user.
  if (text.length >= 80 && /\?\s*$/.test(text)) return true
  return false
}

/**
 * Silent continue after a false settle — same pipeline as large-source force, plus
 * an explicit ban on asking the user mid-run.
 */
export function buildFalseSettleContinuationMessage(options?: {
  phase?: CreateFromLargeSourceForcePhase
  allowDeckWorkflow?: boolean
}): string {
  return (
    buildCreateFromLargeSourceContinuationMessage({
      phase: options?.phase,
      allowDeckWorkflow: options?.allowDeckWorkflow,
    }) +
    ' Do NOT ask the user to choose, paste content, or wait for the next turn — call tools ' +
    'now and stay silent until the deck link (or remaining-slide Continue closer) is ready.'
  )
}

/**
 * Finish-turn replacement when a false settle leaked into the visible bubble.
 */
export function resolveFalseSettleFinishReplacement(options: {
  isCreateFromLargeSourceJob: boolean
  records: ReadonlyArray<LargeSourceToolRecord>
  visibleText: string
  allowDeckWorkflow?: boolean
}): string | null {
  if (!options.isCreateFromLargeSourceJob) return null
  if (!isLikelyFalseSettleNarration(options.visibleText)) return null

  if (!options.allowDeckWorkflow) {
    const incomplete = buildIncompleteLargeSourceCloserMessage({ records: options.records })
    if (incomplete) return incomplete
  }

  if (
    turnHasLargeSourceDeckCompletion(options.records, {
      allowWorkflowCompletion: options.allowDeckWorkflow,
    })
  ) {
    const presentation = extractGoogleSlidesPresentationRef(options.records)
    if (presentation?.url) {
      return `Your Google Slides deck is ready:\n${presentation.url}`
    }
    return (
      'Your themed deck from the template generator is ready. Open the presentation URL from ' +
      'the workflow run (or Logs) if it is not already linked above.'
    )
  }

  const presentation = extractGoogleSlidesPresentationRef(options.records)
  if (presentation?.url && !options.allowDeckWorkflow) {
    return (
      `I made partial progress on the deck:\n${presentation.url}\n\n` +
      'Reply "Continue" and I will keep going from the outline — do not re-upload the source.'
    )
  }
  if (options.allowDeckWorkflow) {
    return (
      'I have not finished the themed deck yet. Reply "Continue" and I will run (or check) the ' +
      'template generator from the saved extract — do not re-upload the source.'
    )
  }
  return (
    'I have not finished the deck yet. Reply "Continue" and I will pick up from the saved ' +
    'extract/outline — do not re-upload the source.'
  )
}

/**
 * True when the previous round was a forced continuation and this round is text-only:
 * the model declined the nudge, so forcing again only repeats the same answer.
 */
export function isLargeSourceForceStalled(forcedAtRound: number | null, round: number): boolean {
  return forcedAtRound !== null && round === forcedAtRound + 1
}

function presentationIdsInText(text: string): Set<string> {
  const ids = new Set<string>()
  for (const match of text.matchAll(/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/g)) {
    if (match[1]) ids.add(match[1])
  }
  return ids
}

/**
 * Hold a reply to a forced continuation that only restates a deck link the user already saw
 * this turn.
 */
export function shouldHoldRepeatedDeckReply(options: {
  afterForcedRound: boolean
  display: string
  alreadyStreamedText: string
}): boolean {
  if (!options.afterForcedRound) return false
  const shown = presentationIdsInText(options.alreadyStreamedText)
  if (shown.size === 0) return false
  for (const id of presentationIdsInText(options.display)) {
    if (shown.has(id)) return true
  }
  return false
}
