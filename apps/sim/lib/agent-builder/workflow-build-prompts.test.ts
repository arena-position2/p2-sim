import { describe, expect, it } from 'vitest'
import {
  BUILD_DISABLED_TOOLS,
  buildVerifyPrompt,
  MAX_VERIFY_FIX_EDITS,
  RESPONSE_EDITOR_MODE_LINES,
  responseAndTerminalInstructionLines,
  VERIFY_DISABLED_TOOLS,
} from './workflow-build-prompts'

describe('workflow-build-prompts', () => {
  it('build verify prompt allows run_workflow with capped fixes and Editor mode', () => {
    const prompt = buildVerifyPrompt({
      agentName: 'Article Briefs',
      workflowId: 'wf-1',
      goals: 'Generate briefs',
      prdContent: '## 3. Inputs',
      prdToolsSection: '## 6. Tools\n- Exa',
      connectedCredentialsSummary: 'cred-1',
      errorContext: 'HTTP 500',
    })

    expect(prompt).toContain('run_workflow ONCE')
    expect(prompt).toContain(`At most ${MAX_VERIFY_FIX_EDITS} edit_workflow fix rounds`)
    expect(prompt).toContain('Do not exceed 2 successful re-runs')
    expect(prompt).toContain('dataMode` to `json`')
    expect(prompt).toContain('Editor')
    expect(prompt).toContain('HTTP 500')
    expect(prompt).toContain('upstream block')
    expect(prompt).toContain('empty result is valid')
    expect(prompt).not.toContain('call edit_workflow once')
    expect(prompt).not.toContain('HTTP 200 or success: true is still a failed run')
    expect(prompt).toContain('Do NOT call run_workflow_until_block')
    expect(prompt).toContain('tableId')
    expect(prompt).toContain('user_table')
  })

  it('build/fix/populate lines require Response Editor mode and table binding', () => {
    for (const kind of ['build', 'fix', 'populate'] as const) {
      const lines = responseAndTerminalInstructionLines(kind).join('\n')
      expect(lines).toContain('dataMode')
      expect(lines).toContain('json')
      expect(lines).toContain('Editor')
      expect(lines).toContain('tableId')
      expect(lines).toContain('user_table')
    }
    expect(RESPONSE_EDITOR_MODE_LINES.some((line) => line.includes('dataMode'))).toBe(true)
  })

  it('verify tools allow run_workflow but build tools do not', () => {
    expect(BUILD_DISABLED_TOOLS).toContain('run_workflow')
    expect(BUILD_DISABLED_TOOLS).toContain('get_workflow_run_options')
    expect(VERIFY_DISABLED_TOOLS).not.toContain('run_workflow')
    expect(VERIFY_DISABLED_TOOLS).not.toContain('get_workflow_run_options')
    expect(VERIFY_DISABLED_TOOLS).toContain('delete_workflow')
    expect(VERIFY_DISABLED_TOOLS).toContain('run_block')
  })
})
