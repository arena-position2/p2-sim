import { extractExplicitOutputCount } from '@/lib/image-generation/resolve-image-count.server'

/**
 * Shared across `{ ...toolCtx }` copies so parallel `generate_image` calls
 * reserve against one counter for the user turn.
 */
export interface CopilotImageGenerationBudget {
  /** Explicit count from the user message. Absent when the user did not name one. */
  readonly limit: number | undefined
  remaining: number
  /** The user message was already copied onto one prompt that had no count. */
  restored: boolean
}

export function createCopilotImageGenerationBudget(
  userMessage: string | undefined
): CopilotImageGenerationBudget {
  const limit = userMessage?.trim() ? extractExplicitOutputCount(userMessage) : undefined
  return {
    limit,
    remaining: limit ?? Number.POSITIVE_INFINITY,
    restored: false,
  }
}

const VARIATION_INTENT_PATTERN =
  /\b(?:variations?|versions?|options?|alternatives?|[1-5]|one|two|three|four|five)\b/i

function promptText(args: Record<string, unknown>): string {
  return typeof args.prompt === 'string' ? args.prompt.trim() : ''
}

/**
 * Remaps common generate_image aliases to `prompt` and falls back to the latest
 * user message when the model omits a prompt.
 */
function fillGenerateImagePrompt(args: Record<string, unknown>, lastUserMessage?: string): void {
  if (!promptText(args)) {
    for (const key of [
      'description',
      'text',
      'query',
      'content',
      'caption',
      'message',
      'image_prompt',
      'imagePrompt',
    ] as const) {
      const value = args[key]
      if (typeof value === 'string' && value.trim()) {
        args.prompt = value.trim()
        break
      }
    }
  }

  if (!promptText(args) && lastUserMessage?.trim()) {
    args.prompt = lastUserMessage.trim()
  }
}

/**
 * Restores variation wording the model stripped, for a turn that did not name a count.
 * A numbered request uses {@link claimCopilotImageGeneration} instead, once per turn.
 */
function restoreUnnumberedVariationPrompt(
  args: Record<string, unknown>,
  lastUserMessage?: string
): void {
  const prompt = promptText(args)
  if (!prompt || !lastUserMessage?.trim()) return
  if (VARIATION_INTENT_PATTERN.test(prompt)) return
  if (!VARIATION_INTENT_PATTERN.test(lastUserMessage)) return
  args.prompt = lastUserMessage.trim()
}

export interface CopilotImageGenerationClaim {
  skip: boolean
}

/**
 * Reserves this `generate_image` call against the turn budget. Synchronous:
 * callers must run it before the first await so parallel calls share one counter.
 * Mutates `args.prompt` and, when the user named a count, `args.maxImages`.
 */
export function claimCopilotImageGeneration(
  args: Record<string, unknown>,
  budget: CopilotImageGenerationBudget | undefined,
  lastUserMessage?: string
): CopilotImageGenerationClaim {
  fillGenerateImagePrompt(args, lastUserMessage)

  if (!budget || budget.limit === undefined) {
    restoreUnnumberedVariationPrompt(args, lastUserMessage)
    return { skip: false }
  }

  if (budget.remaining <= 0) {
    return { skip: true }
  }

  if (
    extractExplicitOutputCount(promptText(args)) === undefined &&
    !budget.restored &&
    lastUserMessage?.trim()
  ) {
    args.prompt = lastUserMessage.trim()
    budget.restored = true
  }

  const explicit = extractExplicitOutputCount(promptText(args))
  const wanted = explicit ?? 1
  const take = Math.min(wanted, budget.remaining)
  if (take <= 0) {
    return { skip: true }
  }

  budget.remaining -= take
  args.maxImages = take
  return { skip: false }
}
