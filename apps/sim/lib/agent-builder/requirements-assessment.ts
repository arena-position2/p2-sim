import { createLogger } from '@sim/logger'
import type { z } from 'zod'
import { AGENT_BUILDER_DOMAIN_GUIDANCE } from '@/lib/agent-builder/domain-guidance'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import {
  REQUIREMENT_IDS,
  REQUIREMENT_LABELS,
  type RequirementsChecklist,
  requiredRequirementIds,
  requirementsChecklistSchema,
} from '@/lib/agent-builder/requirements'
import { MIN_SCHEDULE_INTERVAL_MINUTES } from '@/lib/agent-builder/spec'
import { parseJsonObject } from '@/lib/agent-builder/spec-extraction'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

const logger = createLogger('AgentRequirements')

const assessmentSchema = requirementsChecklistSchema.omit({ messageCount: true, examples: true })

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
- "defaulted": the user did not settle it, but a safe v1 value exists. Put that value in "proposedDefault". Never use "defaulted" for agent_class, outcome, cadence, timezone, delivery, failure_delivery, or external_effects.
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
- Do not return "examples". The user fills real example values on the form.

Reply with one JSON object only, no fences: {"agentClass", "items": [{"id","status","summary?","proposedDefault?"}], "schedule?", "delivery?", "failureDelivery?", "inputs?"}.`
}

async function complete(messages: ChatMessage[]): Promise<string> {
  const { config, provider } = getAgentBuilderProvider()
  let text = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    messages,
    temperature: 0,
    maxTokens: 2048,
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
