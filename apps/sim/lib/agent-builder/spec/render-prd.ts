import { describeSchedule } from '@/lib/agent-builder/spec/background'
import type { AgentSpec, OutputSchemaNode } from '@/lib/agent-builder/spec/schema'

type SpecOutput = AgentSpec['output']
type SpecInput = AgentSpec['inputs'][number]

const AUTONOMY_LABELS: Record<AgentSpec['guardrails']['autonomy'], string> = {
  suggest: 'Suggest only',
  'act-low-risk': 'Act on low-risk steps, ask before external actions',
  autonomous: 'Fully autonomous',
}

function cell(value: unknown): string {
  const text = value === undefined || value === null || value === '' ? '-' : String(value)
  return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

function exampleCell(value: unknown): string {
  if (value === undefined) return '-'
  return cell(typeof value === 'string' ? value : JSON.stringify(value))
}

function table(headers: string[], rows: string[][]): string[] {
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ]
}

function bullets(items: string[], empty: string): string[] {
  return items.length > 0 ? items.map((item) => `- ${item}`) : [`- ${empty}`]
}

function inputTable(inputs: SpecInput[]): string[] {
  if (inputs.length === 0) return ['No execute inputs.']
  return table(
    ['Field Name', 'Arena Type', 'Kind / Format', 'Required', 'Source', 'Example Value'],
    inputs.map((input) => [
      cell(input.key),
      cell(input.type),
      cell(input.description ?? input.label),
      input.required ? 'Yes' : 'No',
      'Execute input',
      exampleCell(input.example),
    ])
  )
}

function schemaFieldRows(node: OutputSchemaNode, prefix: string): string[][] {
  const required = new Set(node.required ?? [])
  return Object.entries(node.properties ?? {}).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    const row = [
      cell(path),
      cell(child.type === 'array' && child.items ? `${child.items.type}[]` : child.type),
      required.has(key) ? 'Yes' : 'No',
      cell(child.description ?? (child.enum ? `One of: ${child.enum.join(', ')}` : undefined)),
    ]
    const nested =
      child.type === 'object'
        ? schemaFieldRows(child, path)
        : child.type === 'array' && child.items?.type === 'object'
          ? schemaFieldRows(child.items, `${path}[]`)
          : []
    return [row, ...nested]
  })
}

function outputLines(output: SpecOutput): string[] {
  if (output.kind === 'stream') {
    return [
      '- **Output kind:** `text` (streamed chat reply)',
      '- **Workflow terminal:** `Agent` (streams `content`)',
      ...(output.description ? [`- ${output.description}`] : []),
    ]
  }
  if (output.kind === 'text') {
    return [
      '- **Output kind:** `text`',
      '- **Workflow terminal:** `Agent` (`content`)',
      ...(output.description ? [`- ${output.description}`] : []),
    ]
  }
  return [
    '- **Output kind:** `structured`',
    '- **Workflow terminal:** `Response` (Editor JSON body)',
    ...(output.listPath ? [`- **List location:** \`${output.listPath}\``] : []),
    ...(output.lift ? [`- **Row fields under:** \`${output.lift}\` (lift)`] : []),
    '',
    ...table(['Field', 'Type', 'Required', 'Meaning'], schemaFieldRows(output.schema, '')),
  ]
}

function workflowLines(spec: AgentSpec): string[] {
  const stepById = new Map(spec.steps.map((step) => [step.id, step]))
  const workflowById = new Map(spec.workflows.map((workflow) => [workflow.id, workflow]))
  const ordered = [...spec.workflows].sort((a, b) =>
    a.role === b.role ? 0 : a.role === 'main' ? -1 : 1
  )
  return ordered.flatMap((workflow) => {
    const heading =
      workflow.role === 'main'
        ? `**Main workflow: ${workflow.name}**: ${workflow.purpose}`
        : `**Sub-workflow: ${workflow.name}**: ${workflow.purpose}`
    const steps = workflow.stepIds.flatMap((stepId, index) => {
      const step = stepById.get(stepId)
      if (!step) return []
      const tools = step.toolIds.length > 0 ? ` (tools: ${step.toolIds.join(', ')})` : ''
      const calls = step.callsWorkflow
        ? ` (calls sub-workflow ${workflowById.get(step.callsWorkflow)?.name ?? step.callsWorkflow})`
        : ''
      return [`${index + 1}. ${step.purpose}${tools}${calls}`]
    })
    const contract =
      workflow.role === 'sub' && workflow.inputs && workflow.output
        ? [
            '',
            'Inputs:',
            '',
            ...inputTable(workflow.inputs),
            '',
            'Output:',
            '',
            ...outputLines(workflow.output),
          ]
        : []
    return [heading, '', ...steps, ...contract, '']
  })
}

