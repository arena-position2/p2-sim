/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildDiyCleanExtractContractHint,
  buildSourceTextFromPdfPages,
  cleanPdfExtractedText,
  isLargeSourceOutlinePath,
  isLargeSourceSourceTextPath,
  LARGE_SOURCE_OUTLINE_FILE,
  LARGE_SOURCE_SOURCE_TEXT_FILE,
} from '@/local-copilot/lib/writes/pdf-extract-text'

describe('cleanPdfExtractedText', () => {
  it('collapses word-per-line PDF extract into readable prose', () => {
    const raw = ['Q1', '10', 'Q2', '10', 'Computing', 'Systems', 'Group'].join('\n')
    expect(cleanPdfExtractedText(raw)).toBe('Q1 10 Q2 10 Computing Systems Group')
  })

  it('squashes repeated spaces and blank lines', () => {
    expect(cleanPdfExtractedText('Hello\n\n\nworld   plan')).toBe('Hello world plan')
  })
})

describe('buildSourceTextFromPdfPages', () => {
  it('writes cleaned pages with stable markers', () => {
    const body = buildSourceTextFromPdfPages([
      { pageNumber: 3, text: 'Table\nof\ncontents' },
      { pageNumber: 5, text: 'Year\n2026\nSummary' },
    ])
    expect(body).toContain('===== PAGE 3 =====\nTable of contents')
    expect(body).toContain('===== PAGE 5 =====\nYear 2026 Summary')
    expect(body).not.toMatch(/\nTable\nof\ncontents/)
  })

  it('skips empty or invalid pages', () => {
    expect(
      buildSourceTextFromPdfPages([
        { pageNumber: 0, text: 'x' },
        { pageNumber: 4, text: '   ' },
        { pageNumber: 5, text: 'Keep' },
      ])
    ).toBe('===== PAGE 5 =====\nKeep')
  })
})

describe('large-source path helpers', () => {
  it('recognizes canonical source-text and outline paths', () => {
    expect(isLargeSourceSourceTextPath(`files/Plan/${LARGE_SOURCE_SOURCE_TEXT_FILE}`)).toBe(true)
    expect(isLargeSourceSourceTextPath('files/Plan/pages-3-13.txt')).toBe(true)
    expect(isLargeSourceSourceTextPath(`files/Plan/${LARGE_SOURCE_OUTLINE_FILE}`)).toBe(false)
    expect(isLargeSourceOutlinePath(`files/Plan/${LARGE_SOURCE_OUTLINE_FILE}`)).toBe(true)
    expect(isLargeSourceOutlinePath('files/Plan/source-text.txt')).toBe(false)
  })
})

describe('buildDiyCleanExtractContractHint', () => {
  it('names source-text.txt, deck-outline.md, and tiny stdout', () => {
    const hint = buildDiyCleanExtractContractHint()
    expect(hint).toMatch(/source-text\.txt/)
    expect(hint).toMatch(/deck-outline\.md/)
    expect(hint).toMatch(/wrote N pages/)
    expect(hint).toMatch(/word-per-line/)
  })
})
