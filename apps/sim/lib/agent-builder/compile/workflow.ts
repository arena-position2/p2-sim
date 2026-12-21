import { generateId } from '@sim/utils/id'
import {
  type BlockState,
  normalizeWorkflowBlockName,
  type WorkflowState,
} from '@sim/workflow-types/workflow'
import {
  type AgentSpec,
  CHAT_CONVERSATION_KEY,
  CHAT_MESSAGE_KEY,
  type OutputSchemaNode,
} from '@/lib/agent-builder/spec'
import type { StoredTool } from '@/lib/workflows/tool-input/types'
import { getBlock } from '@/blocks'
import { prepareBlockState } from '@/stores/workflows/prepare-block-state'
import { getToolIdForOperation } from '@/tools/params'

type SpecWorkflow = AgentSpec['workflows'][number]
type SpecInput = AgentSpec['inputs'][number]
type SpecOutput = AgentSpec['output']
type SpecStep = AgentSpec['steps'][number]

const START_KEY = 'start'
const FORMAT_KEY = 'format'
const ANSWER_KEY = 'answer'
const RESPONSE_KEY = 'response'
const ASSISTANT_KEY = 'assistant'
const COLUMN_WIDTH = 320

export interface CompileWorkflowInput {
  spec: AgentSpec
  /** The `spec.workflows` entry to compile. */
  specWorkflowId: string
  /** Saved workflow id for every sub-workflow, keyed by spec workflow id. */
  subWorkflowIds: Record<string, string>
  /** Block ids from the previous compile, keyed by block key, so a recompile keeps them. */
  previousBlockIds?: Record<string, string>
}

export interface CompiledWorkflow {
  state: WorkflowState
  /** Block id for every compiled block, keyed by a name that is stable across compiles. */
  blockIds: Record<string, string>
  /**
   * Subblock values the spec decides, by block id. A fill or verify pass may set any other
   * value, but these are put back after it.
   */
  ownedValues: Record<string, Record<string, unknown>>
  terminalBlockId: string
}

interface GraphBuilder {
  blocks: Record<string, BlockState>
  order: string[]
  blockIds: Record<string, string>
  ownedValues: Record<string, Record<string, unknown>>
  usedNames: Set<string>
  previousBlockIds: Record<string, string>
}

interface PlacedBlock {
  id: string
  ref: string
}

function humanize(id: string): string {
  const words = id
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[_\s-]+/)
    .filter(Boolean)
  const text = words.join(' ')
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'Step'
}

function uniqueName(builder: GraphBuilder, requested: string): string {
  let name = requested
  let suffix = 2
  while (builder.usedNames.has(normalizeWorkflowBlockName(name))) {
    name = `${requested} ${suffix}`
    suffix += 1
  }
  builder.usedNames.add(normalizeWorkflowBlockName(name))
  return name
}

function addBlock(
  builder: GraphBuilder,
  key: string,
  type: string,
  requestedName: string,
  values: Record<string, unknown>
): PlacedBlock {
  const id = builder.previousBlockIds[key] ?? generateId()
  const name = uniqueName(builder, requestedName)
  const block = prepareBlockState({
    id,
    type,
    name,
    position: { x: builder.order.length * COLUMN_WIDTH, y: 0 },
  })
  for (const [subBlockId, value] of Object.entries(values)) {
    const existing = block.subBlocks[subBlockId]
    block.subBlocks[subBlockId] = {
      id: subBlockId,
      type: existing?.type ?? 'short-input',
      value: value as BlockState['subBlocks'][string]['value'],
    }
  }
  builder.blocks[id] = block
  builder.order.push(id)
  builder.blockIds[key] = id
  builder.ownedValues[id] = structuredClone(values)
  return { id, ref: normalizeWorkflowBlockName(name) }
}

function inputFormatType(type: SpecInput['type']): string {
  return type === 'files' ? 'file[]' : type
}

function inputFormat(inputs: SpecInput[]) {
  return inputs.map((input) => ({
    id: generateId(),
    name: input.key,
    type: inputFormatType(input.type),
    value: '',
    collapsed: false,
    ...(input.description ? { description: input.description } : {}),
  }))
}

