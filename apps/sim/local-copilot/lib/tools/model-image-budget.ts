/** Most images `read` may attach for the model in one user turn, across all tool rounds. */
export const MAX_MODEL_IMAGES_PER_TURN = 3

/**
 * Shared across `{ ...toolCtx }` copies so parallel `read` calls draw from one
 * counter for the user turn.
 */
export interface CopilotModelImageBudget {
  remaining: number
}

export function createCopilotModelImageBudget(): CopilotModelImageBudget {
  return { remaining: MAX_MODEL_IMAGES_PER_TURN }
}

/**
 * Reserves one image slot. Synchronous: callers must run it before the first
 * await so parallel reads cannot each pass the check.
 */
export function claimModelImageSlot(budget: CopilotModelImageBudget): boolean {
  if (budget.remaining <= 0) return false
  budget.remaining -= 1
  return true
}

/** Returns a slot claimed for an image that was never attached. */
export function releaseModelImageSlot(budget: CopilotModelImageBudget): void {
  budget.remaining = Math.min(MAX_MODEL_IMAGES_PER_TURN, budget.remaining + 1)
}
