import { createLogger } from '@sim/logger'
import { isRecordLike } from '@sim/utils/object'
import { z } from 'zod'
import { getAvailableSimToolsSummary } from '@/lib/agent-builder/available-tools'
import { AGENT_BUILDER_DOMAIN_GUIDANCE } from '@/lib/agent-builder/domain-guidance'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { REQUIREMENT_LABELS, type RequirementsChecklist } from '@/lib/agent-builder/requirements'
import {
  type AgentSpec,
  agentSpecSchema,
  BACKGROUND_INTERACTION,
  DELIVERY_BLOCK_TYPES,
  deriveMultiStepWorkflows,
  deriveRecordsWorkflows,
  MIN_SCHEDULE_INTERVAL_MINUTES,
  type RecordsConfig,
  recordListInputs,
  recordListOutput,
  SCHEDULE_DAYS,
} from '@/lib/agent-builder/spec'
import {
  confirmedRealValueKeys,
  normalizeExampleInput,
  sourcePairKeys,
} from '@/lib/agent-builder/test-inputs'
import { getBlock } from '@/blocks/registry'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'

const logger = createLogger('AgentSpecExtract')

const MAX_REPORTED_ISSUES = 20
const UPDATED_SPEC_START = '<UPDATED_SPEC>'
const UPDATED_SPEC_END = '</UPDATED_SPEC>'

/** Rules the JSON Schema cannot express; `agentSpecSchema` enforces each one. */
const SPEC_RULES = `Rules the JSON must satisfy:
- version is 1.
- class "run-once": the user fills a form and gets one result. output.kind is "text" or "structured", ui.interaction is "run-once". A text output uses ui.result "prose" or "summary". A structured output never uses "prose". Set ui.run to "async" only when one run can take more than about a minute; the screen then queues the run and shows its status. Omit ui.run otherwise. No other class sets ui.run.
- class "background": runs by itself on a schedule. Requires "background" with schedule, settings, and optional delivery. schedule.kind is "minutes" (every: ${MIN_SCHEDULE_INTERVAL_MINUTES} to 59), "hourly" (minute 0-59), "daily" (time "HH:MM", timezone), "weekly" (day ${SCHEDULE_DAYS.join('|')}, time, timezone), "monthly" (day 1-31, time, timezone), or "custom" (cron, timezone) whose runs are at least ${MIN_SCHEDULE_INTERVAL_MINUTES} minutes apart. timezone is an IANA name such as "Asia/Kolkata". settings maps input keys to the value every scheduled run uses, with a value for every required input. No input is type "files". delivery is {channel: "email" | "slack", to} only when the user asked to receive each result; channel "email" needs a "${DELIVERY_BLOCK_TYPES.email}" tool and an email address in "to", and "slack" needs a "${DELIVERY_BLOCK_TYPES.slack}" tool and a Slack channel ID such as "C0123456789" in "to" (never a #name). output.kind is "text" or "structured" with the same ui.result rules as run-once, and ui.interaction is "${BACKGROUND_INTERACTION}".
- class "chat": an ongoing conversation. output.kind is "stream", ui.interaction is "chat", ui.result is "prose". The user's turn is the input "message"; list any other inputs only for fixed context. Never add an input named "conversationId" or "files": the app sets them. Each example input is {"message": "<one user turn>"}.
- class "records": a CRUD tracker/CRM/inventory backed by a workspace table. Requires a "records" object with entity ({singular, plural}), fields (unique keys, never "id"/"createdAt"/"updatedAt"; type in string|number|boolean|date|select|currency|json; select fields list non-empty options), operations (must include "list", subset of list|create|read|update|delete), actions (up to 5 per-record AI actions with stepIds and editable writes), optional defaultSort, optional filters (any field except json), optional userSort, optional bulk (needs delete), and optional import (needs create). output.kind is "structured" with listPath "rows", ui.interaction is "records", ui.result is "table" or "cards". workflows are derived from records: "records_list" as role "main", one sub-workflow per other operation and AI action, plus "records_delete_many" when bulk is true and "records_import" when import is true. Operations + actions + bulk + import cannot exceed 10.
- class "multi-step": a wizard of 2 to 6 stages. The user reviews each stage result and chooses to continue before the next stage runs. Requires "stages": each has id (identifier, at most 40 characters), title, purpose, inputs (fields the user fills on that stage; keys unique across every stage), output (kind "structured", schema type "object"), and stepIds (one or more steps). ui.interaction is "wizard" and ui.result is "summary". inputs and output on the agent are exactly the first stage's inputs and output. workflows has one entry per stage, id "stage_<stage id>", in the same order. The first is role "main" and omits inputs and output. Each later workflow is role "sub"; its inputs are every top-level property of the previous stage output (required, labeled from the key) followed by that stage's own inputs, and its output is that stage's output. A stage input key must not repeat a field the previous stage already returns. Do not put every step on the main workflow.
- A structured output schema is an object (type "object" with properties), nested at most 6 levels, and every name in "required" is a defined property.
- ui.result "table" or "cards" needs output.listPath: the name of an array property of the output whose items are the rows or cards. "lift" is optional and names an object property of each item that holds the row fields.
- inputs[].key, steps[].id, and workflows[].id are identifiers (letters, digits, underscores, starting with a letter) and are unique.
- tools[].blockType is an exact Arena tool type from the catalog. Every steps[].toolIds entry is one of the listed tools[].blockType values. List each tool once.
- An input that takes only a web link is type "url", or type "string" with format "url". An email address is type "email". A date is type "date". A fixed set of choices is type "select" with a non-empty options list. An input that takes pasted text, or either pasted text or a link, is type "string" with format "verbatim". An input that takes a real name or keyword the user must supply is type "string" with format "identifier". Do not mark every keyword. An input that takes an uploaded document or image is type "files". Only a string input has a format. Only a select input has options.
- ui.features is optional. Set a key only when the user asked for that control. Shared keys: copy, export ("csv" or "markdown"), feedback ("thumbs" or "stars"), citations (structured output must then include a sources or citations field; a wizard needs that field on the last stage; a chat agent ends each reply with a Sources section). Chat-only: attach (false hides the paperclip), suggestedPrompts (1-6 starter lines), welcome, regenerate, editLast, toolTrace. Wizard-only: draft, review. A wizard stage may set optional true so the user can skip it. Background-only: scheduleToggle, editSettings. background.failureDelivery uses the same channel rules as delivery.
- Optional ui.template is "report" or "dashboard". Optional ui.audience is "internal" or "client" and changes copy only.
- examples: 2 or 3 realistic runs. Each input object uses only input keys, and for run-once includes every required input. When the checklist already has the user's real links, pasted text, files, or identifiers, copy those values. Otherwise set a "url", "verbatim", "files", or "identifier" input to null so the test run asks the user for it. Never use example.com, a made-up link, sample article text, or an invented name or keyword. Do not set confirmedInputs.
- workflows: exactly one with role "main", and it has no inputs or output (it uses the agent's). Every step belongs to exactly one workflow. Use one main workflow that owns every step unless a part of the job is reusable or independently testable; then make it a "sub" workflow with its own inputs and a structured output, and give the main step that runs it callsWorkflow set to the sub id. Only main-workflow steps call sub-workflows.`

