/**
 * The agent build, deploy, and schedule lifecycle against real Postgres through the session
 * routes. The Copilot fill pass and the build's verify run are scripted, and so are the internal
 * deploy and execute HTTP calls that deploy-and-test makes back into the app. Covers: a background
 * agent's workflow has no Schedule or delivery block until its schedule is turned on, and turning
 * it on and off adds and retires the live schedule; test runs, deploys, and rebuilds are refused
 * while it is on; a build that fails after creating its workflow is recorded as failed and its
 * retry reuses that workflow; a second build while one holds the lease is refused, and a lease
 * that ran out reads as failed; a main workflow that fails to deploy keeps the linked deploys it
 * made, and the retry reuses them. An HTTP 200 sample whose body is an inner INVALID_INPUT is
 * stored as a failed deploy; a records linked workflow that skips the run with 204 stays success.
 */
import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import {
  agentBuilder,
  apiKey,
  permissions,
  user,
  userStats,
  workflow,
  workflowSchedule,
  workspace,
} from '@sim/db/schema'
import { deleteWorkspaceFixture, insertWorkspaceFixture } from '@sim/db/testing/workspace-fixtures'
import { authMock, authMockFns } from '@sim/testing/mocks/auth.mock'
import { posthogServerMock } from '@sim/testing/mocks/posthog-server.mock'
import { realtimeNotifyMock } from '@sim/testing/mocks/realtime-notify.mock'
import {
  resetUploadsSetupMock,
  setUploadDirServer,
  uploadsSetupMock,
} from '@sim/testing/mocks/uploads-setup.mock'
import { generateId } from '@sim/utils/id'
import { and, eq, inArray } from 'drizzle-orm'
import { NextRequest } from 'next/server'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const verifyFailures: string[] = []

vi.mock('@/lib/auth', () => authMock)
vi.mock('@/lib/realtime/notify', () => realtimeNotifyMock)
vi.mock('@/lib/posthog/server', () => posthogServerMock)
vi.mock('@/lib/uploads/core/setup.server', () => uploadsSetupMock)
vi.mock('@/local-copilot/lib/agent/orchestrator', () => ({
  async *runLocalCopilotAgent() {},
}))
vi.mock('@/lib/agent-builder/workflow-verify-pass', () => ({
  async runWorkflowVerifyPass() {
    const failure = verifyFailures.shift()
    if (failure) throw new Error(failure)
    return {
      ran: true,
      succeeded: true,
      runCount: 1,
      editCount: 0,
      abortedReason: null,
      patchIds: [],
      thinking: '',
      summary: '',
    }
  },
}))

import { beginAgentBuild } from '@/lib/agent-builder/application/build-state'
import { compileWorkflowSkeleton } from '@/lib/agent-builder/compile/workflow'
import {
  type AgentSpec,
  agentSpecSchema,
  deriveRecordsWorkflows,
  recordListInputs,
  recordListOutput,
} from '@/lib/agent-builder/spec'
import { performCreateWorkflow } from '@/lib/workflows/orchestration/workflow-lifecycle'
import {
  loadWorkflowFromNormalizedTables,
  saveWorkflowToNormalizedTables,
} from '@/lib/workflows/persistence/utils'
import { POST as deployAndTest } from '@/app/api/agent-builder/[agentId]/deploy-and-test/route'
import { GET as getAgent } from '@/app/api/agent-builder/[agentId]/route'
import { POST as setSchedule } from '@/app/api/agent-builder/[agentId]/schedule/route'
import { POST as runTests } from '@/app/api/agent-builder/[agentId]/test-cases/route'
import { POST as buildWorkflow } from '@/app/api/agent-builder/[agentId]/workflow/route'

const writerId = generateId()
const workspaceId = generateId()
let storageRoot = ''
const realFetch = globalThis.fetch

