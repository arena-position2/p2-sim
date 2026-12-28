'use client'

import { useState } from 'react'
import {
  Button,
  Checkbox,
  ChipInput,
  ChipSelect,
  type ChipSelectOption,
  ChipTextarea,
  Loader,
} from '@sim/emcn'
import { Check, Plus, Trash, X } from '@sim/emcn/icons'
import { omit } from '@sim/utils/object'
import {
  type AgentSpec,
  type AgentUiFeatures,
  agentSpecSchema,
  DELIVERY_BLOCK_TYPES,
  deriveMultiStepWorkflows,
  deriveRecordsWorkflows,
  MIN_SCHEDULE_INTERVAL_MINUTES,
  type OutputSchemaNode,
  RECORD_FIELD_TYPES,
  RECORD_OPERATIONS,
  type RecordField,
  type RecordOperation,
  type RecordsConfig,
  recordListInputs,
  recordListOutput,
  SCHEDULE_DAYS,
  type ScheduleConfig,
  type StageConfig,
} from '@/lib/agent-builder/spec'
import { describeSchedule } from '@/lib/agent-builder/spec/background'

type SpecInput = AgentSpec['inputs'][number]
type FieldNodeType = OutputSchemaNode['type']

/** `link` is `format: 'url'`. `source` is `format: 'verbatim'`: pasted text or a link. `identifier` is a real name or keyword. */
const LINK_INPUT_TYPE = 'link'
const SOURCE_INPUT_TYPE = 'source'
const IDENTIFIER_INPUT_TYPE = 'identifier'

const INPUT_TYPE_OPTIONS: ChipSelectOption[] = [
  'string',
  LINK_INPUT_TYPE,
  SOURCE_INPUT_TYPE,
  IDENTIFIER_INPUT_TYPE,
  'number',
  'boolean',
  'object',
  'array',
  'files',
  'date',
  'select',
  'email',
  'url',
].map((type) => ({ label: type, value: type }))

const FIELD_TYPE_OPTIONS: ChipSelectOption[] = [
  'string',
  'number',
  'integer',
  'boolean',
  'object',
  'array',
].map((type) => ({ label: type, value: type }))

const RESULT_LABELS: Record<AgentSpec['ui']['result'], string> = {
  prose: 'Prose',
  summary: 'Summary',
  table: 'Table',
  cards: 'Cards',
  metrics: 'Metrics',
}

const RECORD_FIELD_TYPE_OPTIONS: ChipSelectOption[] = RECORD_FIELD_TYPES.map((type) => ({
  label: type,
  value: type,
}))

function updateRecords(spec: AgentSpec, nextRecords: RecordsConfig): AgentSpec {
  return {
    ...spec,
    records: nextRecords,
    inputs: recordListInputs(nextRecords),
    output: recordListOutput(nextRecords),
    workflows: deriveRecordsWorkflows(nextRecords),
  }
}

function resultOptions(spec: AgentSpec): ChipSelectOption[] {
  const allowed: AgentSpec['ui']['result'][] =
    spec.class === 'chat'
      ? ['prose']
      : spec.class === 'records'
        ? ['table', 'cards']
        : spec.class === 'multi-step'
          ? ['summary']
          : spec.output.kind === 'text'
            ? ['prose', 'summary']
            : ['summary', 'table', 'cards', 'metrics']
  return allowed.map((value) => ({ label: RESULT_LABELS[value], value }))
}

function renameKey<T>(record: Record<string, T>, from: string, to: string): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key === from ? to : key, value])
  )
}

/** Renames an input and the matching key in every example, so the examples stay valid. */
function renameInput(spec: AgentSpec, index: number, nextKey: string): AgentSpec {
  const previousKey = spec.inputs[index]?.key
  if (!previousKey) return spec
  return {
    ...spec,
    inputs: spec.inputs.map((input, i) => (i === index ? { ...input, key: nextKey } : input)),
    examples: spec.examples.map((example) => ({
      ...example,
      input: renameKey(example.input, previousKey, nextKey),
    })),
  }
}

function removeInput(spec: AgentSpec, index: number): AgentSpec {
  const key = spec.inputs[index]?.key
  return {
    ...spec,
    inputs: spec.inputs.filter((_, i) => i !== index),
    examples: key
      ? spec.examples.map((example) => ({ ...example, input: omit(example.input, [key]) }))
      : spec.examples,
  }
}

function updateInput(spec: AgentSpec, index: number, patch: Partial<SpecInput>): AgentSpec {
  return {
    ...spec,
    inputs: spec.inputs.map((input, i) => (i === index ? { ...input, ...patch } : input)),
  }
}

/** Removes a tool and every step's reference to it. */
function removeTool(spec: AgentSpec, blockType: string): AgentSpec {
  return {
    ...spec,
    tools: spec.tools.filter((tool) => tool.blockType !== blockType),
    steps: spec.steps.map((step) => ({
      ...step,
      toolIds: step.toolIds.filter((toolId) => toolId !== blockType),
    })),
  }
}

type StructuredOutput = Extract<AgentSpec['output'], { kind: 'structured' }>

/** Which object's fields an edit targets: the response itself, or each item of its list. */
type FieldScope = 'response' | 'item'

function scopeNode(output: StructuredOutput, scope: FieldScope): OutputSchemaNode | undefined {
  if (scope === 'response') return output.schema
  return output.listPath ? output.schema.properties?.[output.listPath]?.items : undefined
}

function withScopeNode(
  output: StructuredOutput,
  scope: FieldScope,
  node: OutputSchemaNode
): StructuredOutput {
  if (scope === 'response') return { ...output, schema: node }
  const listPath = output.listPath
  const list = listPath ? output.schema.properties?.[listPath] : undefined
  if (!listPath || !list) return output
  return {
    ...output,
    schema: {
      ...output.schema,
      properties: { ...output.schema.properties, [listPath]: { ...list, items: node } },
    },
  }
}

