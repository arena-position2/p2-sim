import { createLogger } from '@sim/logger'
import { z } from 'zod'
import { AGENT_BUILDER_DOMAIN_GUIDANCE } from '@/lib/agent-builder/domain-guidance'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  REQUIREMENT_IDS,
  REQUIREMENT_LABELS,
  type RequirementExample,
  type RequirementsChecklist,
  realValueSpecFromChecklist,
  requiredRequirementIds,
  requirementExampleSchema,
  requirementsChecklistSchema,
} from '@/lib/agent-builder/requirements'
import { MIN_SCHEDULE_INTERVAL_MINUTES } from '@/lib/agent-builder/spec'
import { parseJsonObject } from '@/lib/agent-builder/spec-extraction'
import {
  isUsableTestLink,
  normalizeExampleInput,
  realValueInputs,
} from '@/lib/agent-builder/test-inputs'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

const logger = createLogger('AgentRequirements')

const assessmentSchema = requirementsChecklistSchema.omit({ messageCount: true })

const ITEM_GUIDE = REQUIREMENT_IDS.map((id) => `- ${id}: ${REQUIREMENT_LABELS[id]}`).join('\n')

const CLASS_GUIDE = `Classes and the items each needs besides agent_class, outcome, external_effects, and examples:
- run-once (fill a form, get one result): ${requiredRequirementIds('run-once').slice(2).join(', ')}
- multi-step (a wizard the user reviews stage by stage): ${requiredRequirementIds('multi-step').slice(2).join(', ')}
- background (runs by itself on a schedule): ${requiredRequirementIds('background').slice(2).join(', ')}
- records (a tracker of records the user creates, edits, searches, deletes): ${requiredRequirementIds('records').slice(2).join(', ')}
- chat (an ongoing conversation): ${requiredRequirementIds('chat').slice(2).join(', ')}`

function systemPrompt(params: { agentName: string; goals: string }): string {
  return `You audit an agent-design conversation and report which build decisions it has settled. You never ask the user anything and never invent an answer.

${AGENT_BUILDER_DOMAIN_GUIDANCE}

Agent Name: ${params.agentName}
User's Goal: ${params.goals}

Items:
${ITEM_GUIDE}

${CLASS_GUIDE}

For each item that applies, report one status:
- "answered": the user stated it, or confirmed a value the assistant proposed. Put what they said in "summary".
- "defaulted": the user did not settle it, but a safe v1 value exists. Put that value in "proposedDefault". Never use "defaulted" for agent_class, outcome, cadence, timezone, delivery, failure_delivery, external_effects, or examples.
- "missing": not settled and no safe default.

Rules:
- agentClass is the class the conversation settled, or null.
- outcome is answered only when the result is concrete (what gets produced or changed), not an area such as "help with tickets".
- external_effects covers anything the agent writes, posts, or sends outside the run's own result. If it does nothing like that, it is answered with summary "None".
- For a background agent, "schedule" is the agreed schedule as one of: {"kind":"minutes","every":N} with N from ${MIN_SCHEDULE_INTERVAL_MINUTES} to 59, {"kind":"hourly","minute":M}, {"kind":"daily","time":"HH:MM","timezone":IANA}, {"kind":"weekly","day":"MON".."SUN","time","timezone"}, {"kind":"monthly","day":1-31,"time","timezone"}, or {"kind":"custom","cron","timezone"}. Leave it null until both cadence and timezone (when the kind has one) are answered.
- For a background agent, "delivery" is {"channel":"email"|"slack","to":...} once the user named the channel and recipient, "none" once they said results stay in the run history, and null otherwise.
- For a background agent, "failureDelivery" is {"channel":"email"|"slack","to":...} once the user named where a failed run is reported, "none" once they said a failure stays in the run history, and null otherwise.
- Omit items that do not apply to the class. When agentClass is null, report only agent_class, outcome, external_effects, and examples.
- When inputs are answered, also return "inputs": each execute field as {"key","label","type","required","format?","options?"}. type is string, number, boolean, object, array, files, date, select, email, or url. format is "url" for a link, "verbatim" for pasted text or a link, or "identifier" for a real name or keyword the user must supply. Do not mark every keyword. A select input lists non-empty options. Use the keys the user agreed. Do not invent sample article text, links, or identifiers.
- When the conversation stated or confirmed sample runs, return "examples": 2 or 3 items, each {"input": {field: value}, "expectation": "..."}. Use the settled input keys. Prefer values the user gave or confirmed. Do not invent a file. Do not invent a placeholder link such as example.com. If only some samples were named, return those as "proposedExamples" and leave examples missing.
- examples is answered only when 2 or 3 complete samples were stated or confirmed. Never mark examples defaulted.

Reply with one JSON object only, no fences: {"agentClass", "items": [{"id","status","summary?","proposedDefault?"}], "schedule?", "delivery?", "failureDelivery?", "inputs?", "examples?", "proposedExamples?"}.`
}

