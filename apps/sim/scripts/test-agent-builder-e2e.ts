import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { generateShortId } from '@sim/utils/id'
import { isRecordLike } from '@sim/utils/object'
import {
  type AgentSpec,
  agentSpecSchema,
  agentTableName,
  deriveMultiStepWorkflows,
  deriveRecordsWorkflows,
  RECORDS_ANY_FILTER_VALUE,
  type RecordsConfig,
  recordListInputs,
  recordListOutput,
  type StageConfig,
  stageWorkflowId,
} from '@/lib/agent-builder/spec'

/**
 * Builds a run-once agent with a sub-workflow, a chat agent, a records agent, and a multi-step
 * wizard end to end against a running app (spec, workflow build, deploy, example tests, UI build
 * and revision, rename, for records every CRUD and AI action endpoint against the agent's own
 * table, and for the wizard each stage run in order on the previous result), then removes them. The build, judge, and UI steps call real models, so
 * the target app needs provider keys and the `agent-builder-spec` flag on for the
 * workspace: run it against staging or a key-equipped local app, never production.
 * Those agents get a fixed spec through the editor's PUT; the `journey` scenario instead starts
 * from a thin brief and goes through the clarify chat, the requirements gate, a cut-off build
 * and its retry, test runs with the schedule off, the schedule toggle, and the scheduled screen.
 * It asserts on stored state (checklist items, 409 bodies, build status, block types), never on
 * the model's wording.
 */
const logger = createLogger('AgentBuilderE2E')
const STEP_TIMEOUT_MS = 20 * 60 * 1000

function requiredEnvironment(name: string): string {
  const value = process.env[name]
  assert(value, `${name} must be explicitly provided`)
  return value
}

const baseUrl = new URL(requiredEnvironment('AGENT_BUILDER_E2E_BASE_URL'))
const cookie = requiredEnvironment('AGENT_BUILDER_E2E_COOKIE')
const workspaceId = requiredEnvironment('AGENT_BUILDER_E2E_WORKSPACE_ID')
/** `records`, `run-once-chat`, `test-cases`, `multi-step`, or `journey` runs one scenario; unset runs all. */
const scenario = process.env.AGENT_BUILDER_E2E_SCENARIO ?? 'all'
assert(
  ['all', 'records', 'run-once-chat', 'test-cases', 'multi-step', 'journey', 'briefs'].includes(
    scenario
  ),
  'AGENT_BUILDER_E2E_SCENARIO must be records, run-once-chat, test-cases, multi-step, journey, briefs, or unset'
)
assert(
  ['localhost', '127.0.0.1', '::1', 'test-v1-agent.thearena.ai'].includes(baseUrl.hostname) ||
    baseUrl.hostname.includes('staging'),
  'AGENT_BUILDER_E2E_BASE_URL must be a loopback, staging, or the agent test host'
)

interface Check {
  name: string
  status: 'passed' | 'failed'
  durationMs: number
  error?: string
}

interface BuiltAgent {
  id: string
  name: string
  spec: AgentSpec
}

const checks: Check[] = []
const createdAgentIds: string[] = []
const briefRecords: Array<Record<string, unknown>> = []
const startedAt = new Date().toISOString()
let requestCount = 0

const SHARED_NAME = `E2E agent ${generateShortId()}`

const RUN_ONCE_SPEC: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: SHARED_NAME,
  goal: 'Score how well a company fits a B2B analytics product and explain the verdict',
  successCriteria: 'A 0-100 score and a one-sentence verdict for every company',
  primaryUser: 'Sales development representative',
  nonGoals: ['Contacting the company'],
  inputs: [
    {
      key: 'company',
      label: 'Company',
      type: 'string',
      required: true,
      example: 'A 200-person logistics firm that tracks shipments in spreadsheets',
    },
  ],
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
      required: ['score', 'verdict'],
      properties: {
        score: { type: 'number', description: 'Fit from 0 to 100' },
        verdict: { type: 'string', description: 'One sentence explaining the score' },
      },
    },
  },
  steps: [
    { id: 'score', purpose: 'Score the company fit', toolIds: [], callsWorkflow: 'scorer' },
    { id: 'rate', purpose: 'Rate the fit from 0 to 100 with a reason', toolIds: [] },
    { id: 'summarize', purpose: 'Write the verdict from the score', toolIds: [] },
  ],
  tools: [],
  guardrails: {
    mustAlways: ['Explain the score'],
    mustNever: ['Invent facts'],
    autonomy: 'suggest',
  },
  ui: { interaction: 'run-once', result: 'summary' },
  examples: [
    {
      input: { company: 'A 200-person logistics firm that tracks shipments in spreadsheets' },
      expectation: 'A score from 0 to 100 and a one-sentence verdict about analytics fit',
    },
  ],
  workflows: [
    {
      id: 'main',
      role: 'main',
      name: 'Fit scoring',
      purpose: 'Score a company and write the verdict',
      stepIds: ['score', 'summarize'],
    },
    {
      id: 'scorer',
      role: 'sub',
      name: 'Scorer',
      purpose: 'Rate one company',
      stepIds: ['rate'],
      inputs: [{ key: 'company', label: 'Company', type: 'string', required: true }],
      output: {
        kind: 'structured',
        schema: {
          type: 'object',
          required: ['score', 'reason'],
          properties: { score: { type: 'number' }, reason: { type: 'string' } },
        },
      },
    },
  ],
}

const CHAT_SPEC: AgentSpec = {
  version: 1,
  class: 'chat',
  name: SHARED_NAME,
  goal: 'Answer questions about resetting a password in a web app',
  successCriteria: 'Clear numbered reset steps in one reply',
  primaryUser: 'End user locked out of their account',
  nonGoals: ['Changing account data'],
  inputs: [{ key: 'message', label: 'Message', type: 'string', required: true }],
  output: { kind: 'stream' },
  steps: [{ id: 'answer', purpose: 'Answer the question', toolIds: [] }],
  tools: [],
  guardrails: { mustAlways: [], mustNever: ['Ask for the password'], autonomy: 'suggest' },
  ui: { interaction: 'chat', result: 'prose' },
  examples: [
    {
      input: { message: 'How do I reset my password?' },
      expectation: 'Steps to reset a password that never ask for the current password',
    },
  ],
  workflows: [
    { id: 'main', role: 'main', name: 'Support', purpose: 'Answer', stepIds: ['answer'] },
  ],
}

const RECORDS_CONFIG: RecordsConfig = {
  entity: { singular: 'Lead', plural: 'Leads' },
  fields: [
    {
      key: 'name',
      label: 'Name',
      type: 'string',
      required: true,
      editable: true,
      showInList: true,
      searchable: true,
    },
    {
      key: 'stage',
      label: 'Stage',
      type: 'select',
      options: ['New', 'Qualified', 'Won'],
      required: false,
      editable: true,
      showInList: true,
      searchable: false,
    },
    {
      key: 'value',
      label: 'Deal value',
      type: 'currency',
      required: false,
      editable: true,
      showInList: true,
      searchable: false,
    },
    {
      key: 'hot',
      label: 'Hot',
      type: 'boolean',
      required: false,
      editable: true,
      showInList: false,
      searchable: false,
    },
    {
      key: 'score',
      label: 'Score',
      type: 'number',
      required: false,
      editable: true,
      showInList: true,
      searchable: false,
    },
  ],
  operations: ['list', 'create', 'read', 'update', 'delete'],
  actions: [
    {
      id: 'score',
      label: 'Score lead',
      purpose: 'Rate how likely the lead is to buy',
      stepIds: ['score_lead'],
      writes: ['score'],
    },
  ],
  defaultSort: { field: 'name', direction: 'asc' },
  filters: ['stage', 'hot'],
}

