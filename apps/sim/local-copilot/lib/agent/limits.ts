/**
 * Loop limits for the Arena Copilot agent turn.
 *
 * These live outside the orchestrator because the system prompt states several
 * of them to the model verbatim — keeping one definition stops the prompt and
 * the enforcing code from drifting apart.
 */

/** Forced follow-up rounds before the turn stops chasing mandatory follow-ups. */
export const MAX_FORCED_FOLLOW_UP_ROUNDS = 6

/**
 * Failed `oauth_get_auth_link` calls in one turn before we drop the oauth
 * follow-up and settle with the Integrations fallback (no more thrash).
 */
export const MAX_OAUTH_AUTH_LINK_FAILURES = 2

/** Cap for "I am applying…" prose with no tool call — avoid infinite nudge loops. */
export const MAX_INTENT_CONTINUATION_ROUNDS = 5

/**
 * After query_logs / get_execution_logs / explain_error, force at most one more
 * model round so the turn does not settle on tool rows with an empty bubble.
 */
export const MAX_DEBUG_EXPLANATION_CONTINUATION_ROUNDS = 1

/**
 * After get_available_blocks / get_blocks_metadata without create/edit, force
 * more model rounds so the turn does not settle on discovery tool rows alone.
 */
export const MAX_WORKFLOW_BUILD_CONTINUATION_ROUNDS = 2

/**
 * After read / grep / load_copilot_artifact without a file write, force more
 * rounds so HTML merge/fill fixes do not settle on tool rows + empty "Thinking…"
 * after a single nudge (models often keep paging the source instead of writing).
 */
export const MAX_FILE_EDIT_CONTINUATION_ROUNDS = 3

/**
 * When an HTML edit follow-up only `read`s (no grep yet), force at most one
 * round that steers toward grep(user tokens) → patch instead of offset paging.
 */
export const MAX_HTML_EDIT_GREP_NUDGE_ROUNDS = 1

/**
 * Successful file inspections (read/grep/glob/artifact) before an HTML edit
 * turn is forced to call workspace_file instead of paging further.
 * Kept low so soft prose cannot burn the round budget on more search.
 */
export const HTML_EDIT_INSPECTIONS_BEFORE_WRITE_NUDGE = 3

/**
 * Successful greps that returned zero matches before forcing read+write on the
 * preferred HTML path (instead of more search-shaped greps).
 */
export const EMPTY_GREPS_BEFORE_HTML_WRITE_NUDGE = 2

/**
 * Forced "patch now" rounds after the inspection threshold. After this budget
 * is exhausted with still no write, the turn stops with a clear user closer.
 * Lower than before because inspect tools are stripped once write-forced.
 */
export const MAX_HTML_EDIT_WRITE_NUDGE_ROUNDS = 2

/**
 * Extra model rounds on create-from-image (screenshot → new file) when the
 * model has not yet called create_file. Separate from HTML-edit write nudges.
 */
export const MAX_CREATE_FROM_IMAGE_CONTINUATION_ROUNDS = 2

/** Soft forces to create_file on create-from-document before explore thrash. */
export const MAX_CREATE_FROM_DOCUMENT_CONTINUATION_ROUNDS = 2

/**
 * Successful inspects (read/grep/glob/artifact) before mid-stream create force
 * on create-from-document — well below file_explore_hard_stop (16).
 */
export const CREATE_FROM_DOCUMENT_INSPECTIONS_BEFORE_CREATE_NUDGE = 3

/**
 * Soft forces on create-from-large-source (outline then populate). Prefer finishing
 * writes over early stagnation — DIY decks often need many google_slides_write calls.
 */
export const MAX_CREATE_FROM_LARGE_SOURCE_CONTINUATION_ROUNDS = 8

/**
 * Successful inspects of source-text before mid-stream outline force.
 * Kept far below file_explore_hard_stop (16) — the PDF→deck failure mode is
 * "extract once then re-read source-text forever".
 */
export const CREATE_FROM_LARGE_SOURCE_INSPECTIONS_BEFORE_EMIT_NUDGE = 3

/** Soft forces on edit_range before the model reloads the whole deck again. */
export const MAX_EDIT_RANGE_CONTINUATION_ROUNDS = 2

/**
 * Successful read/grep/glob/load_copilot_artifact calls on the same path
 * (offset/limit ignored) before hard-stopping when no file mutation ran.
 * Caps endless HTML paging that never reaches workspace_file / edit_content.
 */
export const MAX_FILE_EXPLORE_WITHOUT_MUTATION = 16

/**
 * Turn-wide cap on file-inspection tools without any successful file mutation.
 * Kept above {@link MAX_FILE_EXPLORE_WITHOUT_MUTATION} so the path ceiling can
 * actually fire (both counters increment on every inspection).
 */
export const MAX_FILE_EXPLORE_TOTAL_WITHOUT_MUTATION = 24

/**
 * Wall-clock limit for one attempt at the closing reply after a loop hard-stop.
 * A provider that hangs here used to leave Chat on a blank "Thinking…".
 */
export const STOP_REPLY_ROUND_TIMEOUT_MS = 90_000

/** Attempts at the closing reply before the canned closer is shown instead. */
export const STOP_REPLY_ROUND_MAX_ATTEMPTS = 2

/**
 * When research/factual intent ends with no live web search tool call, force
 * one more round so Claude/Gemini cannot settle on a memory-only answer.
 */
export const MAX_RESEARCH_SEARCH_CONTINUATION_ROUNDS = 1

/**
 * Successful create-then-edit_workflow calls before the soft post-build nudge.
 * Complex agents (multi-capability graphs) often need more than a handful of
 * sequential edits — the soft nudge asks the model to wrap up without stripping
 * tools yet.
 */
export const MAX_POPULATE_EDITS = 16

/**
 * Absolute ceiling on successful populate edits this turn. Past this, tools are
 * restricted to final_only / oauth_only so the turn cannot thrash forever.
 */
export const MAX_POPULATE_EDITS_HARD_LOCK = 20

/**
 * Extra model rounds after create_workflow when populate somehow never queued —
 * keeps the turn from settling on an empty shell.
 */
export const MAX_INCOMPLETE_WORKFLOW_POPULATE_CONTINUATION_ROUNDS = 2

/**
 * Successful `get_blocks_metadata` calls allowed after create_workflow and
 * before the first successful populate edit. Further metadata fetches are
 * rejected so the model must edit_workflow. `load_copilot_artifact` does not
 * count — only successful metadata fetches burn this budget.
 */
export const MAX_PRE_POPULATE_DISCOVERY_CALLS = 5

/**
 * Metadata-only rounds refunded against `MAX_TOOL_ITERATIONS` before the first
 * successful populate edit. Rejected discovery rounds are not refunded.
 */
export const MAX_PRE_POPULATE_DISCOVERY_ROUND_REFUNDS = 5
