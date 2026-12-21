/**
 * The agent spec backfill against real Postgres and local object storage. Only the model is
 * scripted. Covers: a PRD file that is gone reopens the agent at the PRD step without calling
 * the model; a spec that fails validation twice, or declares a different number of
 * sub-workflows than the agent runs, writes no spec; a dry run writes nothing; a backfill maps
 * the spec onto the existing workflows, takes examples and the output schema from saved runs,
 * gathers root workflows into the agent folder while one the user filed stays put, keeps the
 * PRD file as written, and saves the old UI as version 1, which restores exactly.
 */
import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import {
  agentBuilder,
  agentBuilderUiVersion,
  folder,
  permissions,
  user,
  workflow,
  workflowBlocks,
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
import { eq, inArray } from 'drizzle-orm'
import { NextRequest } from 'next/server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const modelReplies: string[] = []
let modelCalls = 0

vi.mock('@/lib/auth', () => authMock)
vi.mock('@/lib/realtime/notify', () => realtimeNotifyMock)
vi.mock('@/lib/posthog/server', () => posthogServerMock)
vi.mock('@/lib/uploads/core/setup.server', () => uploadsSetupMock)
vi.mock('@/lib/agent-builder/model-config', () => ({
  getAgentBuilderProvider: () => ({
    config: { model: 'scripted' },
    provider: {
      async *chatCompletionStream() {
        modelCalls += 1
        const reply = modelReplies.shift()
        if (reply === undefined) throw new Error('No scripted model reply')
        yield { type: 'text', content: reply }
      },
    },
  }),
}))

import { backfillAgentSpec } from '@/lib/agent-builder/backfill'
import { type AgentSpec, agentSpecSchema } from '@/lib/agent-builder/spec'
import { ensureWorkspaceFileFolderPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import { uploadWorkspaceFile } from '@/lib/uploads/contexts/workspace/file-manager'
import { POST as restoreRoute } from '@/app/api/agent-builder/[agentId]/ui/versions/route'

let storageRoot = ''

const ownerId = generateId()
const workspaceId = generateId()

const PRD = '# Fit scoring\n\nScore a company for fit and explain the verdict.'

const SPEC_WITH_SUB: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: 'Fit scoring',
  goal: 'Score how well a company fits and explain the verdict',
  successCriteria: 'A score and a verdict for every company',
  primaryUser: 'Sales representative',
  nonGoals: [],
  inputs: [{ key: 'company', label: 'Company', type: 'string', required: true }],
  output: {
    kind: 'structured',
    schema: { type: 'object', required: ['rating'], properties: { rating: { type: 'string' } } },
  },
  steps: [
    { id: 'score', purpose: 'Score the company', toolIds: [], callsWorkflow: 'scorer' },
    { id: 'rate', purpose: 'Rate the fit', toolIds: [] },
  ],
  tools: [],
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
  ui: { interaction: 'run-once', result: 'summary' },
  examples: [{ input: { company: 'Invented Co' }, expectation: 'An invented example' }],
  workflows: [
    { id: 'main', role: 'main', name: 'Fit scoring', purpose: 'Score', stepIds: ['score'] },
    {
      id: 'scorer',
      role: 'sub',
      name: 'Scorer',
      purpose: 'Rate one company',
      stepIds: ['rate'],
      inputs: [{ key: 'name', label: 'Name', type: 'string', required: true }],
      output: {
        kind: 'structured',
        schema: { type: 'object', properties: { score: { type: 'number' } } },
      },
    },
  ],
}

const SPEC_WITHOUT_SUB: AgentSpec = {
  ...SPEC_WITH_SUB,
  steps: [{ id: 'score', purpose: 'Score the company', toolIds: [] }],
  workflows: [
    { id: 'main', role: 'main', name: 'Fit scoring', purpose: 'Score', stepIds: ['score'] },
  ],
}

const LEGACY_UI = {
  spec: { root: 'page', elements: { page: { type: 'Card', props: { title: 'Old screen' } } } },
  theme: { accent: '#0a0' },
  generatedAt: '2026-01-01T00:00:00.000Z',
}

async function writeFile(segments: string[], fileName: string, content: string) {
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId,
    userId: ownerId,
    pathSegments: segments,
  })
  const uploaded = await uploadWorkspaceFile(
    workspaceId,
    ownerId,
    Buffer.from(content, 'utf-8'),
    fileName,
    fileName.endsWith('.md') ? 'text/markdown' : 'application/json',
    { folderId, exactName: true }
  )
  return `${segments.join('/')}/${uploaded.name}`
}

async function insertWorkflow(name: string, folderId: string | null = null) {
  const id = generateId()
  const now = new Date()
  await db.insert(workflow).values({
    id,
    userId: ownerId,
    workspaceId,
    folderId,
    name,
    lastSynced: now,
    createdAt: now,
    updatedAt: now,
  })
  return id
}