/**
 * Renames a field and every reference to it: `required`, and `listPath` or `lift` when the
 * field is the list or the lifted object.
 */
function renameField(
  output: StructuredOutput,
  scope: FieldScope,
  from: string,
  to: string
): StructuredOutput {
  const node = scopeNode(output, scope)
  if (!node?.properties) return output
  const next = withScopeNode(output, scope, {
    ...node,
    properties: renameKey(node.properties, from, to),
    ...(node.required ? { required: node.required.map((key) => (key === from ? to : key)) } : {}),
  })
  if (scope === 'response' && next.listPath === from) return { ...next, listPath: to }
  if (scope === 'item' && next.lift === from) return { ...next, lift: to }
  return next
}

function removeField(output: StructuredOutput, scope: FieldScope, key: string): StructuredOutput {
  const node = scopeNode(output, scope)
  if (!node?.properties) return output
  const next = withScopeNode(output, scope, {
    ...node,
    properties: omit(node.properties, [key]),
    ...(node.required ? { required: node.required.filter((entry) => entry !== key) } : {}),
  })
  if (scope === 'response' && next.listPath === key) {
    const { listPath: _listPath, lift: _lift, ...rest } = next
    return rest
  }
  if (scope === 'item' && next.lift === key) {
    const { lift: _lift, ...rest } = next
    return rest
  }
  return next
}

function updateField(
  output: StructuredOutput,
  scope: FieldScope,
  key: string,
  patch: Partial<OutputSchemaNode>
): StructuredOutput {
  const node = scopeNode(output, scope)
  const field = node?.properties?.[key]
  if (!node?.properties || !field) return output
  return withScopeNode(output, scope, {
    ...node,
    properties: { ...node.properties, [key]: { ...field, ...patch } },
  })
}

function addField(output: StructuredOutput, scope: FieldScope): StructuredOutput {
  const node = scopeNode(output, scope)
  if (!node) return output
  const properties = node.properties ?? {}
  let index = Object.keys(properties).length + 1
  while (properties[`field_${index}`]) index++
  return withScopeNode(output, scope, {
    ...node,
    properties: { ...properties, [`field_${index}`]: { type: 'string' } },
  })
}

function exampleText(value: unknown): string {
  if (value === undefined) return ''
  return typeof value === 'string' ? value : JSON.stringify(value)
}

/** Reads an example value as its input's type; text that does not parse stays text. */
function parseExampleValue(type: SpecInput['type'], text: string): unknown {
  if (
    type === 'string' ||
    type === 'files' ||
    type === 'date' ||
    type === 'select' ||
    type === 'email' ||
    type === 'url'
  ) {
    return text
  }
  if (type === 'number') {
    const parsed = Number(text)
    return Number.isFinite(parsed) ? parsed : text
  }
  if (type === 'boolean') return text === 'true' ? true : text === 'false' ? false : text
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex flex-col'>
      <span className='text-[var(--text-muted)] text-small'>{children}</span>
      <div className='mt-[9px] mb-3 h-px bg-[var(--border)]' />
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className='flex flex-col gap-[9px]'>
      <span className='text-[var(--text-muted)] text-small'>{label}</span>
      {children}
    </div>
  )
}

interface FieldListProps {
  title: string
  output: StructuredOutput
  scope: FieldScope
  onChange: (next: StructuredOutput) => void
}

function FieldList({ title, output, scope, onChange }: FieldListProps) {
  const node = scopeNode(output, scope)
  if (!node) return null
  const required = new Set(node.required ?? [])
  return (
    <Field label={title}>
      <div className='flex flex-col gap-2'>
        {Object.entries(node.properties ?? {}).map(([key, field], index) => (
          <div key={index} className='flex items-center gap-2'>
            <ChipInput
              aria-label='Field name'
              value={key}
              onChange={(event) => onChange(renameField(output, scope, key, event.target.value))}
              className='w-[160px]'
              inputClassName='font-mono'
            />
            <ChipSelect
              options={FIELD_TYPE_OPTIONS}
              value={field.type}
              onChange={(value) =>
                onChange(updateField(output, scope, key, { type: value as FieldNodeType }))
              }
              className='w-[110px]'
            />
            <ChipInput
              aria-label='Field description'
              placeholder='What it holds'
              value={field.description ?? ''}
              onChange={(event) =>
                onChange(
                  updateField(output, scope, key, {
                    description: event.target.value || undefined,
                  })
                )
              }
              className='min-w-0 flex-1'
            />
            <Checkbox
              aria-label='Required'
              checked={required.has(key)}
              onCheckedChange={(checked) => {
                const nextRequired = checked
                  ? [...required, key]
                  : [...required].filter((entry) => entry !== key)
                const target = scopeNode(output, scope)
                if (!target) return
                onChange(withScopeNode(output, scope, { ...target, required: nextRequired }))
              }}
            />
            <Button
              variant='ghost'
              size='icon'
              aria-label={`Remove ${key}`}
              onClick={() => onChange(removeField(output, scope, key))}
            >
              <Trash className='size-[14px]' />
            </Button>
          </div>
        ))}
        <Button
          variant='outline'
          size='sm'
          className='gap-1.5 self-start'
          onClick={() => onChange(addField(output, scope))}
        >
          <Plus className='size-[14px]' />
          Add field
        </Button>
      </div>
    </Field>
  )
}

type ScheduleKind = ScheduleConfig['kind']

const SCHEDULE_KIND_OPTIONS: ChipSelectOption[] = [
  { label: 'Every N minutes', value: 'minutes' },
  { label: 'Hourly', value: 'hourly' },
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Cron', value: 'custom' },
]

const DAY_OPTIONS: ChipSelectOption[] = SCHEDULE_DAYS.map((day) => ({ label: day, value: day }))

const DELIVERY_OPTIONS: ChipSelectOption[] = [
  { label: 'Run history only', value: '' },
  { label: 'Email', value: 'email' },
  { label: 'Slack', value: 'slack' },
]

