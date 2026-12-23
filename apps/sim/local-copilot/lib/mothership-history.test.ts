/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import type { PersistedMessage } from '@/lib/mothership/chat/persisted-message'
import {
  MothershipStreamV1EventType,
  MothershipStreamV1TextChannel,
  MothershipStreamV1ToolOutcome,
} from '@/lib/mothership/generated/mothership-stream-v1'
import {
  assistantMessageToChatHistory,
  formatPersistedUserMessageForLocalHistory,
  mothershipMessagesToChatHistory,
} from '@/local-copilot/lib/mothership-history'

describe('assistantMessageToChatHistory', () => {
  it('replays unsigned tool turns as structured toolCalls (Claude/Bedrock history)', () => {
    const message: PersistedMessage = {
      id: 'a1',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.thinking,
          content: 'I should search first.',
        },
        {
          type: MothershipStreamV1EventType.tool,
          toolCall: {
            id: 't1',
            name: 'grep',
            state: MothershipStreamV1ToolOutcome.success,
            params: { query: 'x' },
            result: { success: true, output: { matches: 2 } },
          },
        },
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.assistant,
          content: 'Found two matches.',
        },
      ],
    }

    const history = assistantMessageToChatHistory(message)

    expect(history).toHaveLength(3)
    expect(history[0]).toMatchObject({
      role: 'assistant',
      content: '',
      toolCalls: [{ id: 't1', name: 'grep', arguments: JSON.stringify({ query: 'x' }) }],
    })
    expect(history[0].content).not.toContain('I should search first.')
    expect(history[1]).toMatchObject({ role: 'tool', toolCallId: 't1' })
    expect(history[2]).toEqual({
      role: 'assistant',
      content: 'Found two matches.',
    })
  })

  it('marks a stripped successful tool result as omitted rather than empty', () => {
    const message: PersistedMessage = {
      id: 'a-omitted',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.tool,
          toolCall: {
            id: 't1',
            name: 'search_online',
            state: MothershipStreamV1ToolOutcome.success,
            params: { query: 'x' },
            result: { success: true },
          },
        },
      ],
    }

    const toolMessage = assistantMessageToChatHistory(message)[1]

    expect(toolMessage.content).toContain('outputOmittedFromHistory')
    expect(toolMessage.content).toContain('does not mean it returned nothing')
  })

  it.each(['function_execute', 'invoke_integration_tool', 'create_file', 'workspace_file'])(
    'never adds a tool-specific empty-output hint to a stripped %s result',
    (toolName) => {
      const message: PersistedMessage = {
        id: `a-omitted-${toolName}`,
        role: 'assistant',
        content: '',
        timestamp: '2026-01-01T00:00:00.000Z',
        contentBlocks: [
          {
            type: MothershipStreamV1EventType.tool,
            toolCall: {
              id: 't1',
              name: toolName,
              state: MothershipStreamV1ToolOutcome.success,
              params: {},
              result: { success: true },
            },
          },
        ],
      }

      const content = String(assistantMessageToChatHistory(message)[1].content)

      expect(content).toContain('outputOmittedFromHistory')
      expect(content).not.toMatch(/outputHint|followUpHint|were empty|no captured text/i)
    }
  )

  function replayFunctionExecute(result: Record<string, unknown>): string {
    const message: PersistedMessage = {
      id: 'a-function-execute',
      role: 'assistant',
      content: 'The sandbox ran `print(6*7)` and printed `42`.',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.tool,
          toolCall: {
            id: 't1',
            name: 'function_execute',
            state:
              result.success === false
                ? MothershipStreamV1ToolOutcome.error
                : MothershipStreamV1ToolOutcome.success,
            params: { code: 'print(6*7)', language: 'python' },
            result,
          },
        },
      ],
    }
    return String(assistantMessageToChatHistory(message)[1].content)
  }

  it('replays the stored function_execute file receipt as omitted output, not an empty run', () => {
    const content = replayFunctionExecute({ success: true, output: { files: [] } })

    expect(content).toContain('outputOmittedFromHistory')
    expect(content).not.toMatch(/outputHint|were empty/i)
  })

  it('keeps written file paths when a function_execute receipt lists files', () => {
    const content = replayFunctionExecute({
      success: true,
      output: {
        message: 'Exported 1 file',
        files: [{ vfsPath: 'files/summary.csv', fileName: 'summary.csv', size: 120 }],
      },
    })

    expect(content).toContain('outputOmittedFromHistory')
    expect(content).toContain('files/summary.csv')
    expect(content).not.toMatch(/outputHint|were empty/i)
  })

  it('replays a stored function_execute stdout as captured output', () => {
    const content = replayFunctionExecute({
      success: true,
      output: { stdout: '42\n', result: null, files: [] },
    })

    expect(content).toContain('"capturedOutput":"42"')
    expect(content).not.toContain('outputOmittedFromHistory')
  })

  it('never calls a failed function_execute a successful empty run', () => {
    const content = replayFunctionExecute({
      success: false,
      output: { files: [] },
      error: "NameError: name 'df' is not defined",
    })

    expect(content).toContain('NameError')
    expect(content).not.toMatch(/Execution succeeded|outputOmittedFromHistory/)
  })

  function replayFileTool(toolName: string, result: Record<string, unknown>): string {
    const message: PersistedMessage = {
      id: `a-${toolName}`,
      role: 'assistant',
      content: 'Done.',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.tool,
          toolCall: {
            id: 't1',
            name: toolName,
            state:
              result.success === false
                ? MothershipStreamV1ToolOutcome.error
                : MothershipStreamV1ToolOutcome.success,
            params: {},
            result,
          },
        },
      ],
    }
    return String(assistantMessageToChatHistory(message)[1].content)
  }

  it.each([
    ['files/Deck.pptx', 'Empty file shell "files/Deck.pptx" created.'],
    ['files/notes.md', 'Empty file shell "files/notes.md" created.'],
  ])(
    'does not replay a size-0 create_file receipt for %s as a file still empty now',
    (vfsPath, note) => {
      const content = replayFileTool('create_file', {
        success: true,
        output: { message: note, id: 'wf_1', name: vfsPath, vfsPath, size: 0 },
      })

      expect(content).toContain(vfsPath)
      expect(content).toContain('earlier turn')
      expect(content).not.toMatch(/expectedEmptyShell|needsFollowUp|followUpHint|file is empty/)
    }
  )

  it.each(['workspace_file', 'edit_content', 'create_file_folder'])(
    'marks a stored %s receipt as from an earlier turn without live follow-up hints',
    (toolName) => {
      const content = replayFileTool(toolName, {
        success: true,
        output: {
          message: 'Call edit_content in the next step with the content.',
          vfsPath: 'files/Deck.pptx',
        },
      })

      expect(content).toContain('files/Deck.pptx')
      expect(content).toContain('earlier turn')
      expect(content).not.toMatch(/needsFollowUp|followUpHint/)
    }
  )

  it('keeps a failed create_file receipt as a failure with its error', () => {
    const content = replayFileTool('create_file', {
      success: false,
      output: { message: 'File already exists' },
      error: 'File already exists',
    })

    expect(content).toContain('"success":false')
    expect(content).toContain('File already exists')
    expect(content).not.toContain('earlier turn')
  })

  it('omits unsigned prior CoT so the next user message can think fresh', () => {
    const message: PersistedMessage = {
      id: 'a3',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.thinking,
          content: 'Prior chain of thought.',
        },
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.assistant,
          content: 'Here is the answer.',
        },
      ],
    }

    expect(assistantMessageToChatHistory(message)).toEqual([
      {
        role: 'assistant',
        content: 'Here is the answer.',
      },
    ])
  })

  it('replays tool turns when thought signatures are present', () => {
    const message: PersistedMessage = {
      id: 'a2',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.tool,
          toolCall: {
            id: 't1',
            name: 'grep',
            state: MothershipStreamV1ToolOutcome.success,
            params: { query: 'x' },
            result: { success: true, output: { ok: true } },
            thoughtSignature: 'sig-1',
          },
        },
      ],
    }

    const history = assistantMessageToChatHistory(message)
    expect(history[0]).toMatchObject({
      role: 'assistant',
      toolCalls: [{ id: 't1', name: 'grep', thoughtSignature: 'sig-1' }],
    })
    expect(history[1]).toMatchObject({ role: 'tool', toolCallId: 't1' })
  })

  it('does not rebuild signed geminiModelParts from UI blocks (avoids Invalid thought signature)', () => {
    const message: PersistedMessage = {
      id: 'a4',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.thinking,
          content: 'I should answer carefully.',
          thoughtSignature: 'thought-sig',
        },
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.assistant,
          content: 'Here is the answer.',
          thoughtSignature: 'final-sig',
        },
      ],
    }

    expect(assistantMessageToChatHistory(message)).toEqual([
      {
        role: 'assistant',
        content: 'Here is the answer.',
      },
    ])
  })

  it('collapses unsigned thought + prose rebuilds to assistant text only', () => {
    const message: PersistedMessage = {
      id: 'a5',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.thinking,
          content: 'Prior chain of thought.',
        },
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.assistant,
          content: 'Here is the answer.',
          thoughtSignature: 'final-sig',
        },
      ],
    }

    expect(assistantMessageToChatHistory(message)).toEqual([
      {
        role: 'assistant',
        content: 'Here is the answer.',
      },
    ])
  })

  it('prefers persisted geminiModelPartRounds over block reconstruction', () => {
    const message: PersistedMessage = {
      id: 'a6',
      role: 'assistant',
      content: '',
      timestamp: '2026-01-01T00:00:00.000Z',
      contentBlocks: [
        {
          type: MothershipStreamV1EventType.text,
          channel: MothershipStreamV1TextChannel.assistant,
          content: 'Answer',
          thoughtSignature: 'wrong-sig',
        },
      ],
      geminiModelPartRounds: [
        [
          { text: 'Exact thought.', thought: true },
          { text: 'Exact answer.', thoughtSignature: 'exact-sig' },
        ],
      ],
    }

    expect(assistantMessageToChatHistory(message)).toEqual([
      {
        role: 'assistant',
        content: 'Answer',
        geminiModelParts: [
          { text: 'Exact thought.', thought: true },
          { text: 'Exact answer.', thoughtSignature: 'exact-sig' },
        ],
      },
    ])
  })
})

describe('mothershipMessagesToChatHistory user attachment stubs', () => {
  it('appends pointer stubs for persisted fileAttachments without inlining bytes', () => {
    const user: PersistedMessage = {
      id: 'u1',
      role: 'user',
      content: 'Confirm you understand before analyzing the screens.',
      timestamp: '2026-01-01T00:00:00.000Z',
      fileAttachments: [
        {
          id: 'f1',
          key: 'uploads/key',
          filename: 'Screens.pdf',
          media_type: 'application/pdf',
          size: 12_345,
        },
      ],
    }

    const content = formatPersistedUserMessageForLocalHistory(user)
    expect(content).toContain('Confirm you understand')
    expect(content).toContain('[Attached: Screens.pdf')
    expect(content).toContain('read("uploads/Screens.pdf")')
    expect(content).not.toContain('Contents of "Screens.pdf"')

    const history = mothershipMessagesToChatHistory([user])
    expect(history).toEqual([{ role: 'user', content }])
  })
})
