export const AGENT_BUILDER_STALE_STEPS = ['prd', 'tools', 'workflow', 'test', 'ui'] as const

export type AgentBuilderStaleStep = (typeof AGENT_BUILDER_STALE_STEPS)[number]

/** A workflow, saved tests, or a saved UI already exists, so an upstream edit must redo later steps. */
export function hasBuiltArtifact(agent: {
  workflowId?: string | null
  testCasesResult?: unknown
  uiResult?: unknown
}): boolean {
  return Boolean(agent.workflowId || agent.testCasesResult || agent.uiResult)
}

export function staleStepMessage(step: AgentBuilderStaleStep): string {
  switch (step) {
    case 'prd':
      return 'The goal changed. Regenerate the PRD before the later steps.'
    case 'tools':
      return 'The PRD changed. Recalculate tools before the later steps.'
    case 'workflow':
      return 'The PRD changed. Update the workflow before tests and the UI.'
    case 'test':
      return 'Run the tests until every required case passes before the UI.'
    case 'ui':
      return 'The tests or the screen settings changed. Rebuild the UI.'
  }
}

const STALE_STEP_NUMBER: Record<AgentBuilderStaleStep, number> = {
  prd: 2,
  tools: 3,
  workflow: 4,
  test: 5,
  ui: 6,
}

export function staleStepNumber(step: AgentBuilderStaleStep): number {
  return STALE_STEP_NUMBER[step]
}