function specJsonSchema(): string {
  return JSON.stringify(z.toJSONSchema(agentSpecSchema, { io: 'input', unrepresentable: 'any' }))
}

function contextBlock(params: { agentName: string; goals: string }): string {
  return `Agent Name: ${params.agentName}
User's Goal: ${params.goals}

Available Arena Tools & Integrations:
${getAvailableSimToolsSummary()}

AgentSpec JSON Schema:
${specJsonSchema()}

${SPEC_RULES}`
}

function buildExtractionSystemPrompt(params: { agentName: string; goals: string }): string {
  return `You turn an agent-design conversation into an AgentSpec: the typed definition Arena compiles into workflows, tests, and the agent's UI.

${AGENT_BUILDER_DOMAIN_GUIDANCE}

${contextBlock(params)}

Ground every field in the conversation. Where the user gave no detail, choose a pragmatic v1 default: a manual run, an interactive UI, and for run-once a structured output the UI can bind to. Include a tool only when a step needs it, never one the user ruled out. Add an "agent" tool only for AI reasoning (writing, summarizing, classifying, extracting from unstructured text).

Reply with the AgentSpec JSON object only: no markdown fences and no commentary.`
}

/**
 * The system prompt for refining a saved spec in the builder chat. A change comes back inside
 * `<UPDATED_SPEC>` tags; {@link extractUpdatedSpec} reads it.
 */
export function buildSpecRefinementSystemPrompt(params: {
  agentName: string
  goals: string
  spec: AgentSpec
}): string {
  return `You help a user review and change their agent's spec, the typed definition Arena compiles into workflows, tests, and the agent's UI. The user sees it as a PRD.

${AGENT_BUILDER_DOMAIN_GUIDANCE}

${contextBlock(params)}

Current AgentSpec:
${JSON.stringify(params.spec)}

Instructions:
- Answer questions about the agent in concise conversational markdown. Refer to fields by what they mean (inputs, result, tools), not by JSON paths.
- When the user asks for a change, make only that change and keep every other field exactly as it is. Then write a 1-3 sentence summary of what changed, followed by the complete updated AgentSpec JSON between ${UPDATED_SPEC_START} and ${UPDATED_SPEC_END}, with no markdown fence inside the tags.
- Never replace a confirmed real value with an invented one.
- When the user only asks a question, answer it and do not include the tags.`
}