/** Workflow ids whose scripted deploy reports a failed attempt. */
const failingDeploys = new Set<string>()
const executedWorkflowIds: string[] = []
let executeReply: { status: number; body: unknown } | null = null

const DIGEST: AgentSpec = agentSpecSchema.parse({
  version: 1,
  class: 'background',
  name: 'Morning digest',
  goal: 'Summarise overnight support tickets every morning',
  successCriteria: 'A short digest of the overnight tickets',
  primaryUser: 'Support lead',
  nonGoals: [],
  inputs: [{ key: 'queue', label: 'Queue', type: 'string', required: true }],
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
      properties: { summary: { type: 'string' } },
      required: ['summary'],
    },
  },
  steps: [{ id: 'summarise', purpose: 'Summarise the tickets', toolIds: [] }],
  tools: [],
  background: {
    schedule: { kind: 'daily', time: '09:00', timezone: 'UTC' },
    settings: { queue: 'support' },
  },
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
  ui: { interaction: 'ops-room', result: 'summary' },
  examples: [],
  workflows: [
    { id: 'main', role: 'main', name: 'Digest', purpose: 'Summarise', stepIds: ['summarise'] },
  ],
})

function signIn() {
  authMockFns.mockGetSession.mockResolvedValue({
    user: { id: writerId, name: 'Fixture', email: `${writerId}@agent-lifecycle.test` },
    session: { id: generateId() },
  })
}

