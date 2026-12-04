import { describe, expect, it } from 'vitest'
import { ARENA_FAILURE_MODES, missingFailureModes } from './arena-failure-modes'

describe('missingFailureModes', () => {
  it('reports a mode whose test title was removed', () => {
    const mode = ARENA_FAILURE_MODES[0]
    const missing = missingFailureModes((file) =>
      file === mode.testFile ? "it('some other behavior', () => {})" : "it('unused')"
    )
    expect(missing.some((line) => line.startsWith(mode.id))).toBe(true)
  })

  it('accepts the title the mode names', () => {
    const sources = new Map<string, string>()
    for (const mode of ARENA_FAILURE_MODES) {
      sources.set(
        mode.testFile,
        `${sources.get(mode.testFile) ?? ''}\nit('${mode.title}', () => {})`
      )
    }
    expect(missingFailureModes((file) => sources.get(file))).toEqual([])
  })
})