async function complete(messages: ChatMessage[]): Promise<string> {
  const { config, provider } = getAgentBuilderProvider()
  let text = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    messages,
    temperature: 0,
    maxTokens: 4096,
    thinkingLevel: 'low',
  })) {
    if (chunk.type === 'text' && chunk.content) text += chunk.content
  }
  return text
}

function issuesOf(error: z.ZodError): string[] {
  return error.issues
    .slice(0, 20)
    .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
}

/**
 * Reads the conversation into a requirements checklist with one structured model call. A reply
 * that fails the schema is sent back once with its issues; a second failure throws.
 */
export async function assessRequirements(params: {
  agentName: string
  goals: string
  conversation: ChatMessage[]
}): Promise<RequirementsChecklist> {
  const transcript = params.conversation
    .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
    .join('\n\n')
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt(params) },
    { role: 'user', content: `Conversation:\n\n${transcript || '(no messages yet)'}` },
  ]

  const first = await complete(messages)
  const firstCheck = assessmentSchema.safeParse(parseJsonObject(first))
  if (firstCheck.success) {
    return { ...firstCheck.data, messageCount: params.conversation.length }
  }

  logger.warn('Requirements assessment failed validation, retrying once', {
    issueCount: firstCheck.error.issues.length,
  })
  const retry = await complete([
    ...messages,
    { role: 'assistant', content: first },
    {
      role: 'user',
      content: `That reply is invalid:\n${issuesOf(firstCheck.error)
        .map((issue) => `- ${issue}`)
        .join('\n')}\n\nReply with the corrected JSON object only.`,
    },
  ])
  const retryCheck = assessmentSchema.safeParse(parseJsonObject(retry))
  if (retryCheck.success) {
    return { ...retryCheck.data, messageCount: params.conversation.length }
  }
  throw new Error('Could not read the requirements from the conversation. Try again.')
}

const draftsSchema = z.object({
  examples: z.array(requirementExampleSchema).min(2).max(3),
})

function sanitizeDraft(
  checklist: RequirementsChecklist,
  goals: string,
  example: RequirementExample
): RequirementExample {
  const spec = realValueSpecFromChecklist(checklist, goals)
  const input = { ...example.input }
  if (!spec) return { input, expectation: example.expectation }
  for (const field of realValueInputs(spec)) {
    if (field.kind === 'files') {
      input[field.key] = null
      continue
    }
    const value = input[field.key]
    if (
      (field.kind === 'url' || field.kind === 'verbatim') &&
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !isUsableTestLink(value) &&
      /^https?:\/\//i.test(value.trim())
    ) {
      input[field.key] = null
    }
  }
  return { input: normalizeExampleInput(spec, input), expectation: example.expectation }
}

/**
 * Proposes two example drafts for the optional form. Does not save them.
 */
export async function generateExampleDrafts(params: {
  agentName: string
  goals: string
  checklist: RequirementsChecklist
  conversation: ChatMessage[]
}): Promise<RequirementExample[]> {
  const transcript = params.conversation
    .map((message) => `${message.role.toUpperCase()}: ${message.content}`)
    .join('\n\n')
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: `You propose two realistic example runs for an agent. You never save them and never invent a file.

Agent Name: ${params.agentName}
User's Goal: ${params.goals}
Class: ${params.checklist.agentClass ?? 'unknown'}
Inputs: ${JSON.stringify(params.checklist.inputs ?? [])}

Rules:
- Return 2 examples, each {"input": {field: value}, "expectation": "..."}.
- Use the settled input keys. Leave a file field null.
- Do not use example.com or another placeholder host.
- For a pair such as a link or pasted text, fill exactly one side.
- Prefer values the conversation already named.

Reply with one JSON object only, no fences: {"examples":[...]}.`,
    },
    { role: 'user', content: `Conversation:\n\n${transcript || '(no messages yet)'}` },
  ]
  const first = await complete(messages)
  const firstCheck = draftsSchema.safeParse(parseJsonObject(first))
  const parsed = firstCheck.success
    ? firstCheck.data
    : draftsSchema.safeParse(
        parseJsonObject(
          await complete([
            ...messages,
            { role: 'assistant', content: first },
            {
              role: 'user',
              content: `That reply is invalid:\n${issuesOf(firstCheck.error)
                .map((issue) => `- ${issue}`)
                .join('\n')}\n\nReply with the corrected JSON object only.`,
            },
          ])
        )
      )
  if (!parsed.success) {
    throw new Error('Could not propose example inputs. Try again.')
  }
  return parsed.data.examples.map((example) =>
    sanitizeDraft(params.checklist, params.goals, example)
  )
}