/** Switches the schedule kind, keeping the time and timezone the previous kind had. */
function scheduleForKind(kind: ScheduleKind, previous: ScheduleConfig): ScheduleConfig {
  const timezone = 'timezone' in previous ? previous.timezone : 'UTC'
  const time = 'time' in previous ? previous.time : '09:00'
  switch (kind) {
    case 'minutes':
      return { kind, every: MIN_SCHEDULE_INTERVAL_MINUTES }
    case 'hourly':
      return { kind, minute: 0 }
    case 'daily':
      return { kind, time, timezone }
    case 'weekly':
      return { kind, day: 'MON', time, timezone }
    case 'monthly':
      return { kind, day: 1, time, timezone }
    case 'custom':
      return { kind, cron: '0 9 * * *', timezone }
  }
}

function toInteger(text: string): number {
  const value = Number.parseInt(text, 10)
  return Number.isFinite(value) ? value : 0
}

interface BackgroundSectionProps {
  draft: AgentSpec
  background: NonNullable<AgentSpec['background']>
  onChange: (next: AgentSpec) => void
}

/** Schedule, fixed settings, and delivery; a delivery channel also adds the tool it sends with. */
function BackgroundSection({ draft, background, onChange }: BackgroundSectionProps) {
  const { schedule, settings, delivery, failureDelivery } = background
  const setBackground = (patch: Partial<typeof background>) =>
    onChange({ ...draft, background: { ...background, ...patch } })
  const setSchedule = (next: ScheduleConfig) => setBackground({ schedule: next })
  const setDeliveryChannel = (
    field: 'delivery' | 'failureDelivery',
    channel: string,
    current: typeof delivery
  ) => {
    if (channel !== 'email' && channel !== 'slack') {
      onChange({ ...draft, background: omit(background, [field]) })
      return
    }
    const blockType = DELIVERY_BLOCK_TYPES[channel]
    onChange({
      ...draft,
      tools: draft.tools.some((tool) => tool.blockType === blockType)
        ? draft.tools
        : [
            ...draft.tools,
            {
              blockType,
              purpose:
                field === 'delivery'
                  ? `Sends each result by ${channel}`
                  : `Reports a failed run by ${channel}`,
            },
          ],
      background: { ...background, [field]: { channel, to: current?.to ?? '' } },
    })
  }

  return (
    <section className='flex flex-col'>
      <SectionTitle>Schedule and delivery</SectionTitle>
      <div className='flex flex-col gap-4'>
        <p className='text-[var(--text-body)] text-small'>{describeSchedule(schedule)}</p>
        <div className='flex flex-wrap items-end gap-3'>
          <Field label='Runs'>
            <ChipSelect
              options={SCHEDULE_KIND_OPTIONS}
              value={schedule.kind}
              onChange={(value) => setSchedule(scheduleForKind(value as ScheduleKind, schedule))}
              className='w-[170px]'
            />
          </Field>
          {schedule.kind === 'minutes' && (
            <Field label='Every (minutes)'>
              <ChipInput
                value={String(schedule.every)}
                onChange={(event) =>
                  setSchedule({ ...schedule, every: toInteger(event.target.value) })
                }
                className='w-[110px]'
              />
            </Field>
          )}
          {schedule.kind === 'hourly' && (
            <Field label='At minute'>
              <ChipInput
                value={String(schedule.minute)}
                onChange={(event) =>
                  setSchedule({ ...schedule, minute: toInteger(event.target.value) })
                }
                className='w-[110px]'
              />
            </Field>
          )}
          {schedule.kind === 'weekly' && (
            <Field label='Day'>
              <ChipSelect
                options={DAY_OPTIONS}
                value={schedule.day}
                onChange={(value) =>
                  setSchedule({ ...schedule, day: value as (typeof SCHEDULE_DAYS)[number] })
                }
                className='w-[110px]'
              />
            </Field>
          )}
          {schedule.kind === 'monthly' && (
            <Field label='Day of month'>
              <ChipInput
                value={String(schedule.day)}
                onChange={(event) =>
                  setSchedule({ ...schedule, day: toInteger(event.target.value) })
                }
                className='w-[110px]'
              />
            </Field>
          )}
          {schedule.kind === 'custom' && (
            <Field label='Cron'>
              <ChipInput
                value={schedule.cron}
                onChange={(event) => setSchedule({ ...schedule, cron: event.target.value })}
                className='w-[160px]'
                inputClassName='font-mono'
              />
            </Field>
          )}
          {'time' in schedule && (
            <Field label='Time (24h)'>
              <ChipInput
                value={schedule.time}
                placeholder='09:00'
                onChange={(event) => setSchedule({ ...schedule, time: event.target.value })}
                className='w-[110px]'
              />
            </Field>
          )}
          {'timezone' in schedule && (
            <Field label='Timezone'>
              <ChipInput
                value={schedule.timezone}
                placeholder='Asia/Kolkata'
                onChange={(event) => setSchedule({ ...schedule, timezone: event.target.value })}
                className='w-[200px]'
              />
            </Field>
          )}
        </div>
        {draft.inputs.length > 0 && (
          <Field label='Settings every run uses'>
            <div className='flex flex-col gap-2'>
              {draft.inputs.map((input) => (
                <div key={input.key} className='flex items-center gap-2'>
                  <span className='w-[160px] truncate font-mono text-[var(--text-body)] text-small'>
                    {input.key}
                  </span>
                  <ChipInput
                    aria-label={`${input.label} setting`}
                    value={exampleText(settings[input.key])}
                    onChange={(event) =>
                      setBackground({
                        settings: {
                          ...settings,
                          [input.key]: parseExampleValue(input.type, event.target.value),
                        },
                      })
                    }
                    className='min-w-0 flex-1'
                  />
                </div>
              ))}
            </div>
          </Field>
        )}
        <div className='flex flex-wrap items-end gap-3'>
          <Field label='Send each result by'>
            <ChipSelect
              options={DELIVERY_OPTIONS}
              value={delivery?.channel ?? ''}
              onChange={(channel) => setDeliveryChannel('delivery', channel, delivery)}
              className='w-[170px]'
            />
          </Field>
          {delivery && (
            <Field label={delivery.channel === 'email' ? 'Email address' : 'Slack channel ID'}>
              <ChipInput
                value={delivery.to}
                placeholder={delivery.channel === 'email' ? 'lead@example.com' : 'C0123456789'}
                onChange={(event) =>
                  setBackground({ delivery: { ...delivery, to: event.target.value } })
                }
                className='w-[260px]'
              />
            </Field>
          )}
        </div>
        <div className='flex flex-wrap items-end gap-3'>
          <Field label='Report a failed run by'>
            <ChipSelect
              options={DELIVERY_OPTIONS}
              value={failureDelivery?.channel ?? ''}
              onChange={(channel) =>
                setDeliveryChannel('failureDelivery', channel, failureDelivery)
              }
              className='w-[170px]'
            />
          </Field>
          {failureDelivery && (
            <Field
              label={
                failureDelivery.channel === 'email'
                  ? 'Failure email address'
                  : 'Failure Slack channel ID'
              }
            >
              <ChipInput
                value={failureDelivery.to}
                placeholder={
                  failureDelivery.channel === 'email' ? 'lead@example.com' : 'C0123456789'
                }
                onChange={(event) =>
                  setBackground({
                    failureDelivery: { ...failureDelivery, to: event.target.value },
                  })
                }
                className='w-[260px]'
              />
            </Field>
          )}
        </div>
      </div>
    </section>
  )
}