function recordsLines(spec: AgentSpec): string[] {
  if (spec.class !== 'records' || !spec.records) return []
  const { entity, fields, operations, actions, defaultSort, filters } = spec.records
  return [
    '## Record Schema',
    `- **Entity:** ${entity.singular} / ${entity.plural}`,
    `- **Enabled operations:** ${operations.join(', ')}`,
    ...(defaultSort
      ? [`- **Default sort:** \`${defaultSort.field}\` (${defaultSort.direction})`]
      : []),
    ...(filters && filters.length > 0
      ? [`- **Filters:** ${filters.map((f) => `\`${f}\``).join(', ')}`]
      : []),
    '',
    ...table(
      ['Field', 'Label', 'Type', 'Required', 'Editable', 'In List', 'Searchable', 'Options'],
      fields.map((field) => [
        `\`${cell(field.key)}\``,
        cell(field.label),
        cell(field.type),
        field.required ? 'Yes' : 'No',
        field.editable ? 'Yes' : 'No',
        field.showInList ? 'Yes' : 'No',
        field.searchable ? 'Yes' : 'No',
        field.options ? cell(field.options.join(', ')) : '-',
      ])
    ),
    ...(actions.length > 0
      ? [
          '',
          '- **AI Actions:**',
          ...actions.map(
            (action) =>
              `  - **${action.label}** (\`${action.id}\`): ${action.purpose}${
                action.writes.length > 0 ? ` (writes: ${action.writes.join(', ')})` : ''
              }`
          ),
        ]
      : []),
    '',
  ]
}

function stageLines(spec: AgentSpec): string[] {
  if (spec.class !== 'multi-step' || !spec.stages) return []
  return [
    '## Stages',
    ...spec.stages.map(
      (stage, index) => `- **${index + 1}. ${stage.title}** (\`${stage.id}\`): ${stage.purpose}`
    ),
    '',
  ]
}

function backgroundLines(spec: AgentSpec): string[] {
  if (spec.class !== 'background' || !spec.background) return []
  const { schedule, settings, delivery, failureDelivery } = spec.background
  const labelByKey = new Map(spec.inputs.map((input) => [input.key, input.label]))
  return [
    '## Schedule & Settings',
    `- **Runs:** ${describeSchedule(schedule)}`,
    '- **Settings used by every scheduled run:**',
    ...bullets(
      Object.entries(settings).map(
        ([key, value]) => `**${labelByKey.get(key) ?? key}:** ${exampleCell(value)}`
      ),
      'None'
    ).map((line) => `  ${line}`),
    `- **Delivery:** ${
      delivery
        ? `${delivery.channel === 'email' ? 'Email' : 'Slack'} to ${delivery.to}`
        : 'Run history only'
    }`,
    `- **On failure:** ${
      failureDelivery
        ? `${failureDelivery.channel === 'email' ? 'Email' : 'Slack'} to ${failureDelivery.to}`
        : 'Run history only'
    }`,
    '',
  ]
}

/**
 * The human-readable PRD for a spec. Deterministic, so the same spec always renders the same
 * document, and every section the builder reads from a PRD (tool types, Interaction, Result)
 * comes straight from the spec.
 */
