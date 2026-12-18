/**
 * Clean PDF page text for DIY large-source deck jobs.
 * Layout-aware extractors (pypdf) often emit one token per line; that must be
 * collapsed before writing durable source-text — never save raw extract as .md.
 */

/** Durable cleaned extract basename (under files/…). */
export const LARGE_SOURCE_SOURCE_TEXT_FILE = 'source-text.txt'

/** Durable slide outline basename (markdown headings + bullets only). */
export const LARGE_SOURCE_OUTLINE_FILE = 'deck-outline.md'

const PAGE_MARKER = (pageNumber: number) => `===== PAGE ${pageNumber} =====`

/**
 * Collapse layout-aware PDF extract into readable prose.
 * Joins word-per-line newlines and squashes runs of whitespace.
 */
export function cleanPdfExtractedText(text: string): string {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  return normalized
    .replace(/\n+/g, ' ')
    .replace(/[\t\u00a0 ]{2,}/g, ' ')
    .trim()
}

/**
 * Build the durable source-text body: cleaned pages with stable markers.
 */
export function buildSourceTextFromPdfPages(
  pages: ReadonlyArray<{ pageNumber: number; text: string }>
): string {
  const blocks: string[] = []
  for (const page of pages) {
    if (!Number.isFinite(page.pageNumber) || page.pageNumber < 1) continue
    const cleaned = cleanPdfExtractedText(page.text ?? '')
    if (!cleaned) continue
    blocks.push(`${PAGE_MARKER(page.pageNumber)}\n${cleaned}`)
  }
  return blocks.join('\n\n')
}

/**
 * True when a workspace path looks like the durable cleaned extract (not outline).
 */
export function isLargeSourceSourceTextPath(path: string): boolean {
  const base = path.trim().split('/').pop()?.toLowerCase() ?? ''
  return (
    base === LARGE_SOURCE_SOURCE_TEXT_FILE ||
    base === 'plan-text.txt' ||
    /^pages[-_]?\d+[-_]\d+\.txt$/i.test(base) ||
    /source[-_]?text\.txt$/i.test(base)
  )
}

/**
 * True when a workspace path looks like the durable deck outline.
 */
export function isLargeSourceOutlinePath(path: string): boolean {
  const base = path.trim().split('/').pop()?.toLowerCase() ?? ''
  return base === LARGE_SOURCE_OUTLINE_FILE || /deck[-_]?outline\.md$/i.test(base)
}

/**
 * Compact DIY extract contract for system / follow-up hints (model runs this in sandbox).
 */
export function buildDiyCleanExtractContractHint(): string {
  return (
    `Extract once in ONE function_execute: PdfReader → pages in range → for each page ` +
    `replace newlines with spaces and collapse whitespace → write ` +
    `files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} with "===== PAGE n =====" sections via ` +
    `outputs.files. Stdout ONLY like "wrote N pages, M chars" — never dump full page text ` +
    `into the tool result. Do NOT save raw word-per-line PDF extract as .md. ` +
    `Then create_file files/…/${LARGE_SOURCE_OUTLINE_FILE} (## slide title + bullets only). ` +
    `Write Slides from that outline — do not re-extract the PDF.`
  )
}

/**
 * Named-template extract: durable source-text only — no deck-outline / DIY Slides language.
 */
export function buildTemplateCleanExtractContractHint(): string {
  return (
    `Extract once in ONE function_execute: PdfReader → pages in range → for each page ` +
    `replace newlines with spaces and collapse whitespace → write ` +
    `files/…/${LARGE_SOURCE_SOURCE_TEXT_FILE} with "===== PAGE n =====" sections via ` +
    `outputs.files (use mode "update" or a new path if create fails with "File already exists"). ` +
    `Stdout ONLY like "wrote N pages, M chars" — never dump full page text into the tool result. ` +
    `Do NOT create_file a deck-outline. Do NOT google_slides_create / write. Next step is ` +
    `get_workflow_run_options → run_workflow with this source-text as workflow_input.`
  )
}
