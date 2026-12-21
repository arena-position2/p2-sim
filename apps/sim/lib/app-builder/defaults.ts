import type { createStateStore } from '@json-render/core'
import { RUN_IDLE } from './runtime'

export const DEFAULT_MODEL = 'claude-sonnet-5-5'

/** Starts empty. The app prompt, PRD, and endpoints all come from the builder inputs. */
export const INITIAL_STATE = {
  form: {},
  config: { endpoints: [] },
  run: RUN_IDLE,
}

type StateStore = ReturnType<typeof createStateStore>

/**
 * Writes a spec's initial state into the live store, one top-level key at a time.
 * `overwrite` replaces keys the store already has (fresh generation or load); otherwise only missing keys are filled.
 */
export function seedStateFromSpec(
  store: StateStore,
  generated: Record<string, unknown>,
  { overwrite }: { overwrite: boolean }
): void {
  const current = store.getSnapshot()
  const updates: Record<string, unknown> = {}
  if (overwrite) {
    for (const key of Object.keys(current)) {
      if (!(key in INITIAL_STATE) && !(key in generated)) updates[`/${key}`] = undefined
    }
  }
  for (const [key, value] of Object.entries(generated)) {
    if (key === 'config' || key === 'run') continue
    if (overwrite || current[key] === undefined) updates[`/${key}`] = value
  }
  if (Object.keys(updates).length > 0) store.update(updates)
}
