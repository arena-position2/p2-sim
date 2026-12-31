'use client'

import {
  ChipModal,
  ChipModalBody,
  ChipModalField,
  ChipModalFooter,
  ChipModalHeader,
} from '@sim/emcn'
import type { AgentSpec, AgentUiFeatures, OutputSchemaNode } from '@/lib/agent-builder/spec'
import { describeDelivery, describeSchedule } from '@/lib/agent-builder/spec/background'
import type {
  AgentBuilderLaterStage,
  AgentBuilderTestCase,
  AgentBuilderTestCasesResult,
} from '@/lib/api/contracts/agent-builder'
import {
  editableInputs,
  exampleInputSummary,
} from '@/app/workspace/[workspaceId]/agent-builder/example-fields'

interface AgentHighlightsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  spec: AgentSpec
  testCasesResult: AgentBuilderTestCasesResult
}

const RESULT_LABEL: Record<AgentSpec['ui']['result'], string> = {
  prose: 'text',
  summary: 'a summary',
  table: 'a table',
  cards: 'cards',
  metrics: 'metrics',
}

const OPERATION_LABEL: Record<string, string> = {
  list: 'List',
  create: 'Create',
  read: 'Open',
  update: 'Update',
  delete: 'Delete',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function innerInput(payload: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(payload)
    if (!isRecord(parsed) || !isRecord(parsed.input)) return {}
    return parsed.input
  } catch {
    return {}
  }
}

function caseStatus(tc: AgentBuilderTestCase): string {
  if (tc.status === 'needs-input') return 'Needs your input'
  if (tc.verdict === 'pass') return 'Pass'
  if (tc.verdict === 'fail') return 'Fail'
  if (tc.verdict === 'not-judged') return 'Grading unfinished'
  return `HTTP ${tc.statusCode}`
}

function stageStatus(stage: AgentBuilderLaterStage): string {
  if (stage.status === 'needs-input') return 'Needs your input'
  if (stage.status === 'needs-confirm') return 'Needs confirmation'
  if (stage.verdict === 'pass') return 'Pass'
  if (stage.verdict === 'fail') return 'Fail'
  if (stage.verdict === 'not-judged') return 'Grading unfinished'
  return `HTTP ${stage.statusCode}`
}

function featureLabels(features: AgentUiFeatures | undefined): string[] {
  if (!features) return []
  const labels: string[] = []
  if (features.copy) labels.push('Copy')
  if (features.export === 'csv') labels.push('Export CSV')
  if (features.export === 'markdown') labels.push('Export Markdown')
  if (features.feedback === 'thumbs') labels.push('Thumbs feedback')
  if (features.feedback === 'stars') labels.push('Star feedback')
  if (features.citations) labels.push('Citations')
  if (features.attach) labels.push('Attach files')
  if (features.suggestedPrompts && features.suggestedPrompts.length > 0) {
    labels.push('Suggested prompts')
  }
  if (features.welcome) labels.push('Welcome message')
  if (features.regenerate) labels.push('Regenerate')
  if (features.editLast) labels.push('Edit last message')
  if (features.toolTrace) labels.push('Tool trace')
  if (features.draft) labels.push('Draft')
  if (features.review) labels.push('Review')
  if (features.scheduleToggle) labels.push('Schedule toggle')
  if (features.editSettings) labels.push('Edit settings')
  return labels
}

function outputSummary(spec: AgentSpec): string {
  if (spec.output.kind === 'text' || spec.output.kind === 'stream') {
    return (
      spec.output.description?.trim() ||
      (spec.output.kind === 'stream' ? 'A streamed reply' : 'Text')
    )
  }
  const names = schemaFieldNames(spec.output.schema)
  if (spec.output.schema.description?.trim()) return spec.output.schema.description.trim()
  return names.length > 0 ? names.join(', ') : 'Structured result'
}

function schemaFieldNames(schema: OutputSchemaNode): string[] {
  if (schema.properties) return Object.keys(schema.properties)
  if (schema.items?.properties) return Object.keys(schema.items.properties)
  return []
}

function uiFlowLines(spec: AgentSpec): string[] {
  const result = RESULT_LABEL[spec.ui.result]
  const output = outputSummary(spec)
  if (spec.class === 'chat') {
    const attach = spec.ui.features?.attach ? ', optionally attach a file,' : ''
    return [`Send a message${attach} then read the reply.`, `The reply comes back as ${output}.`]
  }
  if (spec.class === 'records' && spec.records) {
    const operations = spec.records.operations.map((op) => OPERATION_LABEL[op] ?? op).join(', ')
    const actions = spec.records.actions.map((action) => action.label)
    return [
      `Open the ${spec.records.entity.plural} list.`,
      `Allowed operations: ${operations}.`,
      ...(actions.length > 0 ? [`Actions: ${actions.join(', ')}.`] : []),
      `Each record comes back as ${output}.`,
    ]
  }
  if (spec.class === 'multi-step' && spec.stages) {
    return [
      ...spec.stages.map((stage, index) => {
        const optional = stage.optional ? ' (optional)' : ''
        return `${index + 1}. ${stage.title}${optional}: ${stage.purpose}`
      }),
      `The finished run comes back as ${output}.`,
    ]
  }
  if (spec.class === 'background' && spec.background) {
    const delivery = describeDelivery(spec.background.delivery)
    return [
      describeSchedule(spec.background.schedule),
      ...(delivery ? [delivery] : []),
      `Each run returns ${output}.`,
    ]
  }
  const inputs = spec.inputs.map((input) => input.label).join(', ')
  return [
    inputs ? `Fill ${inputs}, then run.` : 'Run the agent.',
    `See the result as ${result}: ${output}.`,
  ]
}