function defaultOperation(blockType: string): string | undefined {
  const operation = getBlock(blockType)?.subBlocks?.find((subBlock) => subBlock.id === 'operation')
  if (!operation) return undefined
  if (typeof operation.value === 'function') {
    try {
      const value = operation.value({})
      if (typeof value === 'string' && value) return value
    } catch {}
  }
  if (Array.isArray(operation.options)) {
    const first = operation.options[0]
    if (first && typeof first === 'object' && 'id' in first && typeof first.id === 'string') {
      return first.id
    }
  }
  return undefined
}

function blockTool(blockType: string): StoredTool | null {
  const config = getBlock(blockType)
  if (!config) return null
  const operation = defaultOperation(blockType)
  const toolId = getToolIdForOperation(blockType, operation, config)
  if (!toolId) return null
  return {
    type: blockType,
    title: config.name,
    toolId,
    params: operation ? { operation } : {},
    isExpanded: false,
    ...(operation ? { operation } : {}),
    usageControl: 'auto',
  }
}

function workflowTool(name: string, workflowId: string): StoredTool {
  return {
    type: 'workflow_input',
    title: name,
    toolId: 'workflow_executor',
    params: { workflowId },
    isExpanded: false,
    usageControl: 'auto',
  }
}

function guardrailLines(spec: AgentSpec): string[] {
  return [
    ...spec.guardrails.mustAlways.map((rule) => `- Always: ${rule}`),
    ...spec.guardrails.mustNever.map((rule) => `- Never: ${rule}`),
  ]
}

function describeSchema(node: OutputSchemaNode, indent = ''): string[] {
  return Object.entries(node.properties ?? {}).flatMap(([key, child]) => {
    const required = node.required?.includes(key) ? ', required' : ''
    const description = child.description ? `: ${child.description}` : ''
    const line = `${indent}- ${key} (${child.type}${required})${description}`
    const nested = child.type === 'array' ? child.items : child
    return nested?.properties ? [line, ...describeSchema(nested, `${indent}  `)] : [line]
  })
}

function systemPrompt(spec: AgentSpec, purpose: string, extra: string[] = []): string {
  const guardrails = guardrailLines(spec)
  return [
    `You are ${spec.name}. ${spec.goal}`,
    `Your task in this step: ${purpose}`,
    `It serves ${spec.primaryUser}. Success means: ${spec.successCriteria}`,
    ...(guardrails.length > 0 ? ['', 'Rules:', ...guardrails] : []),
    ...(spec.nonGoals.length > 0
      ? ['', 'Out of scope:', ...spec.nonGoals.map((item) => `- ${item}`)]
      : []),
    ...(extra.length > 0 ? ['', ...extra] : []),
  ].join('\n')
}

function contextMessage(inputs: SpecInput[], startRef: string, previous: PlacedOutput[]): string {
  const inputLines = inputs.map((input) => `${input.label}: <${startRef}.${input.key}>`)
  const previousLines = previous.map((output) => `${output.label}:\n${output.reference}`)
  const sections = [
    ...(inputLines.length > 0 ? ['Inputs:', ...inputLines] : []),
    ...(previousLines.length > 0 ? ['', 'Results so far:', ...previousLines] : []),
  ]
  return sections.length > 0 ? sections.join('\n') : `<${startRef}.input>`
}

interface PlacedOutput {
  label: string
  reference: string
}

/** Strict structured-output schema for an Agent block, from the spec's output schema. */
function strictSchema(node: OutputSchemaNode): Record<string, unknown> {
  const base: Record<string, unknown> = { type: node.type }
  if (node.description) base.description = node.description
  if (node.enum) base.enum = node.enum
  if (node.type === 'object') {
    const properties = node.properties ?? {}
    base.properties = Object.fromEntries(
      Object.entries(properties).map(([key, child]) => [key, strictSchema(child)])
    )
    base.required = Object.keys(properties)
    base.additionalProperties = false
  }
  if (node.type === 'array' && node.items) base.items = strictSchema(node.items)
  return base
}