/** Reads the first JSON object in a model reply, with or without a code fence around it. */
export function parseJsonObject(raw: string): unknown {
  const unfenced = raw
    .trim()
    .replace(/^```(?:json)?\s*\n?/i, '')
    .replace(/\n?```\s*$/, '')
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start === -1 || end <= start) return undefined
  try {
    return JSON.parse(unfenced.slice(start, end + 1))
  } catch {
    return undefined
  }
}

type SpecCheck = { spec: AgentSpec; issues: null } | { spec: null; issues: string[] }

/** The model must not mark an example as user-confirmed; only a saved test case does that. */
function dropModelConfirmation(candidate: unknown): unknown {
  if (!isRecordLike(candidate) || !Array.isArray(candidate.examples)) return candidate
  return {
    ...candidate,
    examples: candidate.examples.map((example) => {
      if (!isRecordLike(example) || !('confirmedInputs' in example)) return example
      return Object.fromEntries(
        Object.entries(example).filter(([key]) => key !== 'confirmedInputs')
      )
    }),
  }
}

/** Validates model output as an AgentSpec whose tools are all registered blocks. */
function checkCandidate(candidate: unknown, keepConfirmed = false): SpecCheck {
  if (candidate === undefined) return { spec: null, issues: ['The reply was not a JSON object.'] }
  const raw = keepConfirmed ? candidate : dropModelConfirmation(candidate)
  let withDerivedWorkflows = raw
  if (isRecordLike(raw) && raw.class === 'records' && isRecordLike(raw.records)) {
    try {
      const records = raw.records as RecordsConfig
      withDerivedWorkflows = {
        ...raw,
        inputs: recordListInputs(records),
        output: recordListOutput(records),
        workflows: deriveRecordsWorkflows(records),
      }
    } catch {
      withDerivedWorkflows = raw
    }
  } else if (isRecordLike(raw) && raw.class === 'multi-step' && Array.isArray(raw.stages)) {
    try {
      withDerivedWorkflows = {
        ...raw,
        workflows: deriveMultiStepWorkflows(raw.stages as NonNullable<AgentSpec['stages']>),
      }
    } catch {
      withDerivedWorkflows = raw
    }
  }
  const parsed = agentSpecSchema.safeParse(withDerivedWorkflows)
  if (!parsed.success) {
    return {
      spec: null,
      issues: parsed.error.issues
        .slice(0, MAX_REPORTED_ISSUES)
        .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`),
    }
  }
  const unknownTools = parsed.data.tools
    .map((tool) => tool.blockType)
    .filter((blockType) => !getBlock(blockType))
  if (unknownTools.length > 0) {
    return {
      spec: null,
      issues: unknownTools.map((blockType) => `tools: "${blockType}" is not an Arena tool type`),
    }
  }
  return { spec: parsed.data, issues: null }
}

function applyInputFormat(
  input: AgentSpec['inputs'][number],
  formats: Map<string, NonNullable<AgentSpec['inputs'][number]['format']>>
): AgentSpec['inputs'][number] {
  const format = formats.get(input.key)
  if (!format || input.type !== 'string') return input
  return { ...input, format }
}

/** Copies the format Clarify settled onto matching spec inputs, including wizard stages. */
function applyChecklistFormats(spec: AgentSpec, requirements: RequirementsChecklist): AgentSpec {
  const formats = new Map(
    (requirements.inputs ?? []).flatMap((input) =>
      input.format ? [[input.key, input.format] as const] : []
    )
  )
  if (formats.size === 0) return spec
  return {
    ...spec,
    inputs: spec.inputs.map((input) => applyInputFormat(input, formats)),
    ...(spec.stages
      ? {
          stages: spec.stages.map((stage) => ({
            ...stage,
            inputs: stage.inputs.map((input) => applyInputFormat(input, formats)),
          })),
        }
      : {}),
  }
}

/**
 * Holds the spec to the decisions in the checklist: the agreed class, input formats, and for a
 * background agent the agreed schedule and delivery, which overwrite whatever the model wrote.
 */
function checkAgainstRequirements(
  check: SpecCheck,
  requirements: RequirementsChecklist | undefined
): SpecCheck {
  if (!check.spec || !requirements) return check
  if (requirements.agentClass && check.spec.class !== requirements.agentClass) {
    return {
      spec: null,
      issues: [
        `class: the user agreed on a "${requirements.agentClass}" agent, so write a "${requirements.agentClass}" spec`,
      ],
    }
  }
  const formatted = checkCandidate(applyChecklistFormats(check.spec, requirements), true)
  if (!formatted.spec) return formatted
  const spec = formatted.spec
  if (spec.class !== 'background' || !spec.background) {
    return applyConfirmedExamples(formatted, requirements)
  }

  const { delivery, failureDelivery, schedule } = requirements
  const background = { ...spec.background, ...(schedule ? { schedule } : {}) }
  let tools = spec.tools
  if (delivery === 'none') {
    background.delivery = undefined
  } else if (delivery) {
    background.delivery = delivery
    const blockType = DELIVERY_BLOCK_TYPES[delivery.channel]
    if (!tools.some((tool) => tool.blockType === blockType)) {
      tools = [...tools, { blockType, purpose: `Sends each result by ${delivery.channel}` }]
    }
  }
  if (failureDelivery === 'none') {
    background.failureDelivery = undefined
  } else if (failureDelivery) {
    background.failureDelivery = failureDelivery
    const blockType = DELIVERY_BLOCK_TYPES[failureDelivery.channel]
    if (!tools.some((tool) => tool.blockType === blockType)) {
      tools = [
        ...tools,
        { blockType, purpose: `Reports a failed run by ${failureDelivery.channel}` },
      ]
    }
  }
  return applyConfirmedExamples(checkCandidate({ ...spec, tools, background }, true), requirements)
}

/**
 * Copies the real example values saved in Clarify onto the spec and marks those keys confirmed,
 * so Test can run without asking again. Model-written confirmedInputs were already dropped.
 */
function applyConfirmedExamples(
  check: SpecCheck,
  requirements: RequirementsChecklist | undefined
): SpecCheck {
  if (!check.spec || !requirements?.examples?.length) return check
  const spec = check.spec
  const specKeys = new Set(spec.inputs.map((input) => input.key))
  for (const confirmed of requirements.examples) {
    for (const key of Object.keys(confirmed.input)) {
      if (!specKeys.has(key)) {
        return {
          spec: null,
          issues: [`examples: checklist input "${key}" is not in the spec`],
        }
      }
    }
  }
  const examples = requirements.examples.map((confirmed, index) => {
    const model = spec.examples[index]
    const merged = normalizeExampleInput(spec, { ...(model?.input ?? {}), ...confirmed.input })
    for (const key of Object.keys(merged)) {
      if (!specKeys.has(key)) delete merged[key]
    }
    for (const key of sourcePairKeys(spec)) {
      if (
        !(key in confirmed.input) ||
        confirmed.input[key] === null ||
        confirmed.input[key] === ''
      ) {
        merged[key] = null
      }
    }
    const confirmedInputs = confirmedRealValueKeys(spec, merged)
    return {
      input: merged,
      expectation: confirmed.expectation,
      ...(confirmedInputs.length > 0 ? { confirmedInputs } : {}),
    }
  })
  return checkCandidate({ ...spec, examples }, true)
}

/**
 * Restores confirmed real values from the previously stored spec after a chat refinement.
 * Clarify examples are not copied again, so later Test edits stay in place.
 */
export function restoreConfirmedExamples(spec: AgentSpec, previous: AgentSpec): AgentSpec {
  const examples = spec.examples.map((example, index) => {
    const prior = previous.examples[index]
    if (!prior?.confirmedInputs?.length) return example
    const input = { ...example.input }
    for (const key of prior.confirmedInputs) {
      if (key in prior.input) input[key] = prior.input[key]
    }
    const confirmedInputs = prior.confirmedInputs.filter((key) => key in input)
    return {
      ...example,
      input,
      ...(confirmedInputs.length > 0 ? { confirmedInputs } : {}),
    }
  })
  return { ...spec, examples }
}

function requirementsBlock(requirements: RequirementsChecklist): string {
  const agreed = requirements.items
    .filter((item) => item.status === 'answered' && item.summary)
    .map((item) => `- ${REQUIREMENT_LABELS[item.id]}: ${item.summary}`)
  const defaults = requirements.items
    .filter((item) => item.status === 'defaulted' && item.proposedDefault)
    .map((item) => `- ${REQUIREMENT_LABELS[item.id]}: ${item.proposedDefault}`)
  return [
    requirements.agentClass ? `The agent class is "${requirements.agentClass}".` : '',
    agreed.length > 0 ? `Decisions the user made:\n${agreed.join('\n')}` : '',
    defaults.length > 0 ? `Defaults the user accepted:\n${defaults.join('\n')}` : '',
    requirements.schedule
      ? `Use exactly this schedule: ${JSON.stringify(requirements.schedule)}`
      : '',
    requirements.delivery === 'none'
      ? 'Omit background.delivery: results stay in the run history.'
      : requirements.delivery
        ? `Use exactly this delivery: ${JSON.stringify(requirements.delivery)}`
        : '',
    requirements.failureDelivery === 'none'
      ? 'Omit background.failureDelivery: a failed run stays in the run history.'
      : requirements.failureDelivery
        ? `Use exactly this failure delivery: ${JSON.stringify(requirements.failureDelivery)}`
        : '',
    requirements.inputs?.length
      ? `Use exactly these inputs, including each format: ${JSON.stringify(requirements.inputs)}`
      : '',
    requirements.examples?.length
      ? `Use exactly these examples, including the real input values: ${JSON.stringify(requirements.examples)}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n')
}

/** The spec the model wrote failed validation twice; `issues` says why. */
export class AgentSpecExtractionError extends Error {
  constructor(readonly issues: string[]) {
    super('The agent spec could not be built from the conversation. Try generating it again.')
    this.name = 'AgentSpecExtractionError'
  }
}

async function complete(messages: ChatMessage[]): Promise<string> {
  const { config, provider } = getAgentBuilderProvider()
  let text = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    messages,
    temperature: 0.2,
    maxTokens: 8192,
    thinkingLevel: 'medium',
  })) {
    if (chunk.type === 'text' && chunk.content) text += chunk.content
  }
  return text
}