export function renderAgentPrd(spec: AgentSpec): string {
  const isChat = spec.class === 'chat'
  const isRecords = spec.class === 'records'
  const isMultiStep = spec.class === 'multi-step'
  const background = spec.class === 'background' ? spec.background : undefined
  const isAsync = spec.class === 'run-once' && spec.ui.run === 'async'
  const agentTypeLabel = isChat
    ? 'Chat (ongoing conversation)'
    : isRecords && spec.records
      ? `Records (CRUD tracker for ${spec.records.entity.plural})`
      : isMultiStep
        ? 'Multi-step (wizard: each stage waits for the user)'
        : background
          ? 'Background (runs on a schedule)'
          : isAsync
            ? 'Run once, in the background (form in, result when the job finishes)'
            : 'Run once (form in, result out)'
  const triggerLine = isChat
    ? '- Trigger: each chat message calls the deployed workflow, which streams the reply.'
    : isRecords
      ? '- Trigger: each CRUD operation and AI action is a deployed workflow called by the UI.'
      : isMultiStep
        ? '- Trigger: the user runs one stage at a time. The next stage does not run until they continue.'
        : background
          ? `- Trigger: a schedule. ${describeSchedule(background.schedule)}. The screen also has **Run now**.`
          : isAsync
            ? '- Trigger: the form queues a run. The screen shows its status and the result when it finishes.'
            : '- Trigger: manual / API execute (Start, deploy, then the UI calls execute).'
  const lines = [
    `# ${spec.name} — Agent PRD`,
    '',
    '## 1. Overview',
    `- **One-line summary:** ${spec.goal}`,
    `- **Agent type:** ${agentTypeLabel}`,
    `- **Measurable goal:** ${spec.successCriteria}`,
    '- **Non-goals (v1):**',
    ...bullets(spec.nonGoals, 'None listed').map((line) => `  ${line}`),
    '',
    '## 2. Users & Use Cases',
    `- **Primary user:** ${spec.primaryUser}`,
    ...spec.examples.map((example, index) => `- **Example ${index + 1}:** ${example.expectation}`),
    '',
    ...recordsLines(spec),
    ...stageLines(spec),
    ...backgroundLines(spec),
    '## 3. Inputs & Outputs',
    '- **Inputs & Input Types**',
    '',
    ...inputTable(spec.inputs),
    '',
    '- **Outputs (execute response for JSON Render)**',
    ...outputLines(spec.output),
    '',
    '## 4. Trigger & Cadence',
    triggerLine,
    '',
    '## 5. Proposed Workflow & Failure Handling',
    ...workflowLines(spec),
    background?.failureDelivery
      ? `- On failure the live run sends ${
          background.failureDelivery.channel === 'email' ? 'an email' : 'a Slack message'
        } to ${background.failureDelivery.to}. Nothing is retried silently.`
      : '- On failure the execute API returns the error and the UI shows it. Nothing is retried silently.',
    '',
    '## 6. Tools to Be Used, Integrations & Knowledge',
    '- **Tools & Integrations Required**',
    '',
    ...(spec.tools.length > 0
      ? table(
          ['Tool / Block Name', 'Arena Tool ID / Type', 'Purpose'],
          spec.tools.map((tool) => [
            cell(tool.blockType),
            `\`${cell(tool.blockType)}\``,
            cell(tool.purpose),
          ])
        )
      : ['No external tools.']),
    '',
    '## 7. Autonomy, Guardrails & Privacy',
    `- **Autonomy:** ${AUTONOMY_LABELS[spec.guardrails.autonomy]}`,
    '- **Must always:**',
    ...bullets(spec.guardrails.mustAlways, 'None listed').map((line) => `  ${line}`),
    '- **Must never:**',
    ...bullets(spec.guardrails.mustNever, 'None listed').map((line) => `  ${line}`),
    '',
    '## 8. Interface & Experience',
    '- Interface type: interactive JSON Render UI that calls the execute API.',
    `- Interaction: ${spec.ui.interaction}`,
    `- Result: ${spec.ui.result}`,
    ...(spec.ui.features
      ? [
          `- Features: ${Object.entries(spec.ui.features)
            .filter(([, value]) => value !== undefined && value !== false)
            .map(([key, value]) => (value === true ? key : `${key}=${JSON.stringify(value)}`))
            .join(', ')}`,
        ]
      : []),
    '',
  ]
  return lines.join('\n')
}