export function responseFormat(name: string, node: OutputSchemaNode): string {
  return JSON.stringify(
    {
      name: normalizeWorkflowBlockName(name).replace(/[^a-z0-9_]/g, '_') || 'output',
      strict: true,
      schema: strictSchema(node),
    },
    null,
    2
  )
}

function responseData(agentRef: string, node: OutputSchemaNode): string {
  const data = Object.fromEntries(
    Object.keys(node.properties ?? {}).map((key) => [key, `<${agentRef}.${key}>`])
  )
  return JSON.stringify(data, null, 2)
}

function workflowIo(
  spec: AgentSpec,
  workflow: SpecWorkflow
): {
  inputs: SpecInput[]
  output: SpecOutput
} {
  if (workflow.role === 'main') return { inputs: spec.inputs, output: spec.output }
  return {
    inputs: workflow.inputs ?? [],
    output: workflow.output ?? { kind: 'text' },
  }
}

function subCallMapping(
  sub: SpecWorkflow,
  callerInputs: SpecInput[],
  startRef: string,
  previous: PlacedOutput[]
): Record<string, string> {
  const callerKeys = new Set(callerInputs.map((input) => input.key))
  const latest = previous.at(-1)?.reference ?? ''
  return Object.fromEntries(
    (sub.inputs ?? []).map((input) => [
      input.key,
      callerKeys.has(input.key) ? `<${startRef}.${input.key}>` : latest,
    ])
  )
}

function stepTools(spec: AgentSpec, step: SpecStep): StoredTool[] {
  return step.toolIds.flatMap((toolId) => {
    const tool = spec.tools.find((entry) => entry.blockType === toolId)
    const stored = tool ? blockTool(tool.blockType) : null
    return stored ? [stored] : []
  })
}

function compileRunOnce(
  builder: GraphBuilder,
  input: CompileWorkflowInput,
  workflow: SpecWorkflow
): string {
  const { spec } = input
  const { inputs, output } = workflowIo(spec, workflow)
  const start = addBlock(builder, START_KEY, 'start_trigger', 'Start', {
    inputFormat: inputFormat(inputs),
  })

  const steps = workflow.stepIds.flatMap((stepId) => {
    const step = spec.steps.find((entry) => entry.id === stepId)
    return step ? [step] : []
  })
  const previous: PlacedOutput[] = []
  let lastAgent: { block: PlacedBlock; step: SpecStep } | null = null

  for (const [index, step] of steps.entries()) {
    const isLast = index === steps.length - 1
    const sub = step.callsWorkflow
      ? spec.workflows.find((entry) => entry.id === step.callsWorkflow)
      : undefined
    if (sub) {
      const block = addBlock(builder, `step:${step.id}`, 'workflow_input', `Run ${sub.name}`, {
        workflowId: input.subWorkflowIds[sub.id] ?? '',
        inputMapping: subCallMapping(sub, inputs, start.ref, previous),
      })
      previous.push({ label: sub.name, reference: `<${block.ref}.result>` })
      lastAgent = null
      continue
    }

    const formatsOutput = isLast && output.kind === 'structured'
    const values: Record<string, unknown> = {
      messages: [
        {
          role: 'system',
          content: systemPrompt(
            spec,
            step.purpose,
            formatsOutput && output.kind === 'structured'
              ? ['Return exactly these fields:', ...describeSchema(output.schema)]
              : []
          ),
        },
        { role: 'user', content: contextMessage(inputs, start.ref, previous) },
      ],
      tools: stepTools(spec, step),
    }
    if (formatsOutput && output.kind === 'structured') {
      values.responseFormat = responseFormat(step.id, output.schema)
    }
    const block = addBlock(builder, `step:${step.id}`, 'agent', humanize(step.id), values)
    previous.push({ label: humanize(step.id), reference: `<${block.ref}.content>` })
    lastAgent = { block, step }
  }

  if (output.kind === 'structured') {
    let formatter = lastAgent?.block
    if (!formatter) {
      formatter = addBlock(builder, FORMAT_KEY, 'agent', 'Format result', {
        messages: [
          {
            role: 'system',
            content: systemPrompt(spec, 'Turn the results so far into the final result.', [
              'Return exactly these fields:',
              ...describeSchema(output.schema),
            ]),
          },
          { role: 'user', content: contextMessage(inputs, start.ref, previous) },
        ],
        tools: [],
        responseFormat: responseFormat(FORMAT_KEY, output.schema),
      })
    }
    const response = addBlock(builder, RESPONSE_KEY, 'response', 'Response', {
      dataMode: 'json',
      data: responseData(formatter.ref, output.schema),
      status: '200',
    })
    return response.id
  }

  if (lastAgent) return lastAgent.block.id
  const answer = addBlock(builder, ANSWER_KEY, 'agent', 'Write answer', {
    messages: [
      {
        role: 'system',
        content: systemPrompt(spec, output.description ?? 'Write the final answer.'),
      },
      { role: 'user', content: contextMessage(inputs, start.ref, previous) },
    ],
    tools: [],
  })
  return answer.id
}