async function insertStart(workflowId: string, fieldNames: string[]) {
  await db.insert(workflowBlocks).values({
    id: generateId(),
    workflowId,
    type: 'start_trigger',
    name: 'Start',
    positionX: '0',
    positionY: '0',
    subBlocks: {
      inputFormat: {
        id: 'inputFormat',
        type: 'input-format',
        value: fieldNames.map((name) => ({ id: generateId(), name, type: 'string', value: '' })),
      },
    },
  })
}

async function insertAgent(overrides: Partial<typeof agentBuilder.$inferInsert> = {}) {
  const id = generateId()
  const slug = id.slice(0, 8)
  await db.insert(agentBuilder).values({
    id,
    agentName: 'Fit scoring',
    goals: 'Score company fit',
    status: 'PRD_GENERATED',
    prdPath: await writeFile(['agent-builder', slug], `${slug}-prd.md`, PRD),
    userId: ownerId,
    createdBy: ownerId,
    workspaceId,
    ...overrides,
  })
  return id
}

async function readRow(agentId: string) {
  const [row] = await db.select().from(agentBuilder).where(eq(agentBuilder.id, agentId))
  if (!row) throw new Error('Agent row is missing')
  return row
}

/** A built agent: a main workflow at the root and a sub the user filed in their own folder. */
async function insertBuiltAgent() {
  const userFolderId = generateId()
  await db.insert(folder).values({
    id: userFolderId,
    resourceType: 'workflow',
    name: `Filed ${userFolderId.slice(0, 6)}`,
    userId: ownerId,
    workspaceId,
  })
  const mainId = await insertWorkflow('Fit scoring')
  const subId = await insertWorkflow('Fit scoring - Scorer', userFolderId)
  await insertStart(subId, ['company_name'])
  const responsePath = await writeFile(
    ['agent-builder', 'responses'],
    `${generateId().slice(0, 8)}.json`,
    JSON.stringify({ success: true, output: { score: 72, verdict: 'Good fit' } })
  )
  const agentId = await insertAgent({
    status: 'UI_GENERATED',
    workflowId: mainId,
    workflowIds: [mainId, subId],
    deployResult: {
      apiKeyId: 'key',
      apiKeyName: 'Key',
      deploymentVersion: 1,
      curlCommand: 'curl',
      executeStatus: 200,
      responseFilePath: responsePath,
      responseFileName: 'response.json',
      linkedWorkflows: [],
    },
    testCasesResult: {
      docFilePath: 'tests.md',
      docFileName: 'tests.md',
      docContent: '',
      testCases: [
        {
          index: 0,
          title: 'Logistics firm',
          description: 'Scores a spreadsheet-heavy logistics firm',
          inputPayload: JSON.stringify({ company: 'Acme Logistics', extra: 'ignored' }),
          statusCode: 200,
          outputBody: '{}',
          inputFilePath: 'in.json',
          outputFilePath: 'out.json',
        },
      ],
    },
    uiResult: LEGACY_UI,
  })
  return { agentId, mainId, subId, userFolderId }
}