const RECORDS_SPEC: AgentSpec = {
  version: 1,
  class: 'records',
  name: `E2ERecords${Date.now().toString(36)}`,
  goal: 'Track sales leads and score how likely each one is to buy',
  successCriteria: 'Every lead can be created, found, edited, scored, and deleted',
  primaryUser: 'Sales representative',
  nonGoals: ['Contacting the lead'],
  inputs: recordListInputs(RECORDS_CONFIG),
  output: recordListOutput(RECORDS_CONFIG),
  steps: [
    {
      id: 'score_lead',
      purpose: 'Rate from 0 to 100 how likely the lead is to buy from its stage, value, and heat',
      toolIds: [],
    },
  ],
  tools: [],
  guardrails: { mustAlways: [], mustNever: ['Invent facts'], autonomy: 'act-low-risk' },
  ui: { interaction: 'records', result: 'table' },
  examples: [],
  workflows: deriveRecordsWorkflows(RECORDS_CONFIG),
  records: RECORDS_CONFIG,
}

const PUBLIC_ARTICLE_URL = 'https://en.wikipedia.org/wiki/Large_language_model'
const MISSING_ARTICLE_URL = `https://en.wikipedia.org/wiki/E2E_missing_${generateShortId()}`

const LINK_SPEC: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: `E2E link agent ${generateShortId()}`,
  goal: 'Write a one-sentence description of the web page at a link',
  successCriteria: 'One sentence that names the page subject',
  primaryUser: 'Editor',
  nonGoals: [],
  inputs: [
    { key: 'articleUrl', label: 'Article link', type: 'string', required: true, format: 'url' },
  ],
  output: { kind: 'text' },
  steps: [{ id: 'describe', purpose: 'Describe the page at the link', toolIds: [] }],
  tools: [],
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
  ui: { interaction: 'run-once', result: 'prose' },
  examples: [
    { input: { articleUrl: null }, expectation: 'One sentence about the page at the link' },
  ],
  workflows: [
    { id: 'main', role: 'main', name: 'Describe', purpose: 'Describe', stepIds: ['describe'] },
  ],
}

const WIZARD_STAGES: StageConfig[] = [
  {
    id: 'outline',
    title: 'Outline',
    purpose: 'Draft a three-point outline for a short blog post',
    inputs: [
      {
        key: 'topic',
        label: 'Topic',
        type: 'string',
        required: true,
        example: 'Why small teams should automate their weekly reports',
      },
    ],
    output: {
      kind: 'structured',
      schema: {
        type: 'object',
        required: ['outline'],
        properties: { outline: { type: 'string', description: 'Three numbered points' } },
      },
    },
    stepIds: ['outline_post'],
  },
  {
    id: 'draft',
    title: 'Draft',
    purpose: 'Write the post from the reviewed outline',
    inputs: [{ key: 'tone', label: 'Tone', type: 'string', required: true, example: 'Friendly' }],
    output: {
      kind: 'structured',
      schema: {
        type: 'object',
        required: ['draft'],
        properties: { draft: { type: 'string', description: 'The post, under 200 words' } },
      },
    },
    stepIds: ['draft_post'],
  },
]

const WIZARD_TOPIC = 'Why small teams should automate their weekly reports'

const WIZARD_SPEC: AgentSpec = {
  version: 1,
  class: 'multi-step',
  name: `E2E wizard ${generateShortId()}`,
  goal: 'Outline a short blog post, let the user review it, then write the post',
  successCriteria: 'An outline the user approves, then a post that follows it',
  primaryUser: 'Marketing writer',
  nonGoals: ['Publishing the post'],
  inputs: WIZARD_STAGES[0].inputs,
  output: WIZARD_STAGES[0].output,
  steps: [
    { id: 'outline_post', purpose: 'Write a three-point outline for the topic', toolIds: [] },
    { id: 'draft_post', purpose: 'Write the post from the outline in the tone', toolIds: [] },
  ],
  tools: [],
  guardrails: { mustAlways: [], mustNever: ['Invent statistics'], autonomy: 'suggest' },
  ui: { interaction: 'wizard', result: 'summary' },
  examples: [
    {
      input: { topic: WIZARD_TOPIC },
      expectation: 'A numbered outline of about three points about automating weekly reports',
    },
  ],
  workflows: deriveMultiStepWorkflows(WIZARD_STAGES),
  stages: WIZARD_STAGES,
}

async function check(name: string, run: () => Promise<unknown>) {
  const started = performance.now()
  try {
    await run()
    checks.push({ name, status: 'passed', durationMs: Math.round(performance.now() - started) })
    logger.info(`PASS ${name}`)
  } catch (error) {
    checks.push({
      name,
      status: 'failed',
      durationMs: Math.round(performance.now() - started),
      error: getErrorMessage(error),
    })
    throw error
  }
}

function record(value: unknown): Record<string, unknown> {
  assert(isRecordLike(value), 'Expected a JSON object')
  return value
}