function compileChat(builder: GraphBuilder, input: CompileWorkflowInput): string {
  const { spec } = input
  const chatInputs: SpecInput[] = [
    ...(spec.inputs.some((entry) => entry.key === CHAT_MESSAGE_KEY)
      ? []
      : [{ key: CHAT_MESSAGE_KEY, label: 'Message', type: 'string' as const, required: true }]),
    ...spec.inputs,
    { key: CHAT_CONVERSATION_KEY, label: 'Conversation', type: 'string', required: false },
  ]
  const start = addBlock(builder, START_KEY, 'start_trigger', 'Start', {
    inputFormat: inputFormat(chatInputs),
  })
  const subTools = spec.workflows
    .filter((workflow) => workflow.role === 'sub' && input.subWorkflowIds[workflow.id])
    .map((workflow) => workflowTool(workflow.name, input.subWorkflowIds[workflow.id]))
  const behaviour = spec.steps.map((step) => `- ${step.purpose}`)
  const assistant = addBlock(builder, ASSISTANT_KEY, 'agent', 'Assistant', {
    messages: [
      {
        role: 'system',
        content: systemPrompt(spec, 'Hold the conversation with the user.', [
          ...(behaviour.length > 0 ? ['What you do:', ...behaviour] : []),
          ...subTools.map((tool) => `Call the "${tool.title}" tool when its job is needed.`),
        ]),
      },
      { role: 'user', content: `<${start.ref}.${CHAT_MESSAGE_KEY}>` },
    ],
    tools: [
      ...spec.tools.flatMap((tool) => {
        const stored = blockTool(tool.blockType)
        return stored ? [stored] : []
      }),
      ...subTools,
    ],
    memoryType: 'conversation',
    conversationId: `<${start.ref}.${CHAT_CONVERSATION_KEY}>`,
  })
  return assistant.id
}

/**
 * Builds the complete graph for one spec workflow. Start fields, the step chain, the tools on
 * each Agent, sub-workflow calls, and the terminal come from the spec. Tool parameters and
 * credentials are left for the fill pass.
 *
 * A run-once workflow chains one Agent per step and ends on that Agent (text output) or on a
 * Response block whose JSON body maps the last Agent's structured fields. A chat agent is one
 * Agent with conversation memory, every tool, and each sub-workflow attached as a tool.
 */
export function compileWorkflowSkeleton(input: CompileWorkflowInput): CompiledWorkflow {
  const workflow = input.spec.workflows.find((entry) => entry.id === input.specWorkflowId)
  if (!workflow) throw new Error(`Spec workflow "${input.specWorkflowId}" is not defined`)

  const builder: GraphBuilder = {
    blocks: {},
    order: [],
    blockIds: {},
    ownedValues: {},
    usedNames: new Set(),
    previousBlockIds: input.previousBlockIds ?? {},
  }
  const terminalBlockId =
    input.spec.class === 'chat' && workflow.role === 'main'
      ? compileChat(builder, input)
      : compileRunOnce(builder, input, workflow)

  const edges = builder.order.slice(1).map((target, index) => ({
    id: generateId(),
    source: builder.order[index],
    target,
    sourceHandle: 'source',
    targetHandle: 'target',
    type: 'default',
  }))

  return {
    state: { blocks: builder.blocks, edges, loops: {}, parallels: {}, variables: {} },
    blockIds: builder.blockIds,
    ownedValues: builder.ownedValues,
    terminalBlockId,
  }
}