function FeaturesSection({
  draft,
  onChange,
}: {
  draft: AgentSpec
  onChange: (next: AgentSpec) => void
}) {
  const features = draft.ui.features
  const setFeatures = (next: AgentUiFeatures) =>
    onChange({
      ...draft,
      ui: { ...draft.ui, features: Object.keys(next).length > 0 ? next : undefined },
    })
  const setFlag = (key: keyof AgentUiFeatures, checked: boolean) => {
    const current = features ?? {}
    if (key === 'attach') {
      setFeatures(checked ? omit(current, ['attach']) : { ...current, attach: false })
      return
    }
    if (
      key !== 'copy' &&
      key !== 'citations' &&
      key !== 'regenerate' &&
      key !== 'editLast' &&
      key !== 'toolTrace' &&
      key !== 'draft' &&
      key !== 'review' &&
      key !== 'scheduleToggle' &&
      key !== 'editSettings'
    ) {
      return
    }
    setFeatures(checked ? { ...current, [key]: true } : omit(current, [key]))
  }
  const flag = (key: keyof AgentUiFeatures, label: string, checked: boolean) => {
    const id = `feature-${String(key)}`
    return (
      <label
        key={String(key)}
        htmlFor={id}
        className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
      >
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => setFlag(key, value === true)}
        />
        {label}
      </label>
    )
  }

  return (
    <section className='flex flex-col'>
      <SectionTitle>Screen controls</SectionTitle>
      <div className='flex flex-col gap-4'>
        <div className='flex flex-wrap items-center gap-3'>
          {flag('copy', 'Copy', features?.copy === true)}
          {(draft.class === 'chat' ||
            (draft.class === 'multi-step' &&
              (draft.stages?.at(-1)?.output.schema.properties?.sources !== undefined ||
                draft.stages?.at(-1)?.output.schema.properties?.citations !== undefined)) ||
            (draft.class !== 'multi-step' &&
              draft.output.kind === 'structured' &&
              (draft.output.schema.properties?.sources !== undefined ||
                draft.output.schema.properties?.citations !== undefined))) &&
            flag('citations', 'Citations', features?.citations === true)}
          {draft.class === 'chat' && (
            <>
              {flag('attach', 'Attachments', features?.attach !== false)}
              {flag('regenerate', 'Regenerate', features?.regenerate === true)}
              {flag('editLast', 'Edit last', features?.editLast === true)}
              {flag('toolTrace', 'Tool trace', features?.toolTrace === true)}
            </>
          )}
          {draft.class === 'multi-step' && (
            <>
              {flag('draft', 'Draft', features?.draft === true)}
              {flag('review', 'Review', features?.review === true)}
            </>
          )}
          {draft.class === 'background' && (
            <>
              {flag('scheduleToggle', 'Schedule toggle', features?.scheduleToggle === true)}
              {flag('editSettings', 'Edit settings', features?.editSettings === true)}
            </>
          )}
        </div>
        <div className='flex flex-wrap items-end gap-3'>
          <Field label='Export'>
            <ChipSelect
              options={[
                { label: 'None', value: '' },
                { label: 'CSV', value: 'csv' },
                { label: 'Markdown', value: 'markdown' },
              ]}
              value={features?.export ?? ''}
              onChange={(value) => {
                const current = features ?? {}
                setFeatures(
                  value === 'csv' || value === 'markdown'
                    ? { ...current, export: value }
                    : omit(current, ['export'])
                )
              }}
              className='w-[160px]'
            />
          </Field>
          <Field label='Feedback'>
            <ChipSelect
              options={[
                { label: 'None', value: '' },
                { label: 'Thumbs', value: 'thumbs' },
                { label: 'Stars', value: 'stars' },
              ]}
              value={features?.feedback ?? ''}
              onChange={(value) => {
                const current = features ?? {}
                setFeatures(
                  value === 'thumbs' || value === 'stars'
                    ? { ...current, feedback: value }
                    : omit(current, ['feedback'])
                )
              }}
              className='w-[160px]'
            />
          </Field>
        </div>
        {draft.class === 'chat' && (
          <>
            <Field label='Welcome'>
              <ChipInput
                value={features?.welcome ?? ''}
                onChange={(event) => {
                  const current = features ?? {}
                  setFeatures(
                    event.target.value
                      ? { ...current, welcome: event.target.value }
                      : omit(current, ['welcome'])
                  )
                }}
              />
            </Field>
            <Field label='Suggested prompts'>
              <ChipInput
                value={(features?.suggestedPrompts ?? []).join(', ')}
                placeholder='Comma-separated prompts'
                onChange={(event) => {
                  const suggestedPrompts = event.target.value
                    .split(',')
                    .map((part) => part.trim())
                    .filter(Boolean)
                    .slice(0, 6)
                  const current = features ?? {}
                  setFeatures(
                    suggestedPrompts.length > 0
                      ? { ...current, suggestedPrompts }
                      : omit(current, ['suggestedPrompts'])
                  )
                }}
              />
            </Field>
          </>
        )}
      </div>
    </section>
  )
}

