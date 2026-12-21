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
  if (endpoint.stream) {
    lines.push(
      '- Streams: `data` arrives when the run finishes and holds the response body shown under "What each call returns". Show a loading state until then.'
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
