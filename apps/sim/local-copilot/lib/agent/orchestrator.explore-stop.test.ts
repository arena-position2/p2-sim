/**
 * @vitest-environment node
 *
 * File-explore hard-stop on a non-job turn (document review, question about an
 * upload) must end with the model's answer, not a canned "tell me what to
 * change" closer, and must still settle when that closing reply hangs or fails.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockChatCompletionStream, mockExecuteLocalCopilotTool, READ_TOOL } = vi.hoisted(() => ({
  mockChatCompletionStream: vi.fn(),
  mockExecuteLocalCopilotTool: vi.fn(),
  READ_TOOL: {
    name: 'read',
    description: 'Read a workspace file',
    parameters: { type: 'object', properties: {} },
  },
}))

vi.mock('@/lib/billing/core/attribution', () => ({
  resolveBillingAttribution: vi.fn().mockResolvedValue({
    actorUserId: 'user-1',
    billedAccountUserId: 'user-1',
    workspaceId: 'ws-1',
  }),
}))

vi.mock('@/local-copilot/lib/billing/record-turn-usage', () => ({
  recordLocalCopilotTurnUsage: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@/local-copilot/lib/config', () => ({
  assertLocalCopilotEnabled: () => undefined,
  buildLocalCopilotConfigForCatalog: () => ({
    enabled: true,
    provider: 'anthropic',
    model: 'claude-sonnet-4-6',
    apiKey: 'test-key',
  }),
  getLocalCopilotConfig: () => ({
    enabled: true,
    provider: 'anthropic',
    model: 'claude-sonnet-4-6',
    apiKey: 'test-key',
  }),
  isLocalCopilotEngagementStatusEnabled: () => false,
}))

vi.mock('@/local-copilot/lib/providers/registry', () => ({
  getLocalCopilotProvider: () => ({
    id: 'anthropic',
    chatCompletionStream: mockChatCompletionStream,
  }),
}))

vi.mock('@/local-copilot/lib/context/build-context', () => ({
  buildLocalCopilotContext: vi.fn().mockResolvedValue({
    workspaceWorkflows: [],
    availableBlocks: [],
  }),
  contextToPromptJson: () => '{}',
}))

vi.mock('@/local-copilot/lib/context/context-budget', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/local-copilot/lib/context/context-budget')>()),
  estimateChatMessagesTokens: () => 100,
  estimateToolDefinitionTokens: () => 0,
  resolveLocalCopilotPromptTokenBudget: () => ({ tokenBudget: 100_000 }),
}))

vi.mock('@/local-copilot/lib/tools/definitions', () => ({
  LOCAL_COPILOT_TOOLS: [READ_TOOL],
  resolveLocalCopilotTools: vi.fn().mockResolvedValue([READ_TOOL]),
}))

vi.mock('@/local-copilot/lib/tools/executor', () => ({
  executeLocalCopilotTool: mockExecuteLocalCopilotTool,
  refreshToolContext: async (ctx: unknown) => ctx,
}))

vi.mock('@/local-copilot/lib/agent/limits', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/local-copilot/lib/agent/limits')>()),
  STOP_REPLY_ROUND_TIMEOUT_MS: 50,
}))

vi.mock('@/local-copilot/lib/agent/specialists/classify', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/local-copilot/lib/agent/specialists/classify')>()),
  classifyLocalCopilotIntent: () => ({
    primary: 'general',
    secondary: [],
    useFullCatalog: true,
  }),
  selectParallelSubagentDomains: () => [],
  specialistPassDomain: () => null,
}))

vi.mock('@/local-copilot/lib/agent/specialists/domains', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/local-copilot/lib/agent/specialists/domains')>()),
  domainSystemHint: () => '',
  filterToolsByNames: (tools: unknown[]) => tools,
  resolveHybridParentTools: ({ allTools }: { allTools: unknown[] }) => ({
    tools: allTools,
    usedFullCatalog: true,
    leafToolCount: allTools.length,
    specialistEntryCount: 0,
  }),
  toolNamesForIntent: () => null,
}))

vi.mock('@/local-copilot/lib/agent/specialists/parallel-subagents', () => ({
  runParallelSubagents: async function* () {
    yield* []
    return { findings: '', results: [], events: [] }
  },
}))

vi.mock('@/local-copilot/lib/agent/specialists/specialist-pass', () => ({
  runSpecialistPass: async function* () {
    yield* []
    return { domain: 'research', findings: '', toolRoundCount: 0, events: [] }
  },
}))

vi.mock('@/local-copilot/lib/user-turn-content', () => ({
  buildLocalCopilotUserTurn: vi.fn().mockResolvedValue({
    role: 'user',
    content: 'Which clauses in our services agreement favor the vendor?',
  }),
  getLocalCopilotUserTurnText: () => 'Which clauses in our services agreement favor the vendor?',
}))

vi.mock('@/local-copilot/lib/diagnostics', () => ({
  getLocalCopilotMemorySnapshot: () => ({}),
}))

vi.mock('@/providers/utils', () => ({
  calculateCost: () => ({ input: 0.001, output: 0.002, total: 0.003 }),
}))

import { MAX_FILE_EXPLORE_WITHOUT_MUTATION } from '@/local-copilot/lib/agent/limits'
import { runLocalCopilotAgent } from '@/local-copilot/lib/agent/orchestrator'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

const AGREEMENT_PATH = 'uploads/agreement.pdf'
const MODEL_ANSWER = 'Redlines: make the liability cap in section 7.1 mutual.'

type ClosingReply = 'answer' | 'hang' | 'throw'

function isClosingReplyRequest(messages: ChatMessage[]): boolean {
  const last = messages.at(-1)
  return (
    last?.role === 'system' &&
    typeof last.content === 'string' &&
    last.content.includes('File-inspection limit reached')
  )
}

/**
 * Model pages the agreement with a new window every round until the guard stops
 * it. The orchestrator mutates one messages array across rounds, so closing
 * requests are counted when each request is made.
 */