interface SpecEditorProps {
  spec: AgentSpec
  isSaving: boolean
  saveError: string | null
  onSave: (next: AgentSpec) => void
  onCancel: () => void
}

/**
 * Form editor for an agent spec. Edits that rename or remove an input, a tool, or an output
 * field also update everything that refers to it, and Save stays off while the draft breaks a
 * spec rule, so a save never stores a spec the builder cannot compile.
 */
export function SpecEditor({ spec, isSaving, saveError, onSave, onCancel }: SpecEditorProps) {
  const [draft, setDraft] = useState<AgentSpec>(spec)
  const [newTool, setNewTool] = useState({ blockType: '', purpose: '' })

  const validation = agentSpecSchema.safeParse(draft)
  const issues = validation.success
    ? []
    : validation.error.issues.map((issue) => `${issue.path.join('.') || 'spec'}: ${issue.message}`)
  const unchanged = JSON.stringify(draft) === JSON.stringify(spec)
  const structured = draft.output.kind === 'structured' ? draft.output : null

  const setOutput = (output: StructuredOutput) => setDraft({ ...draft, output })

  return (
    <div className='flex flex-col gap-7 pb-6'>
      <section className='flex flex-col'>
        <SectionTitle>Overview</SectionTitle>
        <div className='flex flex-col gap-4'>
          <Field label='Name'>
            <ChipInput
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </Field>
          <Field label='Goal'>
            <ChipTextarea
              value={draft.goal}
              rows={3}
              onChange={(event) => setDraft({ ...draft, goal: event.target.value })}
            />
          </Field>
          <Field label='Success criterion'>
            <ChipInput
              value={draft.successCriteria}
              onChange={(event) => setDraft({ ...draft, successCriteria: event.target.value })}
            />
          </Field>
          <Field label='Primary user'>
            <ChipInput
              value={draft.primaryUser}
              onChange={(event) => setDraft({ ...draft, primaryUser: event.target.value })}
            />
          </Field>
        </div>
      </section>

      <section className='flex flex-col'>
        <SectionTitle>Inputs</SectionTitle>
        <div className='flex flex-col gap-2'>
          {draft.inputs.map((input, index) => (
            <div key={index} className='flex flex-col gap-2'>
              <div className='flex items-center gap-2'>
                <ChipInput
                  aria-label='Input key'
                  value={input.key}
                  onChange={(event) => setDraft(renameInput(draft, index, event.target.value))}
                  className='w-[140px]'
                  inputClassName='font-mono'
                />
                <ChipInput
                  aria-label='Input label'
                  value={input.label}
                  onChange={(event) =>
                    setDraft(updateInput(draft, index, { label: event.target.value }))
                  }
                  className='min-w-0 flex-1'
                />
                <ChipSelect
                  options={INPUT_TYPE_OPTIONS}
                  value={
                    input.format === 'url'
                      ? LINK_INPUT_TYPE
                      : input.format === 'verbatim'
                        ? SOURCE_INPUT_TYPE
                        : input.format === 'identifier'
                          ? IDENTIFIER_INPUT_TYPE
                          : input.type
                  }
                  onChange={(value) =>
                    setDraft(
                      updateInput(
                        draft,
                        index,
                        value === LINK_INPUT_TYPE
                          ? { type: 'string', format: 'url', options: undefined }
                          : value === SOURCE_INPUT_TYPE
                            ? { type: 'string', format: 'verbatim', options: undefined }
                            : value === IDENTIFIER_INPUT_TYPE
                              ? { type: 'string', format: 'identifier', options: undefined }
                              : value === 'select'
                                ? {
                                    type: 'select',
                                    format: undefined,
                                    options: input.options ?? ['Option 1'],
                                  }
                                : {
                                    type: value as SpecInput['type'],
                                    format: undefined,
                                    options: undefined,
                                  }
                      )
                    )
                  }
                  className='w-[120px]'
                />
                <Checkbox
                  aria-label='Required'
                  checked={input.required}
                  onCheckedChange={(checked) =>
                    setDraft(updateInput(draft, index, { required: checked === true }))
                  }
                />
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={`Remove ${input.key}`}
                  onClick={() => setDraft(removeInput(draft, index))}
                >
                  <Trash className='size-[14px]' />
                </Button>
              </div>
              {input.type === 'select' ? (
                <ChipInput
                  aria-label={`${input.key} options`}
                  placeholder='Comma-separated options'
                  value={(input.options ?? []).join(', ')}
                  onChange={(event) => {
                    const options = event.target.value
                      .split(',')
                      .map((part) => part.trim())
                      .filter(Boolean)
                    setDraft(updateInput(draft, index, { options }))
                  }}
                />
              ) : null}
            </div>
          ))}
          <Button
            variant='outline'
            size='sm'
            className='gap-1.5 self-start'
            onClick={() =>
              setDraft({
                ...draft,
                inputs: [
                  ...draft.inputs,
                  {
                    key: `input_${draft.inputs.length + 1}`,
                    label: 'New input',
                    type: 'string',
                    required: false,
                  },
                ],
              })
            }
          >
            <Plus className='size-[14px]' />
            Add input
          </Button>
        </div>
      </section>

      {draft.class === 'background' && draft.background && (
        <BackgroundSection draft={draft} background={draft.background} onChange={setDraft} />
      )}

      <section className='flex flex-col'>
        <SectionTitle>Result</SectionTitle>
        <div className='flex flex-col gap-4'>
          <p className='text-[var(--text-body)] text-small'>
            {draft.class === 'chat'
              ? 'Chat agent: replies stream into a conversation.'
              : draft.class === 'background'
                ? 'Background agent: each scheduled run records its result in the run history.'
                : draft.output.kind === 'text'
                  ? 'Run-once agent: each run returns text.'
                  : 'Run-once agent: each run returns structured fields.'}
          </p>
          <Field label='Shown as'>
            <ChipSelect
              options={resultOptions(draft)}
              value={draft.ui.result}
              onChange={(value) =>
                setDraft({
                  ...draft,
                  ui: { ...draft.ui, result: value as AgentSpec['ui']['result'] },
                })
              }
              className='w-[160px]'
            />
          </Field>
          {structured && (
            <>
              <FieldList
                title='Response fields'
                output={structured}
                scope='response'
                onChange={setOutput}
              />
              <Field label='List shown as rows or cards'>
                <ChipSelect
                  options={Object.entries(structured.schema.properties ?? {})
                    .filter(([, field]) => field.type === 'array')
                    .map(([key]) => ({ label: key, value: key }))}
                  value={structured.listPath ?? ''}
                  placeholder='No list'
                  onChange={(value) => {
                    const { lift: _lift, ...rest } = structured
                    setOutput({ ...rest, listPath: value || undefined })
                  }}
                  className='w-[200px]'
                />
              </Field>
              {structured.listPath && (
                <FieldList
                  title={`Fields of each ${structured.listPath} item`}
                  output={structured}
                  scope='item'
                  onChange={setOutput}
                />
              )}
            </>
          )}
        </div>
      </section>

      <FeaturesSection draft={draft} onChange={setDraft} />

      <section className='flex flex-col'>
        <SectionTitle>Tools</SectionTitle>
        <div className='flex flex-col gap-2'>
          {draft.tools.map((tool) => (
            <div key={tool.blockType} className='flex items-center gap-2'>
              <ChipInput
                aria-label='Tool type'
                value={tool.blockType}
                readOnly
                className='w-[160px]'
                inputClassName='font-mono'
              />
              <ChipInput
                aria-label='Tool purpose'
                value={tool.purpose}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    tools: draft.tools.map((entry) =>
                      entry.blockType === tool.blockType
                        ? { ...entry, purpose: event.target.value }
                        : entry
                    ),
                  })
                }
                className='min-w-0 flex-1'
              />
              <Button
                variant='ghost'
                size='icon'
                aria-label={`Remove ${tool.blockType}`}
                onClick={() => setDraft(removeTool(draft, tool.blockType))}
              >
                <Trash className='size-[14px]' />
              </Button>
            </div>
          ))}
          <div className='flex items-center gap-2'>
            <ChipInput
              aria-label='New tool type'
              placeholder='Tool type, e.g. exa'
              value={newTool.blockType}
              onChange={(event) => setNewTool({ ...newTool, blockType: event.target.value })}
              className='w-[160px]'
              inputClassName='font-mono'
            />
            <ChipInput
              aria-label='New tool purpose'
              placeholder='What the agent uses it for'
              value={newTool.purpose}
              onChange={(event) => setNewTool({ ...newTool, purpose: event.target.value })}
              className='min-w-0 flex-1'
            />
            <Button
              variant='outline'
              size='sm'
              aria-label='Add tool'
              disabled={!newTool.blockType.trim() || !newTool.purpose.trim()}
              onClick={() => {
                setDraft({
                  ...draft,
                  tools: [
                    ...draft.tools,
                    { blockType: newTool.blockType.trim(), purpose: newTool.purpose.trim() },
                  ],
                })
                setNewTool({ blockType: '', purpose: '' })
              }}
            >
              <Plus className='size-[14px]' />
            </Button>
          </div>
        </div>
      </section>

      <section className='flex flex-col'>
        <SectionTitle>Examples</SectionTitle>
        <div className='flex flex-col gap-5'>
          {draft.examples.map((example, exampleIndex) => (
            <div key={exampleIndex} className='flex flex-col gap-2'>
              <div className='flex items-center justify-between'>
                <span className='font-medium text-[var(--text-primary)] text-small'>
                  Example {exampleIndex + 1}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={`Remove example ${exampleIndex + 1}`}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      examples: draft.examples.filter((_, i) => i !== exampleIndex),
                    })
                  }
                >
                  <Trash className='size-[14px]' />
                </Button>
              </div>
              {draft.inputs.map((input) => (
                <div key={input.key} className='flex items-center gap-2'>
                  <span className='w-[140px] shrink-0 font-mono text-[var(--text-muted)] text-caption'>
                    {input.key}
                  </span>
                  <ChipInput
                    aria-label={`${input.key} value`}
                    value={exampleText(example.input[input.key])}
                    onChange={(event) => {
                      const text = event.target.value
                      setDraft({
                        ...draft,
                        examples: draft.examples.map((entry, i) =>
                          i === exampleIndex
                            ? {
                                ...entry,
                                input: text
                                  ? {
                                      ...entry.input,
                                      [input.key]: parseExampleValue(input.type, text),
                                    }
                                  : omit(entry.input, [input.key]),
                              }
                            : entry
                        ),
                      })
                    }}
                    className='min-w-0 flex-1'
                  />
                </div>
              ))}
              <ChipTextarea
                aria-label={`Example ${exampleIndex + 1} expectation`}
                placeholder='What a good result looks like'
                rows={2}
                value={example.expectation}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    examples: draft.examples.map((entry, i) =>
                      i === exampleIndex ? { ...entry, expectation: event.target.value } : entry
                    ),
                  })
                }
              />
            </div>
          ))}
          <Button
            variant='outline'
            size='sm'
            className='gap-1.5 self-start'
            disabled={draft.examples.length >= 10}
            onClick={() =>
              setDraft({
                ...draft,
                examples: [...draft.examples, { input: {}, expectation: '' }],
              })
            }
          >
            <Plus className='size-[14px]' />
            Add example
          </Button>
        </div>
      </section>

      {draft.class === 'multi-step' && draft.stages && (
        <section className='flex flex-col'>
          <SectionTitle>Stages</SectionTitle>
          <div className='flex flex-col gap-2'>
            {draft.stages.map((stage, index) => {
              const optionalId = `stage-optional-${stage.id}`
              return (
                <div key={stage.id} className='flex items-center justify-between gap-3'>
                  <p className='text-[var(--text-body)] text-small'>
                    {index + 1}. {stage.title} — {stage.purpose}
                  </p>
                  <label
                    htmlFor={optionalId}
                    className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
                  >
                    <Checkbox
                      id={optionalId}
                      checked={stage.optional === true}
                      onCheckedChange={(checked) => {
                        if (!draft.stages) return
                        const stages: StageConfig[] = draft.stages.map((item, i) =>
                          i === index
                            ? checked === true
                              ? { ...item, optional: true }
                              : omit(item, ['optional'])
                            : item
                        )
                        setDraft({
                          ...draft,
                          stages,
                          workflows: deriveMultiStepWorkflows(stages),
                        })
                      }}
                    />
                    Optional
                  </label>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {draft.class === 'records' && draft.records && (
        <section className='flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-4)] p-4'>
          <span className='font-medium text-[var(--text-primary)] text-sm'>Records</span>
          <div className='grid grid-cols-2 gap-2'>
            <ChipInput
              aria-label='Entity singular'
              placeholder='Singular (e.g. Lead)'
              value={draft.records.entity.singular}
              onChange={(event) => {
                if (!draft.records) return
                setDraft(
                  updateRecords(draft, {
                    ...draft.records,
                    entity: { ...draft.records.entity, singular: event.target.value },
                  })
                )
              }}
            />
            <ChipInput
              aria-label='Entity plural'
              placeholder='Plural (e.g. Leads)'
              value={draft.records.entity.plural}
              onChange={(event) => {
                if (!draft.records) return
                setDraft(
                  updateRecords(draft, {
                    ...draft.records,
                    entity: { ...draft.records.entity, plural: event.target.value },
                  })
                )
              }}
            />
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            {(
              [
                ['userSort', 'Sort'],
                ['bulk', 'Bulk delete'],
                ['import', 'CSV import'],
              ] as const
            ).map(([flag, label]) => {
              const flagId = `record-${flag}`
              return (
                <label
                  key={flag}
                  htmlFor={flagId}
                  className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
                >
                  <Checkbox
                    id={flagId}
                    checked={draft.records?.[flag] === true}
                    onCheckedChange={(checked) => {
                      if (!draft.records) return
                      setDraft(updateRecords(draft, { ...draft.records, [flag]: checked === true }))
                    }}
                  />
                  {label}
                </label>
              )
            })}
          </div>
          <div className='flex flex-wrap items-end gap-3'>
            <Field label='Default sort'>
              <ChipSelect
                options={[
                  { label: 'None', value: '' },
                  ...draft.records.fields.map((field) => ({
                    label: field.label,
                    value: field.key,
                  })),
                ]}
                value={draft.records.defaultSort?.field ?? ''}
                onChange={(value) => {
                  if (!draft.records) return
                  setDraft(
                    updateRecords(draft, {
                      ...draft.records,
                      defaultSort: value
                        ? {
                            field: value,
                            direction: draft.records.defaultSort?.direction ?? 'asc',
                          }
                        : undefined,
                    })
                  )
                }}
                className='w-[180px]'
              />
            </Field>
            {draft.records.defaultSort && (
              <Field label='Direction'>
                <ChipSelect
                  options={[
                    { label: 'Ascending', value: 'asc' },
                    { label: 'Descending', value: 'desc' },
                  ]}
                  value={draft.records.defaultSort.direction}
                  onChange={(value) => {
                    if (!draft.records?.defaultSort) return
                    if (value !== 'asc' && value !== 'desc') return
                    setDraft(
                      updateRecords(draft, {
                        ...draft.records,
                        defaultSort: { ...draft.records.defaultSort, direction: value },
                      })
                    )
                  }}
                  className='w-[160px]'
                />
              </Field>
            )}
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            {draft.records.fields
              .filter((field) => field.type !== 'json')
              .map((field) => {
                const filterId = `record-filter-${field.key}`
                const checked = draft.records?.filters?.includes(field.key) === true
                return (
                  <label
                    key={field.key}
                    htmlFor={filterId}
                    className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
                  >
                    <Checkbox
                      id={filterId}
                      checked={checked}
                      onCheckedChange={(next) => {
                        if (!draft.records) return
                        const current = draft.records.filters ?? []
                        const filters =
                          next === true
                            ? [...current.filter((key) => key !== field.key), field.key]
                            : current.filter((key) => key !== field.key)
                        setDraft(
                          updateRecords(draft, {
                            ...draft.records,
                            filters: filters.length > 0 ? filters : undefined,
                          })
                        )
                      }}
                    />
                    Filter {field.label}
                  </label>
                )
              })}
          </div>
          <div className='flex flex-wrap items-center gap-3'>
            {RECORD_OPERATIONS.map((operation: RecordOperation) => {
              const enabled = draft.records?.operations.includes(operation) ?? false
              const opId = `record-op-${operation}`
              return (
                <label
                  key={operation}
                  htmlFor={opId}
                  className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
                >
                  <Checkbox
                    id={opId}
                    checked={enabled}
                    disabled={operation === 'list'}
                    onCheckedChange={(checked) => {
                      if (!draft.records) return
                      const nextOps = checked
                        ? [...draft.records.operations, operation]
                        : draft.records.operations.filter((item) => item !== operation)
                      setDraft(updateRecords(draft, { ...draft.records, operations: nextOps }))
                    }}
                  />
                  {operation}
                </label>
              )
            })}
          </div>
          <div className='flex flex-col gap-2'>
            {draft.records.fields.map((field: RecordField, fieldIndex: number) => (
              <div
                key={`${field.key}-${fieldIndex}`}
                className='flex flex-col gap-2 rounded-md border border-[var(--border)] bg-[var(--surface-5)] p-2.5'
              >
                <div className='flex items-center gap-2'>
                  <ChipInput
                    aria-label={`Record field ${fieldIndex + 1} key`}
                    placeholder='field_key'
                    value={field.key}
                    onChange={(event) => {
                      if (!draft.records) return
                      const fields = draft.records.fields.map((item, i) =>
                        i === fieldIndex ? { ...item, key: event.target.value } : item
                      )
                      setDraft(updateRecords(draft, { ...draft.records, fields }))
                    }}
                    className='w-36'
                  />
                  <ChipInput
                    aria-label={`Record field ${fieldIndex + 1} label`}
                    placeholder='Label'
                    value={field.label}
                    onChange={(event) => {
                      if (!draft.records) return
                      const fields = draft.records.fields.map((item, i) =>
                        i === fieldIndex ? { ...item, label: event.target.value } : item
                      )
                      setDraft(updateRecords(draft, { ...draft.records, fields }))
                    }}
                    className='min-w-0 flex-1'
                  />
                  <ChipSelect
                    aria-label={`Record field ${fieldIndex + 1} type`}
                    value={field.type}
                    options={RECORD_FIELD_TYPE_OPTIONS}
                    onChange={(value) => {
                      if (!draft.records) return
                      const nextType = value as RecordField['type']
                      const fields = draft.records.fields.map((item, i) =>
                        i === fieldIndex
                          ? {
                              ...item,
                              type: nextType,
                              options:
                                nextType === 'select' ? (item.options ?? ['Option 1']) : undefined,
                            }
                          : item
                      )
                      setDraft(updateRecords(draft, { ...draft.records, fields }))
                    }}
                  />
                  <Button
                    variant='ghost'
                    size='sm'
                    aria-label={`Remove record field ${field.key}`}
                    disabled={(draft.records?.fields.length ?? 0) <= 1}
                    onClick={() => {
                      if (!draft.records) return
                      const fields = draft.records.fields.filter((_, i) => i !== fieldIndex)
                      setDraft(updateRecords(draft, { ...draft.records, fields }))
                    }}
                  >
                    <Trash className='size-[14px]' />
                  </Button>
                </div>
                {field.type === 'select' && (
                  <ChipInput
                    aria-label={`Record field ${fieldIndex + 1} options`}
                    placeholder='Comma-separated options'
                    value={(field.options ?? []).join(', ')}
                    onChange={(event) => {
                      if (!draft.records) return
                      const options = event.target.value
                        .split(',')
                        .map((part) => part.trim())
                        .filter(Boolean)
                      const fields = draft.records.fields.map((item, i) =>
                        i === fieldIndex ? { ...item, options } : item
                      )
                      setDraft(updateRecords(draft, { ...draft.records, fields }))
                    }}
                  />
                )}
                <div className='flex flex-wrap items-center gap-3'>
                  {(['required', 'editable', 'showInList', 'searchable'] as const).map((flag) => {
                    const flagId = `record-field-${fieldIndex}-${flag}`
                    return (
                      <label
                        key={flag}
                        htmlFor={flagId}
                        className='flex items-center gap-1.5 text-[var(--text-secondary)] text-caption'
                      >
                        <Checkbox
                          id={flagId}
                          checked={field[flag]}
                          onCheckedChange={(checked) => {
                            if (!draft.records) return
                            const fields = draft.records.fields.map((item, i) =>
                              i === fieldIndex ? { ...item, [flag]: Boolean(checked) } : item
                            )
                            setDraft(updateRecords(draft, { ...draft.records, fields }))
                          }}
                        />
                        {flag}
                      </label>
                    )
                  })}
                </div>
              </div>
            ))}
            <Button
              variant='outline'
              size='sm'
              className='gap-1.5 self-start'
              disabled={draft.records.fields.length >= 40}
              onClick={() => {
                if (!draft.records) return
                const nextIndex = draft.records.fields.length + 1
                const nextField: RecordField = {
                  key: `field_${nextIndex}`,
                  label: `Field ${nextIndex}`,
                  type: 'string',
                  required: false,
                  editable: true,
                  showInList: true,
                  searchable: false,
                }
                setDraft(
                  updateRecords(draft, {
                    ...draft.records,
                    fields: [...draft.records.fields, nextField],
                  })
                )
              }}
            >
              <Plus className='size-[14px]' />
              Add field
            </Button>
          </div>
        </section>
      )}

      {issues.length > 0 && (
        <div className='flex flex-col gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3'>
          <span className='font-medium text-[var(--text-error)] text-caption'>
            Fix these before saving:
          </span>
          {issues.slice(0, 8).map((issue) => (
            <span key={issue} className='text-[var(--text-error)] text-caption'>
              {issue}
            </span>
          ))}
        </div>
      )}
      {saveError && <p className='text-[var(--text-error)] text-caption'>{saveError}</p>}

      <div className='flex items-center justify-end gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='gap-1.5'
          onClick={onCancel}
          disabled={isSaving}
        >
          <X className='size-[14px]' />
          Cancel
        </Button>
        <Button
          variant='primary'
          size='sm'
          className='gap-1.5'
          disabled={isSaving || unchanged || !validation.success}
          onClick={() => validation.success && onSave(validation.data)}
        >
          {isSaving ? (
            <Loader className='size-[14px] animate-spin' />
          ) : (
            <Check className='size-[14px]' />
          )}
          Save spec
        </Button>
      </div>
    </div>
  )
}
