/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { createAssistantRoundTextStreamer } from '@/local-copilot/lib/user-facing-text'
import { isLikelyFalseSettleNarration } from '@/local-copilot/lib/writes/large-source-job'

const FALSE_SETTLE = "I can't build the deck yet because I do not have the source PDF."

function pushInChunks(
  streamer: ReturnType<typeof createAssistantRoundTextStreamer>,
  text: string,
  size: number
): string {
  let streamed = ''
  for (let index = 0; index < text.length; index += size) {
    streamed += streamer.pushText(text.slice(index, index + size)) ?? ''
  }
  return streamed
}

describe('assistant round text streamer: large-source false settles', () => {
  it('streams nothing for a false settle followed by a tool call when buffering until finalize', () => {
    const streamer = createAssistantRoundTextStreamer({
      toolsAvailable: true,
      contentBeforeRound: '',
      bufferUntilFinalize: true,
      shouldHoldDisplay: isLikelyFalseSettleNarration,
    })
    const streamed = pushInChunks(streamer, FALSE_SETTLE, 4)
    streamer.markToolCall()

    expect(streamed).toBe('')
    expect(streamer.finalize().remainder).toBeNull()
  })

  it('holds a text-only false settle at finalize', () => {
    const streamer = createAssistantRoundTextStreamer({
      toolsAvailable: true,
      contentBeforeRound: '',
      bufferUntilFinalize: true,
      shouldHoldDisplay: isLikelyFalseSettleNarration,
    })
    expect(pushInChunks(streamer, FALSE_SETTLE, 4)).toBe('')
    expect(streamer.finalize().remainder).toBeNull()
  })

  it('releases a real text-only reply at finalize instead of dropping it', () => {
    const reply = 'Your deck is ready with 12 slides. Open it from the link above to review.'
    const streamer = createAssistantRoundTextStreamer({
      toolsAvailable: true,
      contentBeforeRound: '',
      bufferUntilFinalize: true,
      shouldHoldDisplay: isLikelyFalseSettleNarration,
    })
    expect(pushInChunks(streamer, reply, 5)).toBe('')
    expect(streamer.finalize().remainder).toBe(reply)
  })

  it('still streams live when tools are not available', () => {
    const reply = 'The PDF is not attached to this chat, so please upload it.'
    const streamer = createAssistantRoundTextStreamer({
      toolsAvailable: false,
      contentBeforeRound: '',
      bufferUntilFinalize: true,
    })
    expect(pushInChunks(streamer, reply, 6)).toBe(reply)
  })
})

describe('assistant round text streamer: round separator', () => {
  it('separates the first text of a round from prose streamed earlier', () => {
    const streamer = createAssistantRoundTextStreamer({
      toolsAvailable: false,
      contentBeforeRound: "I can't build the deck,",
    })
    const streamed = pushInChunks(streamer, "The PDF isn't attached to this chat.", 6)
    expect(streamed).toBe("\n\nThe PDF isn't attached to this chat.")
  })

  it('adds no separator when earlier prose already ends in whitespace or is empty', () => {
    const trailing = createAssistantRoundTextStreamer({
      toolsAvailable: false,
      contentBeforeRound: 'Done.\n\n',
    })
    expect(pushInChunks(trailing, 'Next steps are below.', 6)).toBe('Next steps are below.')

    const empty = createAssistantRoundTextStreamer({
      toolsAvailable: false,
      contentBeforeRound: '',
    })
    expect(pushInChunks(empty, 'First reply of the turn.', 6)).toBe('First reply of the turn.')
  })
})
