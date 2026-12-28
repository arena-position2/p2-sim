/** Stable fingerprint of PRD text so a later Agent visit can detect a PRD edit. */
export function prdFingerprint(content: string): string {
  let hash = 0
  for (let i = 0; i < content.length; i++) {
    hash = (hash * 31 + content.charCodeAt(i)) | 0
  }
  return `${content.length}:${hash}`
}