async function request(
  path: string,
  options: { method?: string; body?: unknown; expected?: number } = {}
): Promise<Record<string, unknown>> {
  requestCount++
  // boundary-raw-fetch: the e2e harness calls the running app across its real HTTP boundary
  const response = await fetch(new URL(path, baseUrl), {
    method: options.method ?? 'GET',
    headers: {
      cookie,
      origin: baseUrl.origin,
      accept: 'application/json',
      ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(STEP_TIMEOUT_MS),
  })
  const text = await response.text()
  const expected = options.expected ?? 200
  assert.equal(
    response.status,
    expected,
    `${options.method ?? 'GET'} ${path} returned ${response.status}: ${text.slice(0, 500)}`
  )
  return text ? record(JSON.parse(text)) : {}
}

function agentPath(agentId: string, suffix = '') {
  return `/api/agent-builder/${agentId}${suffix}`
}

async function createAgent(spec: AgentSpec): Promise<BuiltAgent> {
  const created = await request('/api/agent-builder', {
    method: 'POST',
    body: { workspaceId, agentName: spec.name, goals: spec.goal },
    expected: 201,
  })
  const id = String(record(created.agent).id)
  createdAgentIds.push(id)
  const saved = await request(agentPath(id, '/spec'), {
    method: 'PUT',
    body: { workspaceId, spec, expectedRevision: 0 },
  })
  assert.equal(saved.revision, 1)
  assert.equal(typeof saved.prdMarkdown, 'string', 'The saved spec renders a PRD')
  return { id, name: spec.name, spec }
}

async function listWorkspaceWorkflows() {
  const listed = await request(`/api/workflows?workspaceId=${workspaceId}`)
  assert(Array.isArray(listed.data))
  return listed.data.map(record)
}

async function listWorkspaceFolders() {
  const listed = await request(`/api/folders?workspaceId=${workspaceId}&resourceType=workflow`)
  assert(Array.isArray(listed.folders))
  return listed.folders.map(record)
}

/** The agent's workflows, asserted to sit together in one root folder. */
async function agentFolderOf(agent: BuiltAgent): Promise<string> {
  const stored = record((await request(agentPath(agent.id, `?workspaceId=${workspaceId}`))).agent)
  const mainId = String(stored.workflowId)
  const workflows = await listWorkspaceWorkflows()
  const main = workflows.find((item) => item.id === mainId)
  assert(main, 'The main workflow is listed in the workspace')
  const folderId = main.folderId
  assert(typeof folderId === 'string', 'The main workflow sits in a folder')
  const folder = (await listWorkspaceFolders()).find((item) => item.id === folderId)
  assert(folder, 'The agent folder is listed')
  assert.equal(folder.parentId, null, 'The agent folder sits at the root')
  assert(String(folder.name).startsWith(agent.name), 'The folder carries the agent name')
  const inFolder = workflows.filter((item) => item.folderId === folderId)
  assert.equal(
    inFolder.length,
    agent.spec.workflows.length,
    'The folder holds exactly the agent workflows'
  )
  for (const entry of agent.spec.workflows) {
    const expected = entry.role === 'main' ? agent.name : `${agent.name} - ${entry.name}`
    assert(
      inFolder.some((item) => item.name === expected),
      `The folder holds the "${expected}" workflow`
    )
  }
  return folderId
}

async function buildAndDeploy(agent: BuiltAgent) {
  const built = await request(agentPath(agent.id, '/workflow'), {
    method: 'POST',
    body: { workspaceId },
  })
  assert.equal(typeof built.workflowId, 'string')
  const deployed = await request(agentPath(agent.id, '/deploy-and-test'), {
    method: 'POST',
    body: { workspaceId, regenerate: true },
  })
  const status = Number(deployed.executeStatus)
  assert(
    status >= 200 && status < 300,
    `The deployed run returned ${status}: ${String(deployed.responseBody ?? '').slice(0, 800)}`
  )
  assert.deepEqual(deployed.outputIssues ?? [], [], 'The run output matches the spec')
  assert(Array.isArray(deployed.linkedWorkflows))
  const subCount = agent.spec.workflows.filter((entry) => entry.role === 'sub').length
  assert.equal(deployed.linkedWorkflows.length, subCount, 'Every sub-workflow is deployed')
  for (const linked of deployed.linkedWorkflows.map(record)) {
    assert.equal(linked.error, null, `Sub-workflow "${linked.workflowName}" deployed`)
  }
}

async function runExamples(agent: BuiltAgent) {
  const tested = await request(agentPath(agent.id, '/test-cases'), {
    method: 'POST',
    body: { workspaceId },
  })
  assert(Array.isArray(tested.testCases))
  const authored = tested.testCases.map(record).filter((item) => item.source === 'example')
  assert.equal(authored.length, agent.spec.examples.length, 'Every spec example ran')
  for (const item of authored) {
    assert.equal(item.verdict, 'pass', `Example "${item.title}" failed: ${item.reason}`)
  }
  if (agent.spec.class === 'multi-step') {
    assert(Array.isArray(tested.laterStages), 'Later stages ran after the first stage passed')
    assert.equal(
      tested.laterStages.length,
      (agent.spec.stages?.length ?? 1) - 1,
      'Every later stage ran once'
    )
    for (const stage of tested.laterStages.map(record)) {
      assert.equal(stage.verdict, 'pass', `Stage "${stage.title}" failed: ${stage.reason}`)
    }
  }
}

async function buildAndReviseUi(agent: BuiltAgent, message: string, tiers: string[]) {
  const compiled = record(
    (await request(agentPath(agent.id, '/ui/compile'), { method: 'POST', body: { workspaceId } }))
      .result
  )
  assert.equal(compiled.version, 1, 'The first UI build saves version 1')
  const revised = await request(agentPath(agent.id, '/ui/revise'), {
    method: 'POST',
    body: { workspaceId, message, baseVersion: 1 },
  })
  assert(tiers.includes(String(revised.tier)), `Unexpected revision tier ${revised.tier}`)
  const revisedResult = record(revised.result)
  assert.equal(revisedResult.version, 2, 'The revision saves version 2')
  if (message.includes('Add lead')) {
    assert(
      JSON.stringify(revisedResult.spec).includes('Add lead'),
      'The revised screen uses the requested label'
    )
  }
  await request(agentPath(agent.id, '/ui/revise'), {
    method: 'POST',
    body: { workspaceId, message, baseVersion: 1 },
    expected: 409,
  })
  const restored = record(
    (
      await request(agentPath(agent.id, '/ui/versions'), {
        method: 'POST',
        body: { workspaceId, version: 1 },
      })
    ).result
  )
  assert.equal(restored.version, 3, 'Restoring saves a new version')
  assert.deepEqual(restored.slots, compiled.slots, 'Restoring brings back version 1')
  const listed = await request(agentPath(agent.id, `/ui/versions?workspaceId=${workspaceId}`))
  assert(Array.isArray(listed.versions))
  const versions = listed.versions.map(record)
  assert.deepEqual(versions.map((item) => item.version).sort(), [1, 2, 3])
  assert.equal(versions.find((item) => item.version === 3)?.tier, 'restore')
  return compiled
}

/** The deployed endpoint of every spec workflow, as the agent app loads them. */
async function appEndpointsOf(agent: BuiltAgent) {
  const stored = record((await request(agentPath(agent.id, `?workspaceId=${workspaceId}`))).agent)
  assert(Array.isArray(stored.appEndpoints), 'The agent lists its app endpoints')
  assert.equal(stored.appRunPath ?? 'server', 'server', 'The app runs through the server')
  const entries = stored.appEndpoints.map(record)
  const payload = JSON.stringify(stored)
  assert(
    !/X-API-Key:\s+(?!<API_KEY>)\S+/i.test(payload),
    'The agent response does not include the workspace API key'
  )
  for (const entry of entries) {
    assert.equal(entry.curlCommand, undefined, 'The app endpoint does not include a curl command')
  }
  return { names: entries.map((entry) => String(entry.name)) }
}

async function callEndpoint(agentId: string, endpointName: string, input: Record<string, unknown>) {
  requestCount++
  const url = new URL(`/api/agent-builder/${agentId}/run`, baseUrl)
  url.searchParams.set('workspaceId', workspaceId)
  url.searchParams.set('endpoint', endpointName)
  // boundary-raw-fetch: the e2e harness runs the deployed workflow through the signed-in app route
  const response = await fetch(url, {
    method: 'POST',
    headers: { cookie, origin: baseUrl.origin, 'content-type': 'application/json' },
    body: JSON.stringify({ input }),
    signal: AbortSignal.timeout(STEP_TIMEOUT_MS),
  })
  const text = await response.text()
  assert(response.ok, `${endpointName} returned ${response.status}: ${text.slice(0, 500)}`)
  assert(
    !/X-API-Key:\s+(?!<API_KEY>)\S+/i.test(text),
    'The run response does not include the API key'
  )
  return record(JSON.parse(text))
}

/** Drives every records endpoint against the agent's live table, as the screen would. */
async function exerciseRecords(agent: BuiltAgent) {
  const { names } = await appEndpointsOf(agent)
  assert.equal(names[0], 'records_list', 'The list workflow is the default endpoint')
  assert.deepEqual(
    [...names].sort(),
    agent.spec.workflows.map((entry) => entry.id).sort(),
    'Every records workflow has an endpoint'
  )
  const call = (name: string, input: Record<string, unknown>) => {
    assert(names.includes(name), `No endpoint for ${name}`)
    return callEndpoint(agent.id, name, input)
  }
  const listIds = async (input: Record<string, unknown>) => {
    const listed = await call('records_list', input)
    assert(Array.isArray(listed.rows), 'The list returns rows')
    return listed.rows.map((row) => String(record(row).id))
  }

  const created = record(
    (
      await call('records_create', {
        name: 'Acme Logistics',
        stage: 'New',
        value: '1200',
        hot: 'true',
      })
    ).row
  )
  const id = String(created.id)
  assert(id && id !== 'undefined', 'The created record has an id')
  assert.equal(created.name, 'Acme Logistics', 'The record comes back flattened')
  assert.equal(created.value, 1200, 'A form string becomes a currency number')
  assert.equal(created.hot, true, 'A form string becomes a boolean')
  const other = String(
    record((await call('records_create', { name: 'Birch Retail', stage: 'Won', value: 300 })).row)
      .id
  )

  assert((await listIds({})).includes(id), 'The list shows the new record')
  const searched = await listIds({ search: 'acme' })
  assert(searched.includes(id) && !searched.includes(other), 'Search matches case-insensitively')
  assert(!(await listIds({ stage: 'Won' })).includes(id), 'A select filter narrows the list')
  const all = await listIds({ stage: RECORDS_ANY_FILTER_VALUE, hot: 'true' })
  assert(all.includes(id) && !all.includes(other), 'The All option skips its filter')

  const updated = record((await call('records_update', { id, stage: 'Won' })).row)
  assert.equal(updated.stage, 'Won', 'The update writes the sent field')
  assert.equal(updated.name, 'Acme Logistics', 'The update keeps fields it was not sent')
  assert.equal(record((await call('records_read', { id })).row).stage, 'Won')

  const scored = record((await call('action_score', { id })).row)
  assert.equal(typeof scored.score, 'number', 'The AI action writes its field')
  assert.equal(scored.name, 'Acme Logistics', 'The AI action keeps the other fields')

  assert.equal((await call('records_delete', { id })).deleted, true)
  await call('records_delete', { id: other })
  const left = await listIds({})
  assert(!left.includes(id) && !left.includes(other), 'Deleted records leave the list')
}

function runEndpointNames(value: unknown, names: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) runEndpointNames(item, names)
  } else if (isRecordLike(value)) {
    if (value.action === 'runEndpoint' && isRecordLike(value.params)) {
      const endpoint = value.params.endpoint
      if (typeof endpoint === 'string') names.add(endpoint)
    }
    for (const item of Object.values(value)) runEndpointNames(item, names)
  }
  return names
}