function toolKey(tool: unknown): string | null {
  if (!tool || typeof tool !== 'object') return null
  const entry = tool as StoredTool
  if (typeof entry.type !== 'string') return null
  return entry.type === 'workflow_input' ? `workflow:${entry.title ?? ''}` : entry.type
}

/**
 * Keeps the compiled tool set while keeping the params a pass filled in. A tool the pass added
 * is dropped, a removed one comes back as compiled, and a workflow tool keeps the compiled
 * workflow id.
 */
function mergeTools(
  compiled: unknown,
  current: unknown
): { tools: StoredTool[]; changed: boolean } {
  const compiledTools = Array.isArray(compiled) ? (compiled as StoredTool[]) : []
  const currentTools = Array.isArray(current) ? (current as StoredTool[]) : []
  const currentByKey = new Map(currentTools.map((tool) => [toolKey(tool), tool]))
  let changed = currentTools.length !== compiledTools.length
  const tools = compiledTools.map((tool) => {
    const existing = currentByKey.get(toolKey(tool))
    if (!existing) {
      changed = true
      return structuredClone(tool)
    }
    if (tool.type !== 'workflow_input') return { ...existing, type: tool.type }
    const workflowId = tool.params?.workflowId ?? ''
    if (existing.params?.workflowId !== workflowId) changed = true
    return { ...existing, params: { ...existing.params, workflowId } }
  })
  return { tools, changed }
}

/**
 * Puts the compiled structure back after a Copilot pass: blocks it added are dropped, blocks it
 * removed or retyped are restored, edges return to the compiled chain, and every value the spec
 * owns is reset. Tool params, credentials, and every other value the pass set are kept.
 * Returns what had to be undone, empty when the pass stayed inside its scope.
 */
export function restoreCompiledStructure(
  compiled: CompiledWorkflow,
  current: WorkflowState
): { state: WorkflowState; reverted: string[] } {
  const reverted: string[] = []
  const blocks: Record<string, BlockState> = {}

  for (const [id, block] of Object.entries(current.blocks)) {
    if (!compiled.state.blocks[id]) reverted.push(`Removed added block "${block.name}"`)
  }

  for (const [id, compiledBlock] of Object.entries(compiled.state.blocks)) {
    const currentBlock = current.blocks[id]
    if (!currentBlock || currentBlock.type !== compiledBlock.type) {
      reverted.push(`Restored block "${compiledBlock.name}"`)
      blocks[id] = structuredClone(compiledBlock)
      continue
    }
    const next = structuredClone(currentBlock)
    next.name = compiledBlock.name
    for (const [subBlockId, value] of Object.entries(compiled.ownedValues[id] ?? {})) {
      const before = next.subBlocks[subBlockId]?.value
      let restored: unknown = structuredClone(value)
      if (subBlockId === 'tools') {
        const merged = mergeTools(value, before)
        restored = merged.tools
        if (merged.changed) reverted.push(`Restored the tools on "${compiledBlock.name}"`)
      } else if (JSON.stringify(before) !== JSON.stringify(value)) {
        reverted.push(`Reset ${subBlockId} on "${compiledBlock.name}"`)
      }
      next.subBlocks[subBlockId] = {
        id: subBlockId,
        type: next.subBlocks[subBlockId]?.type ?? compiledBlock.subBlocks[subBlockId]?.type,
        value: restored as BlockState['subBlocks'][string]['value'],
      }
    }
    blocks[id] = next
  }

  const edgeKey = (edge: { source: string; target: string }) => `${edge.source}->${edge.target}`
  const compiledEdges = new Set(compiled.state.edges.map(edgeKey))
  const currentEdges = new Set(current.edges.map(edgeKey))
  if (
    compiledEdges.size !== currentEdges.size ||
    [...compiledEdges].some((key) => !currentEdges.has(key))
  ) {
    reverted.push('Restored the compiled connections')
  }

  return {
    state: {
      ...current,
      blocks,
      edges: structuredClone(compiled.state.edges),
      loops: {},
      parallels: {},
    },
    reverted,
  }
}
