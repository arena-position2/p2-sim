/**
 * Drops `javascript:` and `data:` URLs before they become an `href` or `src`.
 * Shared by markdown, catalog links, and bound scalar auto-links.
 */
export function safeHref(href: string | undefined): string | undefined {
  if (!href) return undefined
  const trimmed = href.trim()
  const lower = trimmed.toLowerCase()
  if (lower.startsWith('javascript:') || lower.startsWith('data:')) return undefined
  return trimmed
}
