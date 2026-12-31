import { createLogger } from '@sim/logger'
import { toStringOrNull } from '@sim/utils/coerce'
import { getErrorMessage } from '@sim/utils/errors'
import { isRecordLike } from '@sim/utils/object'
import { AGENT_BUILDER_DOMAIN_GUIDANCE } from '@/lib/agent-builder/domain-guidance'
import { getAgentBuilderProvider } from '@/lib/agent-builder/model-config'
import { redactCurlKey } from '@/lib/agent-builder/redact-deploy'
import {
  type AgentSpec,
  type AgentSpecExample,
  agentSpecSchema,
  CHAT_MESSAGE_KEY,
  renderAgentPrd,
} from '@/lib/agent-builder/spec'
import { realValueKind, reuseConfirmedSources } from '@/lib/agent-builder/test-inputs'

const logger = createLogger('AgentBuilderTestCaseGeneration')

/** The spec schema caps examples at 10. */
const MAX_SPEC_EXAMPLES = 10
const MIN_LEGACY_CASES = 2

export interface LegacyTestCase {
  title: string
  description: string
  input: Record<string, unknown>
}

function varyExecuteBody(
  body: Record<string, unknown>,
  agentName: string,
  goals: string
): Record<string, unknown> {
  if (typeof body.input === 'string') {
    return { input: `Edge case for ${agentName}: ${goals}` }
  }
  if (isRecordLike(body.input)) {
    const next: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body.input)) {
      next[key] = typeof value === 'string' ? `Edge: ${value}` : value
    }
    return { input: next }
  }
  return body
}

/**
 * Generated cases sometimes put Start fields at the top of `input` and
 * sometimes nest them under `input.input`. The execute call needs the same
 * envelope as the deploy curl: `{ input: <field object or goal sentence> }`.
 */
export function asExecuteBody(
  input: Record<string, unknown>,
  example: Record<string, unknown>
): Record<string, unknown> {
  if ('input' in input) return input
  if (isRecordLike(example.input)) return { input }
  return input
}

/**
 * Test cases for an agent built before the spec existed, from its PRD and Start fields. Nothing
 * judges them; a spec agent uses {@link withGeneratedExamples} instead.
 */