async function checkRecordsScreen(agent: BuiltAgent, compiled: Record<string, unknown>) {
  const elements = record(record(compiled.spec).elements)
  const table = Object.values(elements)
    .map(record)
    .find((element) => element.type === 'data_table_sortable')
  assert(table, 'The records screen has a table')
  const rowActions = record(table.props).row_actions
  assert(Array.isArray(rowActions))
  assert(
    rowActions.map(record).some((action) => action.id === 'action_score'),
    'The AI action is a row button'
  )
  const { names } = await appEndpointsOf(agent)
  for (const endpoint of runEndpointNames(elements)) {
    assert(names.includes(endpoint), `The screen calls "${endpoint}", which is deployed`)
  }
}

async function renameAgent(agent: BuiltAgent, folderId: string) {
  const renamed = `${agent.name} renamed`
  await request(agentPath(agent.id), {
    method: 'PATCH',
    body: { workspaceId, agentName: renamed, goals: agent.spec.goal },
  })
  const spec = await request(agentPath(agent.id, `/spec?workspaceId=${workspaceId}`))
  assert.equal(record(spec.spec).name, renamed, 'The spec follows the agent name')
  const folder = (await listWorkspaceFolders()).find((item) => item.id === folderId)
  assert(String(folder?.name).startsWith(renamed), 'The folder follows the agent name')
  const workflows = (await listWorkspaceWorkflows()).filter((item) => item.folderId === folderId)
  assert(
    workflows.some((item) => item.name === renamed),
    'The main workflow follows the agent name'
  )
}

/** Agent tables are named after their agent and outlive it, so remove them by name. */
async function removeAgentTables() {
  const listed = record((await request(`/api/table?workspaceId=${workspaceId}`)).data)
  assert(Array.isArray(listed.tables))
  for (const table of listed.tables.map(record)) {
    if (String(table.name).startsWith(RECORDS_SPEC.name)) {
      await request(`/api/table/${table.id}?workspaceId=${workspaceId}`, { method: 'DELETE' })
    }
  }
}

async function cleanup() {
  const folderIds = new Set<string>()
  for (const agentId of createdAgentIds) {
    const stored = await request(agentPath(agentId, `?workspaceId=${workspaceId}`)).catch(
      () => null
    )
    const mainId = stored ? record(stored.agent).workflowId : null
    const workflows = await listWorkspaceWorkflows()
    const folderId = workflows.find((item) => item.id === mainId)?.folderId
    if (typeof folderId === 'string') {
      folderIds.add(folderId)
      for (const item of workflows.filter((entry) => entry.folderId === folderId)) {
        await request(`/api/workflows/${item.id}`, { method: 'DELETE' })
      }
    }
    await request(agentPath(agentId, `?workspaceId=${workspaceId}`), { method: 'DELETE' })
  }
  for (const folderId of folderIds) {
    await request(`/api/folders/${folderId}?resourceType=workflow`, { method: 'DELETE' })
  }
  await removeAgentTables()
}

async function run() {
  if (scenario === 'all' || scenario === 'run-once-chat') await runRunOnceAndChat()
  if (scenario === 'all' || scenario === 'records') await runRecords()
  if (scenario === 'all' || scenario === 'test-cases') await runLinkTestCases()
  if (scenario === 'all' || scenario === 'multi-step') await runMultiStep()
  if (scenario === 'all' || scenario === 'journey') await runJourney()
  if (scenario === 'all' || scenario === 'briefs') await runBriefs()
}