function scriptProvider(closingReply: ClosingReply): { closingRequests: number } {
  const counts = { closingRequests: 0 }
  let readCount = 0
  mockChatCompletionStream.mockImplementation(async function* (request: {
    messages: ChatMessage[]
    signal?: AbortSignal
  }) {
    if (isClosingReplyRequest(request.messages)) {
      counts.closingRequests += 1
      if (closingReply === 'throw') throw new Error('provider overloaded')
      if (closingReply === 'hang') {
        await new Promise<void>((resolve) => {
          request.signal?.addEventListener('abort', () => resolve(), { once: true })
        })
        return
      }
      yield { type: 'text', content: MODEL_ANSWER }
      yield { type: 'done', usage: { inputTokens: 10, outputTokens: 5 } }
      return
    }
    readCount += 1
    yield {
      type: 'tool_call',
      toolCall: {
        id: `read-${readCount}`,
        name: 'read',
        arguments: JSON.stringify({ path: AGREEMENT_PATH, offset: readCount * 40, limit: 40 }),
      },
    }
    yield { type: 'done', usage: { inputTokens: 10, outputTokens: 5 } }
  })
  return counts
}

async function runReviewTurn(): Promise<string> {
  const generator = runLocalCopilotAgent({
    userId: 'user-1',
    workspaceId: 'ws-1',
    chatId: 'chat-1',
    runId: 'run-1',
    message: 'Which clauses in our services agreement favor the vendor?',
    messageId: 'turn-1',
    persistLocally: false,
    writeChatLedger: false,
  })
  let text = ''
  let next = await generator.next()
  while (!next.done) {
    const event = next.value as { type?: string; content?: string }
    if (event.type === 'text_delta' && typeof event.content === 'string') {
      text += event.content
    }
    next = await generator.next()
  }
  return text
}

describe('file-explore hard-stop on a non-job turn', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockExecuteLocalCopilotTool.mockImplementation(async (toolName: string) => ({
      toolName,
      success: true,
      result: {
        content: 'Section 7.1 Limitation of liability applies to the Customer only.',
        totalLines: 400,
      },
    }))
  })

  it('ends with the model answer instead of the canned closer', async () => {
    const counts = scriptProvider('answer')

    const text = await runReviewTurn()

    expect(mockExecuteLocalCopilotTool).toHaveBeenCalledTimes(MAX_FILE_EXPLORE_WITHOUT_MUTATION)
    expect(counts.closingRequests).toBe(1)
    expect(text).toContain(MODEL_ANSWER)
    expect(text).not.toMatch(/tell me what to change/i)
  })

  it('falls back to the closer after every closing attempt times out', async () => {
    const counts = scriptProvider('hang')

    const text = await runReviewTurn()

    expect(counts.closingRequests).toBe(2)
    expect(text).toMatch(/Continue/)
    expect(text).not.toMatch(/tell me what to change/i)
  })

  it('falls back to the closer when the closing reply fails instead of failing the turn', async () => {
    const counts = scriptProvider('throw')

    const text = await runReviewTurn()

    expect(counts.closingRequests).toBe(2)
    expect(text).toMatch(/Continue/)
  })
})