export async function generateLegacyTestCases(params: {
  agentName: string
  goals: string
  prdContent: string
  curlCommand: string
  executeBodyExample: Record<string, unknown>
  fieldList: string
  maxCases: number
}): Promise<LegacyTestCase[]> {
  const fallback: LegacyTestCase[] = [
    {
      title: 'Standard Happy Path Input',
      description: `Validates core end-to-end execution of ${params.agentName} with a typical realistic request.`,
      input: params.executeBodyExample,
    },
    {
      title: 'Edge Case / Targeted Input',
      description: `Validates ${params.agentName} with a narrower, high-specificity request and constraints.`,
      input: varyExecuteBody(params.executeBodyExample, params.agentName, params.goals),
    },
  ]

  try {
    const { config, provider } = getAgentBuilderProvider()
    let raw = ''
    for await (const chunk of provider.chatCompletionStream({
      model: config.model,
      temperature: 0.3,
      maxTokens: 4000,
      messages: [
        {
          role: 'system',
          content: [
            'You are a QA engineer designing API test cases for an Arena workflow agent.',
            'Read the Agent PRD and list every user-facing operation it describes. Emit one realistic test case per operation.',
            'A todo or CRUD app that creates, lists, updates, and deletes should include those four, plus one invalid or empty input.',
            'A single-action agent gets a happy path and one edge or invalid input. Do not invent operations the PRD does not describe.',
            `Return between ${MIN_LEGACY_CASES} and ${params.maxCases} cases.`,
            'Each case "input" is the full JSON request body. It must be an object whose "input" property is an object keyed by the Start field names, with values matching each field type.',
            'When the only Start field is the reserved string named input, "input" is a string instead of an object.',
            'Respond ONLY with a valid JSON array of objects matching this exact shape:',
            '[{"title": "string", "description": "string", "input": { "input": { "<start field>": "<value>" } }}]',
            'Do not wrap in markdown fences or add any explanation.',
          ].join('\n'),
        },
        {
          role: 'user',
          content: [
            `Agent Name: ${params.agentName}`,
            `Goals: ${params.goals}`,
            `\nStart fields:\n${params.fieldList}`,
            `\nExample request body:\n${JSON.stringify(params.executeBodyExample)}`,
            params.curlCommand ? `\nWorkflow cURL:\n${redactCurlKey(params.curlCommand)}` : '',
            params.prdContent ? `\nAgent PRD:\n${params.prdContent.slice(0, 6000)}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
    })) {
      if (chunk.type === 'text' && chunk.content) raw += chunk.content
    }

    const match = /\[[\s\S]*\]/.exec(raw.trim())
    if (!match) return fallback
    const parsed: unknown = JSON.parse(match[0])
    if (!Array.isArray(parsed)) return fallback

    const valid = parsed
      .flatMap((item): LegacyTestCase[] => {
        if (!isRecordLike(item)) return []
        if (typeof item.title !== 'string' || typeof item.description !== 'string') return []
        if (typeof item.input === 'string') {
          return [
            { title: item.title, description: item.description, input: { input: item.input } },
          ]
        }
        if (isRecordLike(item.input)) {
          return [{ title: item.title, description: item.description, input: item.input }]
        }
        return []
      })
      .slice(0, params.maxCases)
    return valid.length >= MIN_LEGACY_CASES ? valid : fallback
  } catch (error) {
    logger.warn('Falling back to default sample test cases', { error: getErrorMessage(error) })
    return fallback
  }
}

function describeInputs(spec: AgentSpec): string {
  const lines = spec.inputs.map((input) => {
    const kind = realValueKind(input, spec)
    const qualifier =
      kind === 'url'
        ? ', link'
        : kind === 'verbatim'
          ? ', text or link'
          : kind === 'identifier'
            ? ', real name or keyword'
            : ''
    const parts = [
      `${input.key} (${input.type}${qualifier}, ${input.required ? 'required' : 'optional'})`,
      input.description ? `: ${input.description}` : '',
      kind ? ' — always null; the user gives a real one' : '',
    ]
    return `- ${parts.join('')}`
  })
  if (spec.class === 'chat' && !spec.inputs.some((input) => input.key === CHAT_MESSAGE_KEY)) {
    lines.unshift(`- ${CHAT_MESSAGE_KEY} (string, required): one user turn`)
  }
  return lines.join('\n')
}

async function askForExamples(spec: AgentSpec, count: number): Promise<unknown> {
  const { config, provider } = getAgentBuilderProvider()
  let raw = ''
  for await (const chunk of provider.chatCompletionStream({
    model: config.model,
    temperature: 0.3,
    maxTokens: 4000,
    messages: [
      {
        role: 'system',
        content: [
          'You are a QA engineer writing test cases for an AI agent from its spec.',
          AGENT_BUILDER_DOMAIN_GUIDANCE,
          `Write ${count} test cases that cover the operations the spec describes: the main path, a narrower request, and one edge case with a valid required input. Do not repeat an existing example.`,
          'Each case has "input", an object keyed only by the listed input keys, and "expectation", one or two sentences a reviewer can check the output against.',
          'Include every required input with a non-empty value. An input marked "always null" is text, a link, or a file the user provides, so set it to null. Never invent a URL or sample text.',
          'Expectations may assert only fields listed in the spec output.',
          spec.class === 'records'
            ? 'Records cases exercise list, search, filter, and sort only. Expectations talk about rows and nextCursor, not create or score. Leave cursor empty.'
            : '',
          'Do not invent exact counts, issue lists, or email or Slack sends unless that output or delivery is actually in the compiled result. Background tests run with the schedule off, so they must not require a send.',
          'Respond ONLY with JSON: {"cases": [{"input": {...}, "expectation": "..."}]}',
        ]
          .filter(Boolean)
          .join('\n'),
      },
      {
        role: 'user',
        content: [
          `Inputs:\n${describeInputs(spec)}`,
          `\nOutput:\n${JSON.stringify(spec.output).slice(0, 2000)}`,
          spec.examples.length > 0
            ? `\nExisting examples:\n${JSON.stringify(spec.examples, null, 2)}`
            : '',
          `\nSpec:\n${renderAgentPrd(spec).slice(0, 6000)}`,
        ]
          .filter(Boolean)
          .join('\n'),
      },
    ],
  })) {
    if (chunk.type === 'text' && chunk.content) raw += chunk.content
  }
  const match = /\{[\s\S]*\}/.exec(raw)
  if (!match) throw new Error('The model returned no JSON')
  return JSON.parse(match[0])
}

/**
 * Keeps only listed input keys and clears text, links, and files the model invented, so the case
 * is saved and the user is asked for the value.
 */
function readExample(spec: AgentSpec, candidate: unknown): AgentSpecExample | null {
  if (!isRecordLike(candidate) || !isRecordLike(candidate.input)) return null
  if (typeof candidate.expectation !== 'string' || !candidate.expectation.trim()) return null
  const allowed = new Set(spec.inputs.map((input) => input.key))
  if (spec.class === 'chat') allowed.add(CHAT_MESSAGE_KEY)
  const input: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(candidate.input)) {
    if (allowed.has(key)) input[key] = value
  }
  for (const field of spec.inputs) {
    const kind = realValueKind(field, spec)
    if (!kind) continue
    if (kind === 'files') {
      if (!(field.key in input)) input[field.key] = null
      continue
    }
    input[field.key] = null
  }
  if (spec.class === 'records' && 'cursor' in input) input.cursor = ''
  const reused = reuseConfirmedSources(spec, input, spec.examples)
  if (missingRequiredExampleInput(spec, reused.input)) return null
  return {
    input: reused.input,
    expectation: candidate.expectation.trim().slice(0, 4000),
    ...(reused.confirmedInputs ? { confirmedInputs: reused.confirmedInputs } : {}),
  }
}

function missingRequiredExampleInput(spec: AgentSpec, input: Record<string, unknown>): boolean {
  if (spec.class === 'chat') {
    const message = toStringOrNull(input[CHAT_MESSAGE_KEY])
    if (!message?.trim()) return true
  }
  for (const field of spec.inputs) {
    if (!field.required || realValueKind(field, spec)) continue
    if (emptyExampleValue(input[field.key])) return true
  }
  return false
}

function emptyExampleValue(value: unknown): boolean {
  if (value === undefined || value === null) return true
  const text = toStringOrNull(value)
  if (text !== null) return text.trim() === ''
  return Array.isArray(value) && value.length === 0
}

/**
 * Asks the model for `count` new examples and returns the spec with every one that still
 * parses appended. A model failure returns the spec unchanged.
 */
export async function withGeneratedExamples(
  spec: AgentSpec,
  count: number
): Promise<{ spec: AgentSpec; added: number }> {
  const room = Math.min(count, MAX_SPEC_EXAMPLES - spec.examples.length)
  if (room <= 0) return { spec, added: 0 }
  let reply: unknown
  try {
    reply = await askForExamples(spec, room)
  } catch (error) {
    logger.warn('Could not generate test examples', { error: getErrorMessage(error) })
    return { spec, added: 0 }
  }
  const cases = isRecordLike(reply) && Array.isArray(reply.cases) ? reply.cases : []
  let next = spec
  let added = 0
  for (const candidate of cases.slice(0, room)) {
    const example = readExample(spec, candidate)
    if (!example) continue
    const parsed = agentSpecSchema.safeParse({ ...next, examples: [...next.examples, example] })
    if (!parsed.success) continue
    next = parsed.data
    added += 1
  }
  return { spec: next, added }
}