function HighlightList({ items }: { items: string[] }) {
  return (
    <ul className='flex flex-col gap-1'>
      {items.map((item, index) => (
        <li key={`${index}:${item}`} className='text-[var(--text-body)] text-sm'>
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Read-only recap of the agent goal, work, screen flow, and covered test cases. */
export function AgentHighlightsModal({
  open,
  onOpenChange,
  spec,
  testCasesResult,
}: AgentHighlightsModalProps) {
  const features = featureLabels(spec.ui.features)
  const tools = spec.tools.map((tool) => tool.purpose)
  const inputs = editableInputs(spec).map((input) => input.label)
  const hasFeatures = inputs.length > 0 || tools.length > 0 || features.length > 0
  const limits = [
    ...spec.guardrails.mustAlways.map((item) => `Always: ${item}`),
    ...spec.guardrails.mustNever.map((item) => `Never: ${item}`),
  ]
  const flow = uiFlowLines(spec)

  return (
    <ChipModal open={open} onOpenChange={onOpenChange} srTitle='Review agent' size='lg'>
      <ChipModalHeader onClose={() => onOpenChange(false)}>Review agent</ChipModalHeader>
      <ChipModalBody>
        <ChipModalField type='custom' title='Goal'>
          <div className='flex flex-col gap-1'>
            <p className='text-[var(--text-body)] text-sm'>{spec.goal}</p>
            <p className='text-[var(--text-body)] text-sm'>{spec.successCriteria}</p>
            <p className='text-[var(--text-body)] text-sm'>{spec.primaryUser}</p>
            {spec.nonGoals.length > 0 ? (
              <HighlightList items={spec.nonGoals.map((item) => `Will not: ${item}`)} />
            ) : null}
          </div>
        </ChipModalField>
        {spec.steps.length > 0 ? (
          <ChipModalField type='custom' title='What it does'>
            <HighlightList items={spec.steps.map((step) => step.purpose)} />
          </ChipModalField>
        ) : null}
        {hasFeatures ? (
          <ChipModalField type='custom' title='Features'>
            <div className='flex flex-col gap-1'>
              {inputs.length > 0 ? <HighlightList items={inputs} /> : null}
              {tools.length > 0 ? <HighlightList items={tools} /> : null}
              {features.length > 0 ? <HighlightList items={features} /> : null}
            </div>
          </ChipModalField>
        ) : null}
        {limits.length > 0 ? (
          <ChipModalField type='custom' title='Limits'>
            <HighlightList items={limits} />
          </ChipModalField>
        ) : null}
        <ChipModalField type='custom' title='UI flow'>
          <HighlightList items={flow} />
        </ChipModalField>
        <ChipModalField type='custom' title='Test cases covered'>
          <div className='flex flex-col gap-3'>
            {testCasesResult.testCases.map((tc) => {
              const specInput =
                tc.exampleIndex !== undefined ? spec.examples[tc.exampleIndex]?.input : undefined
              const summary = exampleInputSummary(spec, {
                ...(specInput ?? {}),
                ...innerInput(tc.inputPayload),
              })
              return (
                <div key={tc.index} className='flex flex-col gap-0.5'>
                  <p className='text-[var(--text-body)] text-sm'>
                    Example {tc.index}: {caseStatus(tc)}
                  </p>
                  <p className='text-[var(--text-muted)] text-caption'>{tc.description}</p>
                  {summary ? (
                    <p className='text-[var(--text-muted)] text-caption'>{summary}</p>
                  ) : null}
                  {tc.source === 'generated' ? (
                    <p className='text-[var(--text-muted)] text-caption'>
                      Additional generated check. This case still has to pass.
                    </p>
                  ) : null}
                </div>
              )
            })}
            {(testCasesResult.laterStages ?? []).map((stage) => (
              <div key={stage.stageId} className='flex flex-col gap-0.5'>
                <p className='text-[var(--text-body)] text-sm'>
                  {stage.title}: {stageStatus(stage)}
                </p>
              </div>
            ))}
          </div>
        </ChipModalField>
      </ChipModalBody>
      <ChipModalFooter
        onCancel={() => onOpenChange(false)}
        cancelLabel='Close'
        defaultAction='dismiss'
      />
    </ChipModal>
  )
}