const BRIEFS = [
  {
    name: 'SEO audit',
    goal: 'Audit a website for SEO issues and return a prioritized fix list',
    examples:
      'Example runs: 1) url = https://www.wikipedia.org 2) url = https://developer.mozilla.org',
  },
  {
    name: 'Weekly SEO report',
    goal: 'Write a weekly SEO report from search performance numbers',
    examples:
      'Example runs: 1) clicks = 1240, impressions = 38200, average position = 12.4 2) clicks = 980, impressions = 35110, average position = 13.1',
  },
  {
    name: 'AEO gaps',
    goal: 'Find answer-engine gaps in an article and list missing questions',
    examples:
      'Example runs: 1) article = https://en.wikipedia.org/wiki/Search_engine_optimization 2) article = https://en.wikipedia.org/wiki/Answer_engine',
  },
  {
    name: 'Content draft',
    goal: 'Draft a blog post from a brief, audience, and target keyword',
    examples:
      'Example runs: 1) keyword = technical seo checklist, audience = in-house marketers, brief = explain a first technical audit 2) keyword = content refresh, audience = editors, brief = when to update an old post',
  },
  {
    name: 'Campaign dashboard',
    goal: 'Show campaign spend, clicks, and conversions as a dashboard',
    examples:
      'Example runs: 1) spend = 4200, clicks = 1800, conversions = 64 2) spend = 5100, clicks = 2100, conversions = 71',
  },
  {
    name: 'Competitor comparison',
    goal: 'Compare two competitor pages and list content and offer differences',
    examples:
      'Example runs: 1) page A = https://www.apple.com, page B = https://www.microsoft.com 2) page A = https://www.ibm.com, page B = https://www.oracle.com',
  },
  {
    name: 'Content calendar',
    goal: 'Build a content calendar of titles, dates, and channels',
    examples:
      'Example runs: 1) theme = product education, weeks = 4 2) theme = customer stories, weeks = 2',
  },
  {
    name: 'Client intake',
    goal: 'Collect a new client brief and return a structured intake summary',
    examples:
      'Example runs: 1) client = Northwind Traders, goal = launch a new analytics product 2) client = Contoso, goal = refresh the company blog',
  },
  {
    name: 'Invoice extraction',
    goal: 'Extract vendor, date, and total from an invoice',
    examples:
      'Example runs: 1) invoice text = Vendor: Northwind Traders\\nDate: 2026-03-12\\nTotal: 1840.00 2) invoice text = Vendor: Contoso\\nDate: 2026-04-02\\nTotal: 960.50',
  },
  {
    name: 'HR policy assistant',
    goal: 'Answer employee questions about the company HR policy',
    examples:
      'Example runs: 1) policy = Employees receive 18 days of paid leave each year. 2) question = How many paid leave days do employees get?',
  },
  {
    name: 'Support ticket tracker',
    goal: 'Track support tickets with status, owner, and priority',
    examples:
      'Example runs: 1) title = Cannot sign in, owner = Priya, priority = high 2) title = Invoice PDF missing, owner = Luis, priority = medium',
  },
  {
    name: 'Employee onboarding',
    goal: 'Walk a new hire through onboarding steps one stage at a time',
    examples:
      'Example runs: 1) hire = Anika Shah, start date = 2026-05-04 2) hire = Mateo Ruiz, start date = 2026-05-18',
  },
  {
    name: 'Daily stock alert',
    goal: 'Check stock every morning and flag items below the reorder point',
    examples:
      'Example runs: 1) item = printer paper, on hand = 4, reorder point = 10 2) item = toner, on hand = 12, reorder point = 6. Run every day at 08:00 Asia/Kolkata and email the alert to ops@thearena.ai.',
  },
] as const

const INVENTED_VALUE = /example\.com|lorem ipsum|sample article|placeholder\.com/i
const BRIEF_URLS = ['https://www.wikipedia.org', 'https://developer.mozilla.org'] as const

function briefExampleValue(
  input: Record<string, unknown>,
  index: number,
  briefName: string
): unknown {
  const key = String(input.key ?? '')
  const format = typeof input.format === 'string' ? input.format : ''
  const type = typeof input.type === 'string' ? input.type : 'string'
  if (type === 'files') return null
  if (type === 'number') return index === 0 ? 12 : 24
  if (type === 'boolean') return true
  if (format === 'url' || /\b(url|link|website|page)s?\b/i.test(key)) return BRIEF_URLS[index]
  if (format === 'verbatim' || type === 'object' || type === 'array') {
    return index === 0
      ? `${briefName}: Northwind Traders asked for a review of their public site.`
      : `${briefName}: Contoso asked for a refresh of the company blog.`
  }
  if (format === 'identifier') return index === 0 ? 'technical seo checklist' : 'content refresh'
  return index === 0 ? 'Quick' : 'Comprehensive'
}

async function saveBriefExamples(agentId: string, briefName: string) {
  const chat = await request(agentPath(agentId, `/chat?workspaceId=${workspaceId}`))
  const requirements = isRecordLike(chat.requirements) ? chat.requirements : null
  const inputs = Array.isArray(requirements?.inputs) ? requirements.inputs.map(record) : []
  if (inputs.length === 0) {
    logger.info('Brief examples were not saved', {
      brief: briefName,
      reason: 'The checklist has no inputs yet',
    })
    return
  }
  const examples = [0, 1].map((index) => ({
    input: Object.fromEntries(
      inputs.map((input) => [String(input.key), briefExampleValue(input, index, briefName)])
    ),
    expectation: `${briefName} returns a usable result for this run.`,
  }))
  await request(agentPath(agentId, '/requirements'), {
    method: 'PUT',
    body: { workspaceId, examples },
  })
}