async function post(
  handler: (
    req: NextRequest,
    ctx: { params: Promise<{ agentId: string }> }
  ) => Response | Promise<Response>,
  route: string,
  agentId: string,
  body: Record<string, unknown> = {}
): Promise<Response> {
  return handler(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/${route}`, {
      method: 'POST',
      body: JSON.stringify({ workspaceId, ...body }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

async function readAgent(id: string) {
  const [row] = await db.select().from(agentBuilder).where(eq(agentBuilder.id, id))
  return row
}

async function workspaceWorkflowIds() {
  const rows = await db
    .select({ id: workflow.id })
    .from(workflow)
    .where(eq(workflow.workspaceId, workspaceId))
  return rows.map((row) => row.id)
}

async function createWorkflow(name: string) {
  const created = await performCreateWorkflow({
    userId: writerId,
    workspaceId,
    name: `${name} ${generateId().slice(0, 6)}`,
    deduplicate: true,
  })
  if (!created.success || !created.workflow) throw new Error(created.error ?? 'create failed')
  return created.workflow.id
}

/** A background agent whose main workflow is compiled, saved, and passed its last deploy. */
async function builtDigestAgent(spec: AgentSpec = DIGEST) {
  const agentId = generateId()
  const workflowId = await createWorkflow('Digest')
  const compiled = compileWorkflowSkeleton({ spec, specWorkflowId: 'main', subWorkflowIds: {} })
  const saved = await saveWorkflowToNormalizedTables(workflowId, compiled.state, {
    workspaceId,
    subjectUserId: writerId,
  })
  if (!saved.success) throw new Error(saved.error ?? 'save failed')
  await db.insert(agentBuilder).values({
    id: agentId,
    agentName: `Digest ${agentId.slice(0, 6)}`,
    goals: spec.goal,
    userId: writerId,
    createdBy: writerId,
    workspaceId,
    workflowId,
    workflowIds: [workflowId],
    spec,
    specRevision: 1,
    compiledSpecRevision: 1,
    specWorkflowIds: { main: workflowId },
    specBlockIds: { main: compiled.blockIds },
    buildStatus: 'succeeded',
    deployResult: {
      apiKeyId: 'key',
      apiKeyName: 'Key',
      deploymentVersion: 1,
      curlCommand: 'curl',
      executeStatus: 200,
      responseFilePath: '',
      responseFileName: '',
    },
  })
  return { agentId, workflowId }
}

async function blockTypes(workflowId: string) {
  const state = await loadWorkflowFromNormalizedTables(workflowId)
  return Object.values(state?.blocks ?? {}).map((block) => block.type)
}

async function activeSchedules(workflowId: string) {
  return db
    .select({ id: workflowSchedule.id })
    .from(workflowSchedule)
    .where(and(eq(workflowSchedule.workflowId, workflowId), eq(workflowSchedule.status, 'active')))
}

describe('agent build lifecycle', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-lifecycle-'))
    setUploadDirServer(storageRoot)
    const now = new Date()
    await db.insert(user).values({
      id: writerId,
      name: 'Agent lifecycle fixture',
      email: `${writerId}@agent-lifecycle.test`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    })
    await db.insert(userStats).values({ id: generateId(), userId: writerId })
    await insertWorkspaceFixture(db, [
      {
        id: workspaceId,
        name: 'Agent lifecycle',
        ownerId: writerId,
        billedAccountUserId: writerId,
      },
    ])
    await db.insert(permissions).values({
      id: generateId(),
      entityType: 'workspace',
      entityId: workspaceId,
      userId: writerId,
      permissionType: 'write' as const,
    })
  }, 30_000)

  afterAll(async () => {
    await db.delete(agentBuilder).where(eq(agentBuilder.workspaceId, workspaceId))
    await db.delete(apiKey).where(eq(apiKey.workspaceId, workspaceId))
    await db.delete(permissions).where(eq(permissions.entityId, workspaceId))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId]))
    await db.delete(userStats).where(eq(userStats.userId, writerId))
    await db.delete(user).where(eq(user.id, writerId))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
  })

  beforeEach(() => {
    signIn()
    verifyFailures.length = 0
    failingDeploys.clear()
    executedWorkflowIds.length = 0
    executeReply = null
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : input.toString()
      const match = url.match(/\/api\/workflows\/([^/]+)\/(deploy|execute)$/)
      if (!match) return realFetch(input, init)
      const [, workflowId, action] = match
      const json = (body: unknown) =>
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      if (action === 'execute') {
        executedWorkflowIds.push(workflowId)
        if (executeReply) {
          return new Response(JSON.stringify(executeReply.body), {
            status: executeReply.status,
            headers: { 'content-type': 'application/json' },
          })
        }
        return json({ success: true, output: { summary: 'Three tickets overnight.' } })
      }
      if ((init?.method ?? 'GET') === 'POST') return json({ version: 1 })
      return failingDeploys.has(workflowId)
        ? json({
            isDeployed: false,
            latestDeploymentAttempt: { status: 'failed', error: { message: 'Primary broke' } },
          })
        : json({ isDeployed: true, activeDeployment: { version: 1 } })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('compiles a background agent without its Schedule or delivery block until it goes live', () => {
    const spec = agentSpecSchema.parse({
      ...DIGEST,
      tools: [{ blockType: 'gmail_v2', purpose: 'Send the digest' }],
      background: {
        ...DIGEST.background,
        delivery: { channel: 'email', to: 'lead@example.com' },
        failureDelivery: { channel: 'email', to: 'oncall@example.com' },
      },
    })
    const compiled = (live: boolean) =>
      compileWorkflowSkeleton({
        spec,
        specWorkflowId: 'main',
        subWorkflowIds: {},
        liveSchedule: live,
      }).state
    const types = (live: boolean) => Object.values(compiled(live).blocks).map((block) => block.type)

    expect(types(false)).not.toContain('schedule')
    expect(types(false)).not.toContain('gmail_v2')
    expect(compiled(false).edges.some((edge) => edge.sourceHandle === 'error')).toBe(false)
    expect(types(true)).toEqual(expect.arrayContaining(['schedule', 'gmail_v2']))
    expect(types(true).filter((type) => type === 'gmail_v2')).toHaveLength(2)
    const live = compiled(true)
    const failure = Object.values(live.blocks).find((block) => block.name === 'Email failure')
    expect(failure).toBeDefined()
    expect(
      live.edges.some((edge) => edge.sourceHandle === 'error' && edge.target === failure?.id)
    ).toBe(true)
    const failRun = Object.values(live.blocks).find((block) => block.name === 'Fail run')
    expect(failRun).toBeDefined()
    expect(
      live.edges.some(
        (edge) =>
          edge.source === failure?.id &&
          edge.target === failRun?.id &&
          edge.sourceHandle === 'source'
      )
    ).toBe(true)
  })

  it('turns the schedule on and off, and refuses runs, deploys, and rebuilds while it is on', async () => {
    const { agentId, workflowId } = await builtDigestAgent()
    expect(await blockTypes(workflowId)).not.toContain('schedule')
    expect(await activeSchedules(workflowId)).toEqual([])

    const on = await post(setSchedule, 'schedule', agentId, { enabled: true })
    expect(on.status).toBe(200)
    expect(await on.json()).toMatchObject({ enabled: true })
    expect(await blockTypes(workflowId)).toContain('schedule')
    expect(await activeSchedules(workflowId)).toHaveLength(1)
    expect((await readAgent(agentId)).scheduleEnabled).toBe(true)

    const keysBefore = await db.select().from(apiKey).where(eq(apiKey.workspaceId, workspaceId))
    expect((await post(runTests, 'test-cases', agentId)).status).toBe(409)
    expect((await post(deployAndTest, 'deploy-and-test', agentId)).status).toBe(409)
    expect((await post(buildWorkflow, 'workflow', agentId, { fix: true })).status).toBe(409)
    expect(executedWorkflowIds).toEqual([])
    expect(await db.select().from(apiKey).where(eq(apiKey.workspaceId, workspaceId))).toHaveLength(
      keysBefore.length
    )

    const off = await post(setSchedule, 'schedule', agentId, { enabled: false })
    expect(off.status).toBe(200)
    expect(await blockTypes(workflowId)).not.toContain('schedule')
    expect(await activeSchedules(workflowId)).toEqual([])
    expect((await readAgent(agentId)).scheduleEnabled).toBe(false)
  }, 60_000)

  it('refuses to turn the schedule on before the current workflow deployed', async () => {
    const { agentId, workflowId } = await builtDigestAgent()
    await db.update(agentBuilder).set({ deployResult: null }).where(eq(agentBuilder.id, agentId))

    expect((await post(setSchedule, 'schedule', agentId, { enabled: true })).status).toBe(400)
    expect(await blockTypes(workflowId)).not.toContain('schedule')
    expect((await readAgent(agentId)).scheduleEnabled).toBe(false)
  })

  it('records a build that fails after creating its workflow, and the retry reuses it', async () => {
    const agentId = generateId()
    await db.insert(agentBuilder).values({
      id: agentId,
      agentName: `Fresh ${agentId.slice(0, 6)}`,
      goals: DIGEST.goal,
      userId: writerId,
      createdBy: writerId,
      workspaceId,
      spec: DIGEST,
      specRevision: 1,
    })
    const before = new Set(await workspaceWorkflowIds())

    verifyFailures.push('Verify crashed')
    expect((await post(buildWorkflow, 'workflow', agentId)).status).toBe(500)
    const failed = await readAgent(agentId)
    expect(failed).toMatchObject({ buildStatus: 'failed', buildError: 'Verify crashed' })
    const created = (await workspaceWorkflowIds()).filter((id) => !before.has(id))
    expect(created).toHaveLength(1)
    expect(failed.specWorkflowIds).toEqual({ main: created[0] })

    const detail = await getAgent(
      new NextRequest(
        `http://localhost:3000/api/agent-builder/${agentId}?workspaceId=${workspaceId}`
      ),
      { params: Promise.resolve({ agentId }) }
    )
    expect((await detail.json()).agent).toMatchObject({
      buildStatus: 'failed',
      buildError: 'Verify crashed',
    })
    expect((await post(deployAndTest, 'deploy-and-test', agentId)).status).toBe(409)

    expect((await post(buildWorkflow, 'workflow', agentId)).status).toBe(200)
    expect((await workspaceWorkflowIds()).filter((id) => !before.has(id))).toEqual(created)
    expect(await readAgent(agentId)).toMatchObject({
      buildStatus: 'succeeded',
      buildError: null,
      workflowId: created[0],
      compiledSpecRevision: 1,
    })
  }, 60_000)

  it('gives the build lease to one request and reads an expired lease as failed', async () => {
    const { agentId } = await builtDigestAgent()
    await db.update(agentBuilder).set({ buildStatus: null }).where(eq(agentBuilder.id, agentId))
    const target = { workspaceId, agentId }

    const leases = await Promise.all([beginAgentBuild(target), beginAgentBuild(target)])
    expect(leases.filter((lease) => lease !== null)).toHaveLength(1)
    expect((await post(buildWorkflow, 'workflow', agentId, { fix: true })).status).toBe(409)
    expect((await post(deployAndTest, 'deploy-and-test', agentId)).status).toBe(409)

    await db
      .update(agentBuilder)
      .set({ buildStartedAt: new Date(Date.now() - 31 * 60 * 1000) })
      .where(eq(agentBuilder.id, agentId))
    const detail = await getAgent(
      new NextRequest(
        `http://localhost:3000/api/agent-builder/${agentId}?workspaceId=${workspaceId}`
      ),
      { params: Promise.resolve({ agentId }) }
    )
    expect((await detail.json()).agent.buildStatus).toBe('failed')
    expect(await beginAgentBuild(target)).not.toBeNull()
  })

  it('keeps the linked deploys when the main workflow fails, and the retry reuses them', async () => {
    const { agentId, workflowId } = await builtDigestAgent()
    const linkedId = await createWorkflow('Digest helper')
    await db
      .update(agentBuilder)
      .set({ workflowIds: [workflowId, linkedId], deployResult: null })
      .where(eq(agentBuilder.id, agentId))
    failingDeploys.add(workflowId)

    const failed = await post(deployAndTest, 'deploy-and-test', agentId)
    expect(failed.status).toBe(500)
    expect((await failed.json()).error).toBe('Primary broke')
    const saved = (await readAgent(agentId)).deployResult
    expect(saved).toMatchObject({ executeStatus: 500, error: 'Primary broke' })
    expect(saved?.linkedWorkflows).toEqual([
      expect.objectContaining({ workflowId: linkedId, error: null, executeStatus: 200 }),
    ])
    expect(executedWorkflowIds).toEqual([linkedId])

    failingDeploys.clear()
    executedWorkflowIds.length = 0
    const retried = await post(deployAndTest, 'deploy-and-test', agentId)
    expect(retried.status).toBe(200)
    expect(executedWorkflowIds).toEqual([workflowId])
    expect((await readAgent(agentId)).deployResult).toMatchObject({
      executeStatus: 200,
      error: null,
      linkedWorkflows: [expect.objectContaining({ workflowId: linkedId, executeStatus: 200 })],
    })
  }, 60_000)

  it('stores an inner INVALID_INPUT sample as a failed deploy', async () => {
    const { background: _background, ...digest } = DIGEST
    const spec = agentSpecSchema.parse({
      ...digest,
      class: 'run-once',
      name: 'Article enhancer',
      goal: 'Enhance an article the user pastes as text or a link',
      ui: { interaction: 'run-once', result: 'summary' },
      inputs: [
        {
          key: 'article_url',
          label: 'Article link',
          type: 'string',
          required: true,
          format: 'url',
        },
        {
          key: 'article_text',
          label: 'Article text',
          type: 'string',
          required: true,
          format: 'verbatim',
        },
      ],
      examples: [
        {
          input: { article_url: 'https://www.reuters.com/world/story', article_text: null },
          expectation: 'Lists the gaps',
          confirmedInputs: ['article_url'],
        },
      ],
    })
    const { agentId } = await builtDigestAgent(spec)
    await db.update(agentBuilder).set({ deployResult: null }).where(eq(agentBuilder.id, agentId))
    executeReply = {
      status: 200,
      body: {
        success: false,
        error: 'INVALID_INPUT',
        message: 'Provide only one of article_url or article_text, not both.',
      },
    }

    const response = await post(deployAndTest, 'deploy-and-test', agentId)
    expect(response.status).toBe(200)
    const saved = (await readAgent(agentId)).deployResult
    expect(saved?.executeStatus).toBe(200)
    expect(saved?.error).toBeTruthy()
    const detail = await getAgent(
      new NextRequest(
        `http://localhost:3000/api/agent-builder/${agentId}?workspaceId=${workspaceId}`
      ),
      { params: Promise.resolve({ agentId }) }
    )
    expect((await detail.json()).agent.deployResult).toMatchObject({
      executeStatus: 200,
      error: saved?.error,
    })
    expect((await post(runTests, 'test-cases', agentId)).status).toBe(400)
  }, 60_000)

  it('treats a records deploy that skips the sample run as success', async () => {
    const records = {
      entity: { singular: 'Lead', plural: 'Leads' },
      fields: [
        {
          key: 'name',
          label: 'Name',
          type: 'string' as const,
          required: true,
          editable: true,
          showInList: true,
          searchable: true,
        },
      ],
      operations: ['list', 'create'] as Array<'list' | 'create'>,
      actions: [],
    }
    const spec = agentSpecSchema.parse({
      version: 1,
      class: 'records',
      name: 'Lead tracker',
      goal: 'Track sales leads',
      successCriteria: 'Every lead can be created and listed',
      primaryUser: 'Sales representative',
      nonGoals: [],
      inputs: recordListInputs(records),
      output: recordListOutput(records),
      steps: [],
      tools: [],
      guardrails: { mustAlways: [], mustNever: [], autonomy: 'act-low-risk' },
      ui: { interaction: 'records', result: 'table' },
      examples: [],
      workflows: deriveRecordsWorkflows(records),
      records,
    })
    const agentId = generateId()
    const listId = await createWorkflow('List leads')
    const createId = await createWorkflow('Create lead')
    for (const [workflowId, specWorkflowId] of [
      [listId, 'records_list'],
      [createId, 'records_create'],
    ] as const) {
      const compiled = compileWorkflowSkeleton({
        spec,
        specWorkflowId,
        subWorkflowIds: { records_create: createId },
      })
      const saved = await saveWorkflowToNormalizedTables(workflowId, compiled.state, {
        workspaceId,
        subjectUserId: writerId,
      })
      if (!saved.success) throw new Error(saved.error ?? 'save failed')
    }
    await db.insert(agentBuilder).values({
      id: agentId,
      agentName: `Leads ${agentId.slice(0, 6)}`,
      goals: spec.goal,
      userId: writerId,
      createdBy: writerId,
      workspaceId,
      workflowId: listId,
      workflowIds: [listId, createId],
      spec,
      specRevision: 1,
      compiledSpecRevision: 1,
      specWorkflowIds: { records_list: listId, records_create: createId },
      specBlockIds: {},
      buildStatus: 'succeeded',
    })
    executeReply = { status: 200, body: { success: true, output: { rows: [] } } }

    const response = await post(deployAndTest, 'deploy-and-test', agentId)
    expect(response.status).toBe(200)
    const saved = (await readAgent(agentId)).deployResult
    expect(saved?.error ?? null).toBeNull()
    expect(saved?.linkedWorkflows).toEqual([
      expect.objectContaining({ workflowId: createId, executeStatus: 204, error: null }),
    ])
    expect(executedWorkflowIds).toEqual([listId])
  }, 60_000)
})
