import { describe, expect, it } from 'vitest'
import {
  BUILD_DISABLED_TOOLS,
  MAX_VERIFY_FIX_EDITS,
  MAX_VERIFY_RUNS,
  VERIFY_DISABLED_TOOLS,
} from './workflow-verify-pass'

describe('workflow-verify-pass caps', () => {
  it('exposes strict run/edit ceilings', () => {
    expect(MAX_VERIFY_FIX_EDITS).toBe(2)
    expect(MAX_VERIFY_RUNS).toBe(3)
  })

  it('allows run tools only on the verify tool list', () => {
    expect(BUILD_DISABLED_TOOLS).toContain('run_workflow')
    expect(VERIFY_DISABLED_TOOLS).not.toContain('run_workflow')
    expect(VERIFY_DISABLED_TOOLS).toContain('create_workflow')
  })
})
