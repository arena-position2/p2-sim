import { describe, expect, it } from 'vitest'
import {
  fingerprintToolResult,
  microcompactMessages,
} from '@/local-copilot/lib/context/microcompact'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

describe('fingerprintToolResult sticky ids', () => {
  it('keeps knowledge base create id and name after clearing', () => {
    const fingerprint = fingerprintToolResult(
      'knowledge_base',
      JSON.stringify({
        success: true,
        message: 'Knowledge base "Drive Sync" created successfully',
        data: { id: 'kb-123', name: 'Drive Sync', workspaceId: 'ws-1' },
      })
    )

    expect(fingerprint).toContain('success=true')
    expect(fingerprint).toContain('id=kb-123')
    expect(fingerprint).toContain('name="Drive Sync"')
  })

  it('keeps nested knowledgeBaseId on connector results', () => {
    const fingerprint = fingerprintToolResult(
      'knowledge_base',
      JSON.stringify({
        success: true,
        data: {
          id: 'conn-1',
          knowledgeBaseId: 'kb-123',
          connectorType: 'google_drive',
        },
      })
    )

    expect(fingerprint).toContain('knowledgeBaseId=kb-123')
    expect(fingerprint).toContain('id=conn-1')
  })

  it('keeps the table id user_table nests under data.table', () => {
    const fingerprint = fingerprintToolResult(
      'user_table',
      JSON.stringify({
        success: true,
        message: 'Created table "competitive_signals"',
        data: {
          table: {
            id: 'tbl_6f1c2d3e4a5b46c7d8e9f0a1b2c3d4e5',
            name: 'competitive_signals',
            workspaceId: 'ws-1',
            columns: [{ name: 'company', type: 'string' }],
          },
          folderPath: '/',
        },
      })
    )

    expect(fingerprint).toContain('tableId=tbl_6f1c2d3e4a5b46c7d8e9f0a1b2c3d4e5')
    expect(fingerprint).toContain('name="competitive_signals"')
  })

  it('keeps table ids from a user_table list', () => {
    const fingerprint = fingerprintToolResult(
      'user_table',
      JSON.stringify({
        success: true,
        data: {
          tables: [
            { id: 'tbl_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', name: 'leads' },
            { id: 'tbl_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb', name: 'signals' },
          ],
        },
      })
    )

    expect(fingerprint).toContain('id=tbl_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')
    expect(fingerprint).toContain('id=tbl_bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb')
  })
})

describe('microcompactMessages', () => {
  it('fingerprints older rounds while retaining sticky create ids', () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: 'sync drive' },
      {
        role: 'assistant',
        content: '',
        toolCalls: [{ id: 'c1', name: 'knowledge_base', arguments: '{}' }],
      },
      {
        role: 'tool',
        toolCallId: 'c1',
        content: JSON.stringify({
          success: true,
          data: { id: 'kb-abc', name: 'Created from Drive folder' },
        }),
      },
      {
        role: 'assistant',
        content: '',
        toolCalls: [{ id: 'c2', name: 'grep', arguments: '{}' }],
      },
      { role: 'tool', toolCallId: 'c2', content: '{"success":true,"matches":[]}' },
      {
        role: 'assistant',
        content: '',
        toolCalls: [{ id: 'c3', name: 'glob', arguments: '{}' }],
      },
      { role: 'tool', toolCallId: 'c3', content: '{"success":true,"files":[]}' },
      {
        role: 'assistant',
        content: '',
        toolCalls: [{ id: 'c4', name: 'read', arguments: '{}' }],
      },
      { role: 'tool', toolCallId: 'c4', content: '{"success":false,"error":"unsupported"}' },
    ]

    const { messages: next, clearedCount } = microcompactMessages(messages, {
      keepRecentRounds: 2,
    })

    expect(clearedCount).toBeGreaterThan(0)
    const clearedCreate = next.find((message) => message.toolCallId === 'c1')
    expect(typeof clearedCreate?.content).toBe('string')
    expect(String(clearedCreate?.content)).toContain('id=kb-abc')
    expect(String(clearedCreate?.content)).toContain('name="Created from Drive folder"')
    // Most recent rounds stay verbatim.
    expect(next.find((message) => message.toolCallId === 'c4')?.content).toContain(
      '"success":false'
    )
  })
})

describe('microcompactMessages under a token budget', () => {
  const WINDOW_CHARS = 1000

  /** One read round per document window; tokens are counted as characters. */
  function documentReviewRounds(windowCount: number): ChatMessage[] {
    const messages: ChatMessage[] = [{ role: 'user', content: 'review' }]
    for (let i = 1; i <= windowCount; i += 1) {
      messages.push({
        role: 'assistant',
        content: '',
        toolCalls: [{ id: `r${i}`, name: 'read', arguments: `{"offset":${i * 40}}` }],
      })
      messages.push({ role: 'tool', toolCallId: `r${i}`, content: `${i}`.repeat(WINDOW_CHARS) })
    }
    return messages
  }

  const countChars = (rows: ChatMessage[]) =>
    rows.reduce((sum, row) => sum + (typeof row.content === 'string' ? row.content.length : 0), 0)

  it('keeps every earlier document window while the prompt is below budget pressure', () => {
    const messages = documentReviewRounds(5)

    const { clearedCount, messages: next } = microcompactMessages(messages, {
      tokenBudget: 100_000,
      countTokens: countChars,
    })

    expect(clearedCount).toBe(0)
    expect(next.find((message) => message.toolCallId === 'r1')?.content).toBe(
      '1'.repeat(WINDOW_CHARS)
    )
  })

  it('clears oldest windows only until the prompt is back under the target share', () => {
    const messages = documentReviewRounds(5)

    const { clearedCount, messages: next } = microcompactMessages(messages, {
      tokenBudget: 6_000,
      countTokens: countChars,
    })

    const contentOf = (id: string) => next.find((message) => message.toolCallId === id)?.content
    expect(clearedCount).toBe(2)
    expect(String(contentOf('r1'))).toMatch(/^\[Old tool result cleared/)
    expect(String(contentOf('r2'))).toMatch(/^\[Old tool result cleared/)
    expect(contentOf('r3')).toBe('3'.repeat(WINDOW_CHARS))
    expect(countChars(next)).toBeLessThanOrEqual(6_000 * 0.6)
  })
})