describe('agent spec backfill', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-backfill-'))
    setUploadDirServer(storageRoot)
    const now = new Date()
    await db.insert(user).values({
      id: ownerId,
      name: 'Backfill fixture',
      email: `${ownerId}@agent-backfill.test`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    })
    await insertWorkspaceFixture(db, [
      { id: workspaceId, name: 'Backfill', ownerId, billedAccountUserId: ownerId },
    ])
    await db.insert(permissions).values({
      id: generateId(),
      entityType: 'workspace',
      entityId: workspaceId,
      userId: ownerId,
      permissionType: 'write' as const,
    })
  }, 30_000)

  afterAll(async () => {
    await db.delete(agentBuilder).where(eq(agentBuilder.workspaceId, workspaceId))
    await db.delete(workflow).where(eq(workflow.workspaceId, workspaceId))
    await db.delete(folder).where(eq(folder.workspaceId, workspaceId))
    await db.delete(permissions).where(eq(permissions.entityId, workspaceId))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId]))
    await db.delete(user).where(eq(user.id, ownerId))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
  })

  beforeEach(() => {
    modelReplies.length = 0
    modelCalls = 0
    authMockFns.mockGetSession.mockResolvedValue({
      user: { id: ownerId, name: 'Owner', email: `${ownerId}@agent-backfill.test` },
      session: { id: generateId() },
    })
  })

  it('reopens an agent whose PRD file is gone at the PRD step without calling the model', async () => {
    const agentId = await insertAgent({ prdPath: 'agent-builder/gone/gone-prd.md' })

    const outcome = await backfillAgentSpec(await readRow(agentId), { dryRun: false })

    expect(outcome).toMatchObject({ status: 'needs_review', reason: 'prd_missing' })
    expect(modelCalls).toBe(0)
    const row = await readRow(agentId)
    expect(row.spec).toBeNull()
    expect(row.staleFromStep).toBe('prd')
  })

  it('writes no spec when the model fails validation twice', async () => {
    const agentId = await insertAgent()
    modelReplies.push('not a spec', 'still not a spec')

    const outcome = await backfillAgentSpec(await readRow(agentId), { dryRun: false })

    expect(outcome).toMatchObject({ status: 'needs_review', reason: 'invalid_spec' })
    expect(modelCalls).toBe(2)
    const row = await readRow(agentId)
    expect(row.spec).toBeNull()
    expect(row.staleFromStep).toBe('prd')
  })

  it('writes no spec when it declares a different number of sub-workflows than the agent runs', async () => {
    const { agentId } = await insertBuiltAgent()
    modelReplies.push(JSON.stringify(SPEC_WITHOUT_SUB))

    const outcome = await backfillAgentSpec(await readRow(agentId), { dryRun: false })

    expect(outcome).toMatchObject({ status: 'needs_review', reason: 'workflow_mismatch' })
    const row = await readRow(agentId)
    expect(row.spec).toBeNull()
    expect(row.specWorkflowIds).toBeNull()
    expect(row.workflowFolderId).toBeNull()
  })

  it('writes nothing on a dry run', async () => {
    const { agentId, mainId } = await insertBuiltAgent()
    modelReplies.push(JSON.stringify(SPEC_WITH_SUB))

    const outcome = await backfillAgentSpec(await readRow(agentId), { dryRun: true })

    expect(outcome).toMatchObject({ status: 'backfilled', moved: [mainId] })
    const row = await readRow(agentId)
    expect(row.spec).toBeNull()
    expect(row.specRevision).toBe(0)
    expect(row.workflowFolderId).toBeNull()
    const versions = await db
      .select()
      .from(agentBuilderUiVersion)
      .where(eq(agentBuilderUiVersion.agentId, agentId))
    expect(versions).toHaveLength(0)
  })

  it('maps the spec onto the built agent, gathers its workflows, and keeps the old UI as version 1', async () => {
    const { agentId, mainId, subId, userFolderId } = await insertBuiltAgent()
    const before = await readRow(agentId)
    modelReplies.push(JSON.stringify(SPEC_WITH_SUB))

    const outcome = await backfillAgentSpec(before, { dryRun: false })

    expect(outcome).toMatchObject({
      status: 'backfilled',
      revision: 1,
      workflows: { main: mainId, scorer: subId },
      moved: [mainId],
      leftInUserFolder: [subId],
      uiVersionSeeded: true,
    })
    const row = await readRow(agentId)
    expect(row.specRevision).toBe(1)
    expect(row.compiledSpecRevision).toBe(1)
    expect(row.specWorkflowIds).toEqual({ main: mainId, scorer: subId })
    expect(row.prdPath).toBe(before.prdPath)

    const spec = agentSpecSchema.parse(row.spec)
    expect(spec.examples).toEqual([
      {
        input: { company: 'Acme Logistics' },
        expectation: 'Scores a spreadsheet-heavy logistics firm',
      },
    ])
    expect(spec.output).toMatchObject({
      kind: 'structured',
      schema: { properties: { score: { type: 'number' }, verdict: { type: 'string' } } },
    })
    expect(spec.workflows.find((entry) => entry.id === 'scorer')?.inputs).toEqual([
      { key: 'company_name', label: 'company_name', type: 'string', required: false },
    ])

    const placed = await db
      .select({ id: workflow.id, folderId: workflow.folderId })
      .from(workflow)
      .where(inArray(workflow.id, [mainId, subId]))
    const folderOf = new Map(placed.map((item) => [item.id, item.folderId]))
    expect(folderOf.get(mainId)).toBe(row.workflowFolderId)
    expect(folderOf.get(subId)).toBe(userFolderId)

    const [version] = await db
      .select()
      .from(agentBuilderUiVersion)
      .where(eq(agentBuilderUiVersion.agentId, agentId))
    expect(version).toMatchObject({ version: 1, tier: 'legacy', specRevision: 1 })
    expect(version.spec).toEqual(LEGACY_UI.spec)
    expect(row.uiResult).toMatchObject({ version: 1, specRevision: 1 })

    const restored = await restoreRoute(
      new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/ui/versions`, {
        method: 'POST',
        body: JSON.stringify({ workspaceId, version: 1 }),
        headers: { 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ agentId }) }
    )
    expect(restored.status).toBe(200)
    const body = await restored.json()
    expect(body.result.spec).toEqual(LEGACY_UI.spec)
    expect(body.result.version).toBe(2)
  })
})