async function writeBriefReport() {
  if (!process.env.AGENT_BUILDER_REPORT_PATH) return
  const report = {
    startedAt,
    completedAt: new Date().toISOString(),
    status: process.exitCode ? 'failed' : 'running',
    transport: `Real HTTP against ${baseUrl.origin} with real model providers`,
    requestCount,
    checks,
    briefs: briefRecords,
  }
  await writeFile(process.env.AGENT_BUILDER_REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`)
}

async function runBriefs() {
  const fromName = process.env.AGENT_BUILDER_E2E_BRIEF_FROM
  const onlyName = process.env.AGENT_BUILDER_E2E_BRIEF_ONLY
  const startAt = fromName ? BRIEFS.findIndex((brief) => brief.name === fromName) : 0
  assert(startAt >= 0, `Unknown brief ${fromName}`)
  for (const brief of BRIEFS.slice(startAt)) {
    if (onlyName && brief.name !== onlyName) continue
    await check(`records the ${brief.name} brief`, async () => {
      const created = await request('/api/agent-builder', {
        method: 'POST',
        body: { workspaceId, agentName: `${brief.name} ${generateShortId()}`, goals: brief.goal },
        expected: 201,
      })
      const id = String(record(created.agent).id)
      createdAgentIds.push(id)
      const questions: string[] = []
      for (let turnIndex = 0; turnIndex < 8; turnIndex++) {
        const turn = await chatTurn(
          id,
          turnIndex === 0 ? undefined : 'Use the proposed defaults and continue.'
        )
        const asked =
          typeof turn.text === 'string'
            ? turn.text
            : typeof turn.message === 'string'
              ? turn.message
              : ''
        if (asked.trim()) questions.push(asked)
        if (turn.readyForPrd === true) break
      }
      try {
        await saveBriefExamples(id, brief.name).catch((error) => {
          logger.info('Brief examples were not saved', {
            brief: brief.name,
            error: getErrorMessage(error),
          })
        })
        await request(agentPath(id, '/prd'), {
          method: 'POST',
          body: { workspaceId, acceptDefaults: true },
        })
      } catch (error) {
        logger.info('Brief PRD was not generated yet', {
          brief: brief.name,
          error: getErrorMessage(error),
        })
      }
      let runResult: unknown = null
      try {
        await request(agentPath(id, `/tools?workspaceId=${workspaceId}`))
        try {
          await request(agentPath(id, '/workflow'), {
            method: 'POST',
            body: { workspaceId },
          })
        } catch (error) {
          logger.info('Brief workflow request ended before the build settled', {
            brief: brief.name,
            error: getErrorMessage(error),
          })
        }
        await waitForBuildToSettle(id)
        const deployed = await request(agentPath(id, '/deploy-and-test'), {
          method: 'POST',
          body: { workspaceId, regenerate: true },
        })
        runResult = {
          executeStatus: deployed.executeStatus ?? null,
          skipReason: deployed.skipReason ?? null,
          error: deployed.error ?? null,
        }
        await request(agentPath(id, '/ui/compile'), {
          method: 'POST',
          body: { workspaceId },
        }).catch((error) => {
          logger.info('Brief UI was not compiled', {
            brief: brief.name,
            error: getErrorMessage(error),
          })
        })
      } catch (error) {
        runResult = { error: getErrorMessage(error) }
        logger.info('Brief run path did not finish', {
          brief: brief.name,
          error: getErrorMessage(error),
        })
      }
      const detail = await agentDetail(id)
      const specReply = await request(agentPath(id, `/spec?workspaceId=${workspaceId}`)).catch(
        () => null
      )
      const spec = specReply?.spec ? record(specReply.spec) : null
      const examples = Array.isArray(spec?.examples) ? spec.examples.map(record) : []
      const heldValues = examples.flatMap((example) =>
        isRecordLike(example.input) ? [example.input] : []
      )
      const invented = heldValues.filter((input) => INVENTED_VALUE.test(JSON.stringify(input)))
      const path = spec ? 'spec' : detail.prdPath ? 'legacy' : 'undecided'
      const entry = {
        brief: brief.name,
        agentId: id,
        path,
        expectedPath: process.env.AGENT_BUILDER_E2E_PATH ?? null,
        class: spec?.class ?? null,
        questions,
        heldValues,
        inventedValues: invented,
        runResult: runResult ?? detail.deployResult ?? null,
        screenshot: null,
        status: detail.status,
      }
      briefRecords.push(entry)
      logger.info('Brief baseline', {
        brief: brief.name,
        agentId: id,
        path,
        class: entry.class,
        questions: questions.length,
      })
      await writeBriefReport()
    })
  }
}

/** One clarify turn over the real SSE stream; returns the `done` event. */
async function chatTurn(agentId: string, message?: string): Promise<Record<string, unknown>> {
  requestCount++
  // boundary-raw-fetch: the clarify chat replies over a server-sent event stream
  const response = await fetch(new URL(agentPath(agentId, '/chat'), baseUrl), {
    method: 'POST',
    headers: {
      cookie,
      origin: baseUrl.origin,
      accept: 'text/event-stream',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ workspaceId, ...(message ? { message } : {}) }),
    signal: AbortSignal.timeout(STEP_TIMEOUT_MS),
  })
  assert.equal(response.status, 200, `POST chat returned ${response.status}`)
  const events = (await response.text())
    .split('\n\n')
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.startsWith('data:'))
    .map((chunk) => record(JSON.parse(chunk.slice(5).trim())))
  const failure = events.find((event) => event.type === 'error')
  assert(!failure, `The clarify turn failed: ${String(failure?.message)}`)
  const done = events.find((event) => event.type === 'done')
  assert(done, 'The clarify turn finished')
  return done
}

async function agentDetail(agentId: string) {
  return record((await request(agentPath(agentId, `?workspaceId=${workspaceId}`))).agent)
}

async function waitForBuildToSettle(agentId: string): Promise<string> {
  const deadline = Date.now() + STEP_TIMEOUT_MS
  while (Date.now() < deadline) {
    const status = (await agentDetail(agentId)).buildStatus
    if (status !== 'building') return String(status)
    await sleep(5000)
  }
  throw new Error('The build did not settle before the timeout')
}

async function workflowBlockTypes(workflowId: string): Promise<string[]> {
  const loaded = record((await request(`/api/workflows/${workflowId}`)).data)
  const blocks = record(record(loaded.state).blocks)
  return Object.values(blocks).map((block) => String(record(block).type))
}

const NEVER_DEFAULTED_IDS = [
  'agent_class',
  'outcome',
  'cadence',
  'timezone',
  'delivery',
  'failure_delivery',
]
const DIGEST_RECIPIENT = `e2e-digest-${generateShortId().toLowerCase()}@example.com`

/**
 * The real wizard journey for a thin brief: Clarify keeps the PRD gated until the decisions that
 * need an answer are settled, accepting defaults covers the rest, the spec follows the agreed
 * schedule and recipient, a build cut off mid-way settles and its retry adds no workflows, and
 * every test run happens with the schedule off and no delivery block in the workflow.
 */
async function runJourney() {
  let agentId = ''
  await check('keeps the PRD gated while a thin brief leaves decisions open', async () => {
    const created = await request('/api/agent-builder', {
      method: 'POST',
      body: {
        workspaceId,
        agentName: `E2E digest ${generateShortId()}`,
        goals: 'Help with support',
      },
      expected: 201,
    })
    agentId = String(record(created.agent).id)
    createdAgentIds.push(agentId)
    const first = await chatTurn(agentId)
    assert.equal(first.readyForPrd, false, 'A thin brief is not ready for a PRD')
    const gated = await request(agentPath(agentId, '/prd'), {
      method: 'POST',
      body: { workspaceId, acceptDefaults: true },
      expected: 409,
    })
    assert(Array.isArray(gated.missing))
    const missing = gated.missing.map((item) => String(record(item).id))
    assert(
      missing.some((id) => NEVER_DEFAULTED_IDS.includes(id)),
      `Accepting defaults cannot settle ${missing.join(', ')}`
    )
    const chat = await request(agentPath(agentId, `/chat?workspaceId=${workspaceId}`))
    assert(isRecordLike(chat.requirements), 'The checklist is stored with the conversation')
  })

  await check('generates the PRD once the answers and accepted defaults settle it', async () => {
    await chatTurn(
      agentId,
      [
        'It is a background agent that runs by itself on a schedule.',
        'Each run produces a digest of the overnight support tickets: how many arrived, the top three issues, and a short summary.',
        'It runs every day at 08:00 in the Asia/Kolkata timezone.',
        'Every run uses the fixed setting queue = "support".',
        `Email each digest to ${DIGEST_RECIPIENT}.`,
        'If a run fails, keep the error in the run history and do not send it.',
        'It writes or sends nothing else outside Arena.',
        'Use sensible defaults for anything else, including the examples.',
      ].join(' ')
    )
    await request(agentPath(agentId, '/prd'), {
      method: 'POST',
      body: { workspaceId, acceptDefaults: true },
    })
    const spec = record(
      (await request(agentPath(agentId, `/spec?workspaceId=${workspaceId}`))).spec
    )
    assert.equal(spec.class, 'background')
    const background = record(spec.background)
    assert.deepEqual(record(background.schedule), {
      kind: 'daily',
      time: '08:00',
      timezone: 'Asia/Kolkata',
    })
    assert.deepEqual(record(background.delivery), { channel: 'email', to: DIGEST_RECIPIENT })
  })

  await check('settles a build cut off mid-way and retries it without new workflows', async () => {
    requestCount++
    // boundary-raw-fetch: the build is cut off on purpose to stand in for a closed tab
    await fetch(new URL(agentPath(agentId, '/workflow'), baseUrl), {
      method: 'POST',
      headers: {
        cookie,
        origin: baseUrl.origin,
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ workspaceId }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => null)
    await waitForBuildToSettle(agentId)
    await request(agentPath(agentId, '/workflow'), { method: 'POST', body: { workspaceId } })
    const detail = await agentDetail(agentId)
    assert.equal(detail.buildStatus, 'succeeded')
    const spec = agentSpecSchema.parse(
      (await request(agentPath(agentId, `/spec?workspaceId=${workspaceId}`))).spec
    )
    const workflows = await listWorkspaceWorkflows()
    const folderId = workflows.find((item) => item.id === detail.workflowId)?.folderId
    assert(typeof folderId === 'string', 'The main workflow sits in the agent folder')
    assert.equal(
      workflows.filter((item) => item.folderId === folderId).length,
      spec.workflows.length,
      'The cut-off build and its retries made one workflow per spec workflow'
    )
  })

  await check('deploys and tests with the schedule off and no delivery block', async () => {
    const { workflowId } = await agentDetail(agentId)
    const types = await workflowBlockTypes(String(workflowId))
    assert(!types.includes('schedule'), 'The test workflow has no Schedule block')
    assert(!types.includes('gmail_v2'), 'The test workflow cannot send the digest')
    const deployed = await request(agentPath(agentId, '/deploy-and-test'), {
      method: 'POST',
      body: { workspaceId, regenerate: true },
    })
    const status = Number(deployed.executeStatus)
    assert(status >= 200 && status < 300, `The deployed run returned ${status}`)
    await request(agentPath(agentId, '/ui/compile'), {
      method: 'POST',
      body: { workspaceId },
      expected: 400,
    })
    await request(agentPath(agentId, '/test-cases'), { method: 'POST', body: { workspaceId } })
    assert.equal((await agentDetail(agentId)).hasTestResults, true, 'Resume lands on Test')
    const schedule = await request(agentPath(agentId, `/schedule?workspaceId=${workspaceId}`))
    assert.equal(schedule.enabled, false)
    assert.equal(schedule.nextRunAt, null)
  })

  await check('turns the schedule on and off, refusing test runs while it is on', async () => {
    await request(agentPath(agentId, '/schedule'), {
      method: 'POST',
      body: { workspaceId, enabled: true },
    })
    try {
      const live = await request(agentPath(agentId, `/schedule?workspaceId=${workspaceId}`))
      assert.equal(live.enabled, true)
      assert.equal(typeof live.nextRunAt, 'string', 'A live schedule has a next run')
      await request(agentPath(agentId, '/test-cases'), {
        method: 'POST',
        body: { workspaceId },
        expected: 409,
      })
    } finally {
      await request(agentPath(agentId, '/schedule'), {
        method: 'POST',
        body: { workspaceId, enabled: false },
      })
    }
    const { workflowId } = await agentDetail(agentId)
    assert(!(await workflowBlockTypes(String(workflowId))).includes('schedule'))
  })

  await check('builds the scheduled-agent screen with its runs and Run now', async () => {
    const compiled = record(
      (await request(agentPath(agentId, '/ui/compile'), { method: 'POST', body: { workspaceId } }))
        .result
    )
    const tree = record(compiled.spec)
    assert(isRecordLike(record(tree.state).ops), 'The screen opens with the schedule status')
    assert(runEndpointNames(tree.elements).size > 0, 'The screen has a Run now action')
    assert(isRecordLike((await agentDetail(agentId)).uiResult), 'Resume lands on UI')
  })
}

async function runMultiStep() {
  let wizardAgent: BuiltAgent | undefined
  await check('saves a multi-step spec', async () => {
    wizardAgent = await createAgent(WIZARD_SPEC)
  })
  assert(wizardAgent)
  const wizard = wizardAgent
  await check('builds and deploys every stage, running only the first', () =>
    buildAndDeploy(wizard)
  )
  await check('places the stage workflows in one agent folder', async () => {
    await agentFolderOf(wizard)
  })
  await check('refuses UI compile until the later stages pass', async () => {
    await request(agentPath(wizard.id, '/ui/compile'), {
      method: 'POST',
      body: { workspaceId },
      expected: 400,
    })
  })
  await check('passes the first stage example and later stages', () => runExamples(wizard))
  await check('runs each stage on the previous stage result', async () => {
    const { names } = await appEndpointsOf(wizard)
    const stageIds = WIZARD_STAGES.map((stage) => stageWorkflowId(stage.id))
    assert.equal(names[0], stageIds[0], 'The first stage is the default endpoint')
    assert.deepEqual([...names].sort(), [...stageIds].sort(), 'Every stage has an endpoint')
    const call = (name: string, input: Record<string, unknown>) => {
      assert(names.includes(name), `No endpoint for ${name}`)
      return callEndpoint(wizard.id, name, input)
    }
    const outlined = await call(stageIds[0], { topic: WIZARD_TOPIC })
    assert(
      typeof outlined.outline === 'string' && outlined.outline.trim(),
      'The first stage returns an outline'
    )
    const drafted = await call(stageIds[1], { outline: outlined.outline, tone: 'Friendly' })
    assert(
      typeof drafted.draft === 'string' && drafted.draft.trim(),
      'The second stage returns a draft from the outline'
    )
  })
  await check('builds a stepper screen that calls only deployed stages', async () => {
    const compiled = record(
      (
        await request(agentPath(wizard.id, '/ui/compile'), {
          method: 'POST',
          body: { workspaceId },
        })
      ).result
    )
    const elements = record(record(compiled.spec).elements)
    const stepper = Object.values(elements)
      .map(record)
      .find((element) => element.type === 'stepper')
    assert(stepper, 'The wizard screen has a stepper')
    const steps = record(stepper.props).steps
    assert(Array.isArray(steps) && steps.length === WIZARD_STAGES.length, 'One step per stage')
    const { names } = await appEndpointsOf(wizard)
    const called = runEndpointNames(elements)
    assert.equal(called.size, WIZARD_STAGES.length, 'Each stage has its own run button')
    for (const endpoint of called) {
      assert(names.includes(endpoint), `The screen calls "${endpoint}", which is deployed`)
    }
  })
}

async function runLinkTestCases() {
  let linkAgent: BuiltAgent | undefined
  await check('saves and deploys an agent that reads a link', async () => {
    linkAgent = await createAgent(LINK_SPEC)
    await buildAndDeploy(linkAgent)
  })
  assert(linkAgent)
  const agent = linkAgent
  let revision = 0
  await check('holds the case that needs a real link instead of running it', async () => {
    const tested = await request(agentPath(agent.id, '/test-cases'), {
      method: 'POST',
      body: { workspaceId },
    })
    assert(Array.isArray(tested.testCases))
    const first = tested.testCases.map(record).find((item) => item.exampleIndex === 0)
    assert(first, 'The authored example is listed')
    assert.equal(first.status, 'needs-input')
    assert.deepEqual(first.missingInputs, ['articleUrl'])
    await request(agentPath(agent.id, '/ui/compile'), {
      method: 'POST',
      body: { workspaceId },
      expected: 400,
    })
    const spec = await request(agentPath(agent.id, `/spec?workspaceId=${workspaceId}`))
    revision = Number(spec.revision)
  })
  await check('refuses a link that returns 404 and saves nothing', async () => {
    const edited = await request(agentPath(agent.id, '/test-cases'), {
      method: 'PATCH',
      body: {
        workspaceId,
        exampleIndex: 0,
        input: { articleUrl: MISSING_ARTICLE_URL },
        expectation: 'One sentence about the page at the link',
        expectedRevision: revision,
      },
    })
    assert.deepEqual(edited.linkIssues, [
      { field: 'articleUrl', message: 'This page returned 404.' },
    ])
    assert.equal(edited.revision, revision, 'The spec revision did not move')
  })
  await check('runs only the filled case with a real link', async () => {
    const before = await request(agentPath(agent.id, `/test-cases?workspaceId=${workspaceId}`))
    const beforeCases = record(before.result).testCases
    assert(Array.isArray(beforeCases))
    const edited = await request(agentPath(agent.id, '/test-cases'), {
      method: 'PATCH',
      body: {
        workspaceId,
        exampleIndex: 0,
        input: { articleUrl: PUBLIC_ARTICLE_URL },
        expectation: 'One sentence about the page at the link',
        expectedRevision: revision,
      },
    })
    assert.deepEqual(edited.linkIssues, [])
    assert.equal(edited.revision, revision + 1)
    const cases = record(edited.result).testCases
    assert(Array.isArray(cases))
    const first = cases.map(record).find((item) => item.exampleIndex === 0)
    assert(first, 'The filled case is listed')
    assert.equal(first.status, 'ran')
    assert(Number(first.statusCode) >= 200 && Number(first.statusCode) < 300, 'The case ran')
    assert(String(first.inputPayload).includes(PUBLIC_ARTICLE_URL), 'The run got the link')
    const others = (items: unknown[]) =>
      JSON.stringify(items.map(record).filter((item) => item.exampleIndex !== 0))
    assert.equal(others(cases), others(beforeCases), 'The other cases did not change')
  })
}

async function runRunOnceAndChat() {
  let runOnce: BuiltAgent | undefined
  let chat: BuiltAgent | undefined
  await check('saves a run-once spec with a sub-workflow and a chat spec', async () => {
    runOnce = await createAgent(RUN_ONCE_SPEC)
    chat = await createAgent(CHAT_SPEC)
  })
  assert(runOnce && chat)
  const runOnceAgent = runOnce
  const chatAgent = chat
  await check('builds and deploys the run-once agent and its sub-workflow', () =>
    buildAndDeploy(runOnceAgent)
  )
  await check('builds and deploys the chat agent', () => buildAndDeploy(chatAgent))
  let runOnceFolder = ''
  await check('places each same-named agent in its own folder', async () => {
    runOnceFolder = await agentFolderOf(runOnceAgent)
    const chatFolder = await agentFolderOf(chatAgent)
    assert.notEqual(runOnceFolder, chatFolder, 'Same-named agents get separate folders')
  })
  await check('refuses UI compile until the run-once examples pass', async () => {
    await request(agentPath(runOnceAgent.id, '/ui/compile'), {
      method: 'POST',
      body: { workspaceId },
      expected: 400,
    })
  })
  await check('passes the run-once spec examples', () => runExamples(runOnceAgent))
  await check('passes the chat spec examples', () => runExamples(chatAgent))
  await check('builds, revises, and restores the run-once UI', () =>
    buildAndReviseUi(runOnceAgent, 'Change the run button label to "Score company"', ['slots'])
  )
  await check('builds, revises, and restores the chat UI', () =>
    buildAndReviseUi(chatAgent, 'Make the accent color dark green', ['theme'])
  )
  await check('renames the agent folder, workflows, and spec together', () =>
    renameAgent(runOnceAgent, runOnceFolder)
  )
}

async function runRecords() {
  let recordsAgent: BuiltAgent | undefined
  await check('saves a records spec', async () => {
    recordsAgent = await createAgent(RECORDS_SPEC)
  })
  assert(recordsAgent)
  const records = recordsAgent
  await check('builds and deploys every records workflow without running them', () =>
    buildAndDeploy(records)
  )
  await check('places the records workflows in one agent folder', async () => {
    await agentFolderOf(records)
  })
  await check('creates, lists, searches, filters, updates, scores, and deletes records', () =>
    exerciseRecords(records)
  )
  await check('builds, revises, and restores the records UI', async () => {
    const compiled = await buildAndReviseUi(
      records,
      'Change the new lead button label to "Add lead"',
      ['slots']
    )
    await checkRecordsScreen(records, compiled)
  })
  await check('renames the records table with the agent', async () => {
    const renamed = `${records.name} renamed`
    await request(agentPath(records.id), {
      method: 'PATCH',
      body: { workspaceId, agentName: renamed, goals: records.spec.goal },
    })
    const listed = record((await request(`/api/table?workspaceId=${workspaceId}`)).data)
    assert(Array.isArray(listed.tables))
    assert(
      listed.tables.map(record).some((table) => table.name === agentTableName(renamed)),
      'The agent table follows the agent name'
    )
  })
}

try {
  await run()
} catch (error) {
  logger.error('Agent builder E2E failed', { error: getErrorMessage(error) })
  process.exitCode = 1
} finally {
  try {
    if (process.env.AGENT_BUILDER_E2E_KEEP === '1') {
      logger.info('Kept the E2E agents for screenshots')
    } else {
      await cleanup()
      logger.info('Removed the E2E agents, workflows, and folders')
    }
  } catch (error) {
    logger.error('Agent builder E2E cleanup failed', { error: getErrorMessage(error) })
    process.exitCode = 1
  }
  const report = {
    startedAt,
    completedAt: new Date().toISOString(),
    status: process.exitCode ? 'failed' : 'passed',
    transport: `Real HTTP against ${baseUrl.origin} with real model providers`,
    requestCount,
    checks,
    briefs: briefRecords,
  }
  if (process.env.AGENT_BUILDER_REPORT_PATH) {
    await writeFile(process.env.AGENT_BUILDER_REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`)
  }
  logger.info(
    `Agent builder E2E ${report.status}: ${checks.filter((item) => item.status === 'passed').length}/${checks.length} checks, ${requestCount} HTTP requests`
  )
}
