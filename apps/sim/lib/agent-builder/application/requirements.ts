import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { and, eq, isNull } from 'drizzle-orm'
import { agentBuilderOperations } from '@/lib/agent-builder/application/operations'
import { agentNotFound } from '@/lib/agent-builder/application/spec'
import {
  checklistExamplesComplete,
  checklistMissingStructuredInputs,
  mergeAssessedRequirements,
  type RequirementExample,
  type RequirementsChecklist,
  readRequirements,
  realValueSpecFromChecklist,
  recapRequirementExamples,
  requirementGaps,
} from '@/lib/agent-builder/requirements'
import {
  assessRequirements,
  generateExampleDrafts,
} from '@/lib/agent-builder/requirements-assessment'
import {
  exampleRealValueIssues,
  normalizeExampleInput,
  sourcePairKeys,
} from '@/lib/agent-builder/test-inputs'
import { defineAuthorizedWorkspaceUseCase } from '@/lib/core/application'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { resolveActiveWorkspaceApplicationContext } from '@/lib/workspaces/application/context'
import { appendMessage, getMessages } from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

const agentScope = (input: { workspaceId: string; agentId: string }) =>
  and(
    eq(agentBuilder.id, input.agentId),
    eq(agentBuilder.workspaceId, input.workspaceId),
    isNull(agentBuilder.deletedAt)
  )

/** Saves the checklist on the agent so the clarify screen and the PRD gate read the same one. */
export async function storeRequirements(
  target: { workspaceId: string; agentId: string },
  checklist: RequirementsChecklist
): Promise<void> {
  await db
    .update(agentBuilder)
    .set({ requirements: checklist })
    .where(
      and(eq(agentBuilder.id, target.agentId), eq(agentBuilder.workspaceId, target.workspaceId))
    )
}

/**
 * The checklist for the conversation as it stands: the stored one when it was assessed from
 * every message, otherwise a fresh assessment that is stored for next time.
 */
export async function currentRequirements(params: {
  workspaceId: string
  agentId: string
  agentName: string
  goals: string
  stored: unknown
  conversation: ChatMessage[]
}): Promise<RequirementsChecklist> {
  const stored = readRequirements(params.stored)
  if (
    stored &&
    stored.messageCount === params.conversation.length &&
    !checklistMissingStructuredInputs(stored)
  ) {
    return stored
  }
  const assessed = mergeAssessedRequirements(stored, await assessRequirements(params), params.goals)
  await storeRequirements(params, assessed)
  return assessed
}

interface SaveRequirementExamplesInput {
  workspaceId: string
  agentId: string
  examples: RequirementExample[]
}

interface SaveRequirementExamplesResult {
  requirements: RequirementsChecklist
  readyForPrd: boolean
  recap: string
}

/**
 * Saves the real values the user gave for each example. The checklist must already list the
 * inputs those values belong to, and every example must be complete before it is stored.
 */
export const saveRequirementExamples = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.saveRequirementExamples,
  resolveContext: ({ input }: { input: SaveRequirementExamplesInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<SaveRequirementExamplesResult> {
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const [row] = await db
      .select({
        requirements: agentBuilder.requirements,
        goals: agentBuilder.goals,
        conversationId: agentBuilder.conversationId,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .limit(1)
    if (!row) throw agentNotFound()

    const stored = readRequirements(row.requirements)
    if (!stored) {
      throw new OrchestrationError(
        'validation',
        'Answer the clarifying questions before adding example inputs.'
      )
    }
    const spec = realValueSpecFromChecklist(stored, row.goals)
    if ((stored.agentClass === 'run-once' || stored.agentClass === 'multi-step') && !spec) {
      throw new OrchestrationError(
        'validation',
        'The agent inputs are not known yet. Finish the clarifying questions first.'
      )
    }

    const examples = input.examples.map((example) => ({
      ...example,
      input: spec ? normalizeExampleInput(spec, example.input) : example.input,
    }))
    if (spec) {
      const pair = new Set(sourcePairKeys(spec))
      const issues = examples.flatMap((example, index) => {
        const missingRequired = (stored.inputs ?? []).flatMap((field) => {
          if (!field.required || pair.has(field.key)) return []
          const value = example.input[field.key]
          const empty =
            value === null ||
            value === undefined ||
            value === '' ||
            (Array.isArray(value) && value.length === 0)
          return empty ? [`${field.label} is required`] : []
        })
        return [...missingRequired, ...exampleRealValueIssues(spec, example.input)].map(
          (issue) => `Example ${index + 1}: ${issue}`
        )
      })
      if (issues.length > 0) {
        throw new OrchestrationError('validation', issues[0] ?? 'Example inputs are incomplete')
      }
    }
    const answeredExamples = {
      id: 'examples' as const,
      status: 'answered' as const,
      summary: `${examples.length} examples`,
    }
    const next: RequirementsChecklist = {
      ...stored,
      examples,
      items: stored.items.some((item) => item.id === 'examples')
        ? stored.items.map((item) => (item.id === 'examples' ? answeredExamples : item))
        : [...stored.items, answeredExamples],
    }
    if (!checklistExamplesComplete(next, row.goals)) {
      throw new OrchestrationError(
        'validation',
        'Give a real value for every example before continuing.'
      )
    }
    await storeRequirements(target, next)
    const recap = recapRequirementExamples(examples)
    if (row.conversationId) {
      await appendMessage({
        conversationId: row.conversationId,
        role: 'assistant',
        content: { text: recap },
      })
    }
    return {
      requirements: next,
      readyForPrd: requirementGaps(next, { acceptDefaults: false, goals: row.goals }).length === 0,
      recap,
    }
  },
})

interface GenerateRequirementExamplesInput {
  workspaceId: string
  agentId: string
}

/**
 * Proposes two example drafts from the goal, settled inputs, and conversation. Does not save.
 */
export const generateRequirementExamples = defineAuthorizedWorkspaceUseCase({
  operation: agentBuilderOperations.generateRequirementExamples,
  resolveContext: ({ input }: { input: GenerateRequirementExamplesInput }) =>
    resolveActiveWorkspaceApplicationContext(input.workspaceId),
  authorizationOptions: {},
  async execute({ input, context }): Promise<{ examples: RequirementExample[] }> {
    const target = { workspaceId: context.workspaceId, agentId: input.agentId }
    const [row] = await db
      .select({
        requirements: agentBuilder.requirements,
        goals: agentBuilder.goals,
        agentName: agentBuilder.agentName,
        conversationId: agentBuilder.conversationId,
      })
      .from(agentBuilder)
      .where(agentScope(target))
      .limit(1)
    if (!row) throw agentNotFound()
    const stored = readRequirements(row.requirements)
    if (!stored) {
      throw new OrchestrationError(
        'validation',
        'Answer the clarifying questions before generating example inputs.'
      )
    }
    const conversation = row.conversationId
      ? (await getMessages(row.conversationId)).map((message) => ({
          role: message.role === 'user' ? ('user' as const) : ('assistant' as const),
          content:
            typeof message.content === 'object' &&
            message.content &&
            'text' in message.content &&
            typeof message.content.text === 'string'
              ? message.content.text
              : '',
        }))
      : []
    const examples = await generateExampleDrafts({
      agentName: row.agentName,
      goals: row.goals,
      checklist: stored,
      conversation,
    })
    return { examples }
  },
})
