/**
 * Named deck templates (e.g. Position2) only route to a template workflow when this
 * workspace has the matching skill and the workflow it names. Otherwise the turn
 * stops and asks before building a standard deck — it never runs an unrelated workflow.
 */

import { getMessageContentText } from '@/local-copilot/lib/providers/message-content'
import type { ChatMessageContentPart } from '@/local-copilot/lib/providers/types'
import { isCredentialSetupContinuationMessage } from '@/local-copilot/lib/writes/credential-continuation'
import { userAskedForDeckTemplate } from '@/local-copilot/lib/writes/large-source-job'

export interface DeckTemplateDefinition {
  label: string
  /** Names this template in the user's message. */
  token: RegExp
  /** Workspace skill that points at the template generator workflow. */
  skillName: string
}

export const DECK_TEMPLATES: readonly DeckTemplateDefinition[] = [
  {
    label: 'Position2',
    token: /\b(position\s*2|position2|p2)\b/i,
    skillName: 'position2-deck-default-generator',
  },
]

export type DeckTemplateUnavailableReason = 'skill_missing' | 'workflow_missing'

export type DeckTemplateRoute =
  | { kind: 'none' }
  | {
      kind: 'template'
      label: string
      skillName: string
      skillContent: string
      /** Workflow the skill names; null when the skill does not name one. */
      workflowId: string | null
      workflowName: string | null
    }
  | { kind: 'unavailable'; label: string; reason: DeckTemplateUnavailableReason }

interface HistoryMessage {
  role: string
  content: string | ChatMessageContentPart[]
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
const WORKFLOW_LINE = /^[\s>*-]*\**workflow(?:[\s_-]*(?:id|name))?\**\s*[:=]\s*(.+?)\s*$/im

/**
 * The template the user asked for, when it is a template we know how to route.
 * Generic phrases ("branded deck") with no known template stay on the standard path.
 */
export function matchNamedDeckTemplate(message: string): DeckTemplateDefinition | null {
  if (!userAskedForDeckTemplate(message)) return null
  return DECK_TEMPLATES.find((template) => template.token.test(message)) ?? null
}

/**
 * Workflow reference from the skill: a `workflow:` line (id or name), else the first UUID.
 */
export function parseDeckTemplateWorkflowRef(skillContent: string): string | null {
  const line = skillContent.match(WORKFLOW_LINE)?.[1]
  if (line) {
    const cleaned = line.replace(/[`'"*]/g, '').trim()
    return cleaned.match(UUID)?.[0] ?? (cleaned || null)
  }
  return skillContent.match(UUID)?.[0] ?? null
}

function normalizeWorkflowName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function resolveDeckTemplateRoute(input: {
  template: DeckTemplateDefinition | null
  skillContent: string | null
  workflows: ReadonlyArray<{ id: string; name: string }>
}): DeckTemplateRoute {
  const { template, skillContent, workflows } = input
  if (!template) return { kind: 'none' }
  if (!skillContent?.trim()) {
    return { kind: 'unavailable', label: template.label, reason: 'skill_missing' }
  }

  const ref = parseDeckTemplateWorkflowRef(skillContent)
  if (!ref) {
    return {
      kind: 'template',
      label: template.label,
      skillName: template.skillName,
      skillContent,
      workflowId: null,
      workflowName: null,
    }
  }

  const wanted = ref.toLowerCase()
  const match = workflows.find(
    (workflow) =>
      workflow.id.toLowerCase() === wanted ||
      normalizeWorkflowName(workflow.name) === normalizeWorkflowName(ref)
  )
  if (!match) return { kind: 'unavailable', label: template.label, reason: 'workflow_missing' }

  return {
    kind: 'template',
    label: template.label,
    skillName: template.skillName,
    skillContent,
    workflowId: match.id,
    workflowName: match.name,
  }
}

const UNAVAILABLE_NOTICE = /template (?:is not|isn['’]t) set up in this workspace/i

export function isDeckTemplateUnavailableNotice(text: string): boolean {
  return UNAVAILABLE_NOTICE.test(text)
}

/** Clickable replies under the unavailable notice; the first one is read as acceptance. */
export const STANDARD_DECK_OFFER_TITLE = 'Yes, create a standard Google Slides deck'
export const DECLINE_STANDARD_DECK_TITLE = 'No, skip the deck'
export const DECK_TEMPLATE_UNAVAILABLE_FOLLOW_UPS: readonly string[] = [
  STANDARD_DECK_OFFER_TITLE,
  DECLINE_STANDARD_DECK_TITLE,
]

export function buildDeckTemplateUnavailableSystemMessage(label: string): string {
  return (
    `[System] The user asked for a ${label}-format deck, but the ${label} template generator is ` +
    'not set up in this workspace. Do NOT call any tools and do NOT build a deck. Reply in two ' +
    'short parts and nothing else:\n' +
    `1) Exactly: "The ${label} template isn't set up in this workspace, so I can't build this ` +
    `deck in ${label} format."\n` +
    '2) Offer the alternative: "I can create a standard Google Slides deck from the same ' +
    'content instead — choose an option below." Do not mention skills, workflows, or ids, and do ' +
    'not write the options yourself; they are attached automatically.'
  )
}

export function buildStandardDeckFallbackSystemMessage(label: string): string {
  return (
    `[System] The user accepted a standard deck instead of ${label} format. Build the plain ` +
    `Google Slides deck, and in the final reply say it is not in ${label} format.`
  )
}

export function buildDeckTemplateRouteSystemMessage(
  route: Extract<DeckTemplateRoute, { kind: 'template' }>
): string {
  const target = route.workflowId
    ? `Run ONLY workflow ${route.workflowName ?? ''} (${route.workflowId}) — any other workflow is rejected.`
    : 'Run the workflow the skill below names.'
  return (
    `[System] ${route.label} template skill "${route.skillName}" is installed. ${target}\n` +
    `Skill instructions:\n${route.skillContent.slice(0, 6000)}`
  )
}

const AFFIRMATIVE =
  /^\s*(yes|yep|yeah|yup|sure|ok(?:ay)?|go ahead|proceed|do it|please do|please proceed|sounds good|that works|continue|standard|normal|plain|generic)\b/i

/**
 * When the user accepts the standard-deck offer, the original ask to build it from;
 * null for any other message.
 */
export function resolveTemplateFallbackAcceptance(
  currentText: string,
  history: ReadonlyArray<HistoryMessage>
): string | null {
  const reply = currentText.trim()
  if (!reply || reply.length > 80 || !AFFIRMATIVE.test(reply)) return null

  let noticeIndex = -1
  for (let index = history.length - 1; index >= 0; index -= 1) {
    if (history[index].role !== 'assistant') continue
    if (isDeckTemplateUnavailableNotice(getMessageContentText(history[index].content))) {
      noticeIndex = index
    }
    break
  }
  if (noticeIndex < 0) return null

  for (let index = noticeIndex - 1; index >= 0; index -= 1) {
    if (history[index].role !== 'user') continue
    const text = getMessageContentText(history[index].content).trim()
    if (!text || isCredentialSetupContinuationMessage(text)) continue
    return text
  }
  return null
}
