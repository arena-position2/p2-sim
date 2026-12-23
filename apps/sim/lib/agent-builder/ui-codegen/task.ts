import { isHistoryEndpointName } from '@/lib/agent-builder/history'
import type { EndpointDescriptor } from '@/lib/app-builder/curl'

export interface UiTaskInput {
  appPrompt: string
  /** PRD, workflow curl, sample response and test cases, already redacted. */
  prdText: string
  /** Optional change request layered on top of the PRD. */
  instructions?: string
  /** True when the previous build's src/ is restored into the sandbox before the agent runs. */
  hasExistingApp?: boolean
  endpoints: EndpointDescriptor[]
  /** Real `output` values from recorded runs, rendered by `responseExamplesMarkdown`. */
  responseExamples?: string
}

function endpointLines(endpoint: EndpointDescriptor): string[] {
  const fields = endpoint.inputFields.length
    ? endpoint.inputFields.map((field) => `\`${field.key}\` (${field.type})`).join(', ')
    : 'none'
  const lines = [
    `### \`${endpoint.name}\``,
    '',
    `- Call: \`callEndpoint('${endpoint.name}', { ...input })\``,
    `- Input fields: ${fields}`,
    '- Fields you leave out are sent empty (`""`, `[]`, `{}`). Pass every field the action needs, and leave filters empty to mean "no filter".',
  ]
  if (endpoint.inputFields.some((field) => field.key === 'email')) {
    lines.push(
      '- `email` is always the signed-in user: Sim overwrites it on every call. Never render an email input; read it from `getContext()` if you need to display it.'
    )
  }
  if (endpoint.inputFields.some((field) => field.key === 'conversationId')) {
    lines.push(
      '- Always pass `conversationId`: the current conversation id from app state (see "Conversations" below). Never render it as an input.'
    )
  }
  if (endpoint.stream) {
    lines.push(
      '- Streams: `data` arrives when the run finishes and holds the response body shown under "What each call returns". Show a loading state until then.'
    )
  }
  return lines
}

/** Every generated app has a History tab; it reads the agent's History API when one is deployed. */
function historyTabLines(endpoints: EndpointDescriptor[]): string[] {
  const history = endpoints.find((endpoint) => isHistoryEndpointName(endpoint.name))
  const lines = [
    '## Conversations',
    '',
    '- The app holds one current conversation id in React state. Create it when the app loads with `Date.now().toString(36) + Math.random().toString(36).slice(2)` (do not use crypto.randomUUID or localStorage; the app runs in a sandboxed frame).',
    '- A "New conversation" button starts a fresh id. Opening a past conversation from History makes its id the current one, so later runs continue it.',
    '',
    '## History tab (required)',
    '',
    'The app has a top-level "History" tab next to its main view. Its data comes only from the History API, never from app state, so it is still there after a page refresh.',
  ]
  if (history) {
    lines.push(
      `- Load it with \`callEndpoint('${history.name}', { email, limit: 50 })\` (email from \`(await getContext()).email\`) on mount, when the tab opens, on a Refresh button, and after every successful run.`,
      '- Its output lists `items`, newest first, one item per run: `conversation_id`, `workflow`, `action`, `status`, `created_at`, `request`, `response`.',
      "- Group the items by `conversation_id`. Show a compact list of conversations: the first run's action as the title, the latest time, the run count, and a status Badge for the latest run. Mark the current conversation.",
      `- Clicking a conversation loads only its runs with \`callEndpoint('${history.name}', { email, conversationId, limit: 50 })\` and shows them as a compact list (action, workflow, time, status Badge), oldest first.`,
      "- Do NOT dump request or response payloads in either list. Only when the user clicks one run, show that run's request and `response` with FormattedOutput in a Dialog or detail panel.",
      `- Do not call \`${history.name}\` from any other screen, and never ask the user to type an email.`
    )
  } else {
    lines.push(
      '- No History API is deployed. Keep a compact list of individual runs from this session (endpoint, time, status Badge) and show a run’s full `output` with FormattedOutput only when the user clicks that run.'
    )
  }
  return lines
}

/** The TASK.md the agent reads: what to build, which endpoints exist, and the PRD with sample responses. */
export function buildUiTask(input: UiTaskInput): string {
  const sections = ['# Task', '', input.appPrompt.trim()]
  if (input.instructions?.trim()) {
    sections.push(
      '',
      '## Requested changes',
      '',
      input.hasExistingApp
        ? 'src/ already contains the current app. Apply these changes to it and keep everything else as it is.'
        : 'Apply these changes on top of the brief below.',
      '',
      input.instructions.trim()
    )
  }
  sections.push('', '## Endpoints')
  if (input.endpoints.length === 0) {
    sections.push(
      '',
      'This app has no workflow endpoints. Use realistic sample data held in React state.'
    )
  } else {
    sections.push(
      '',
      'Call these only through src/sim.ts. The curl below is reference only: the API key is redacted and',
      'the Sim page adds credentials itself.'
    )
    for (const endpoint of input.endpoints) sections.push('', ...endpointLines(endpoint))
  }
  sections.push('', ...historyTabLines(input.endpoints))
  if (input.responseExamples?.trim()) {
    sections.push(
      '',
      '## What each call returns',
      '',
      'These are real recorded runs. `output` from `callEndpoint` (and `data` from `useEndpoint`) is',
      'exactly the JSON shown, with long arrays cut to two items. Build TypeScript types from these',
      'examples and bind every list, card, stat and message to their fields. When the PRD or Test Cases',
      'below disagree (for example they show `blockOutputs` or an empty `output`), these examples win.',
      '',
      input.responseExamples.trim()
    )
  }
  if (input.prdText.trim()) {
    sections.push('', '## PRD, workflow API and sample response', '', input.prdText.trim())
  }
  return `${sections.join('\n')}\n`
}