/**
 * Builds the AgentSpec from the clarification conversation. A reply that fails validation is
 * sent back once with its issues; a second failure throws {@link AgentSpecExtractionError}.
 */
export async function extractAgentSpec(params: {
  agentName: string
  goals: string
  conversation: ChatMessage[]
  /** The checklist the PRD gate passed; the spec must agree with it. */
  requirements?: RequirementsChecklist
}): Promise<AgentSpec> {
  const agreed = params.requirements ? requirementsBlock(params.requirements) : ''
  const messages: ChatMessage[] = [
    { role: 'system', content: buildExtractionSystemPrompt(params) },
    ...params.conversation,
    {
      role: 'user',
      content: `Write the AgentSpec for "${params.agentName}" from our conversation above.${agreed ? `\n\n${agreed}` : ''}`,
    },
  ]
  const check = (raw: string) =>
    checkAgainstRequirements(checkCandidate(parseJsonObject(raw)), params.requirements)

  const first = await complete(messages)
  const firstCheck = check(first)
  if (firstCheck.spec) return firstCheck.spec

  logger.warn('Agent spec failed validation, retrying once', {
    issueCount: firstCheck.issues.length,
  })
  const retry = await complete([
    ...messages,
    { role: 'assistant', content: first },
    {
      role: 'user',
      content: `That AgentSpec is invalid:\n${firstCheck.issues.map((issue) => `- ${issue}`).join('\n')}\n\nReply with the corrected AgentSpec JSON object only.`,
    },
  ])
  const retryCheck = check(retry)
  if (retryCheck.spec) return retryCheck.spec
  throw new AgentSpecExtractionError(retryCheck.issues)
}

/**
 * Splits a refinement reply into the text shown to the user and the updated spec it carries.
 * `issues` is set when the reply carried a spec that failed validation, so nothing is saved.
 */
export function extractUpdatedSpec(raw: string): {
  cleanText: string
  spec: AgentSpec | null
  issues: string[] | null
} {
  const startIdx = raw.indexOf(UPDATED_SPEC_START)
  if (startIdx === -1) return { cleanText: raw.trim(), spec: null, issues: null }
  const endIdx = raw.indexOf(UPDATED_SPEC_END, startIdx + UPDATED_SPEC_START.length)
  const body =
    endIdx === -1
      ? raw.slice(startIdx + UPDATED_SPEC_START.length)
      : raw.slice(startIdx + UPDATED_SPEC_START.length, endIdx)
  const after = endIdx === -1 ? '' : raw.slice(endIdx + UPDATED_SPEC_END.length).trim()
  const cleanText =
    [raw.slice(0, startIdx).trim(), after].filter(Boolean).join('\n\n') || 'Updated the spec.'
  const check = checkCandidate(parseJsonObject(body))
  return check.spec
    ? { cleanText, spec: check.spec, issues: null }
    : { cleanText, spec: null, issues: check.issues }
}
