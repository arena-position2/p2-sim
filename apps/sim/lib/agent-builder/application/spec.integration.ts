/**
 * Agent spec reads and writes against real Postgres through the session route: workspace role
 * gates both, a spec that breaks its own rules is refused, a write that read an old revision is
 * refused (including two concurrent saves of the same revision), an edit marks the earliest
 * built step it invalidates, and the PRD rendered from a spec is the one the UI step reads. The
 * PRD file in workspace Files (local object storage) always holds the latest saved spec, and a
 * save whose file write fails stores no spec. Renaming the spec renames the agent, its folder,
 * and its workflows; an edit that leaves the name alone renames nothing. A Purpose goal edit
 * returns the agent to Clarify (a goal the spec cannot hold is refused) and keeps stored
 * examples when the input keys still match, and Tools deriving its list leaves an earlier
 * stale PRD step in place.
 */
import { mkdtempSync, writeFileSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import {
  agentBuilder,
  folder,
  permissions,
  user,
  userStats,
  workflow,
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
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth', () => authMock)
vi.mock('@/lib/realtime/notify', () => realtimeNotifyMock)
vi.mock('@/lib/posthog/server', () => posthogServerMock)
vi.mock('@/lib/uploads/core/setup.server', () => uploadsSetupMock)

import { type AgentSpec, renderAgentPrd } from '@/lib/agent-builder/spec'
import { buildUiContract } from '@/lib/app-builder/ui-contract'
import { findWorkspaceFileFolderIdByPath } from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { PATCH as patchAgent } from '@/app/api/agent-builder/[agentId]/route'
import { GET, PUT } from '@/app/api/agent-builder/[agentId]/spec/route'
import { GET as getTools } from '@/app/api/agent-builder/[agentId]/tools/route'

let storageRoot = ''

const writerId = generateId()
const readerId = generateId()
const outsiderId = generateId()
const workspaceId = generateId()
const otherWorkspaceId = generateId()
const fixtureUserIds = [writerId, readerId, outsiderId]

const RUN_ONCE_SPEC: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: 'Keyword research',
  goal: 'Return ranked keyword ideas for a seed topic',
  successCriteria: 'Ten relevant keywords with volume in under a minute',
  primaryUser: 'Content marketer',
  nonGoals: ['Publishing content'],
  inputs: [{ key: 'topic', label: 'Topic', type: 'string', required: true, example: 'crm' }],
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
      required: ['keywords'],
      properties: {
        keywords: {
          type: 'array',
          items: {
            type: 'object',
            properties: { keyword: { type: 'string' }, volume: { type: 'number' } },
          },
        },
      },
    },
    listPath: 'keywords',
  },
  steps: [{ id: 'research', purpose: 'Look up keyword volumes', toolIds: ['semrush'] }],
  tools: [{ blockType: 'semrush', purpose: 'Keyword volumes' }],
  guardrails: { mustAlways: [], mustNever: ['Invent volumes'], autonomy: 'suggest' },
  ui: { interaction: 'run-once', result: 'cards' },
  examples: [{ input: { topic: 'crm' }, expectation: 'CRM keywords ranked by volume' }],
  workflows: [
    {
      id: 'main',
      role: 'main',
      name: 'Keyword research',
      purpose: 'Research',
      stepIds: ['research'],
    },
  ],
}

const CHAT_SPEC: AgentSpec = {
  ...RUN_ONCE_SPEC,
  class: 'chat',
  name: 'Support assistant',
  inputs: [{ key: 'message', label: 'Message', type: 'string', required: true }],
  output: { kind: 'stream' },
  ui: { interaction: 'chat', result: 'prose' },
  examples: [{ input: { message: 'How do I reset my password?' }, expectation: 'Reset steps' }],
}

function signIn(userId: string) {
  authMockFns.mockGetSession.mockResolvedValue({
    user: { id: userId, name: 'Fixture', email: `${userId}@agent-spec.test` },
    session: { id: generateId() },
  })
}

function getSpec(agentId: string, targetWorkspaceId = workspaceId) {
  return GET(
    new NextRequest(
      `http://localhost:3000/api/agent-builder/${agentId}/spec?workspaceId=${targetWorkspaceId}`
    ),
    { params: Promise.resolve({ agentId }) }
  )
}

function putSpec(agentId: string, spec: unknown, expectedRevision: number) {
  return PUT(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/spec`, {
      method: 'PUT',
      body: JSON.stringify({ workspaceId, spec, expectedRevision }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

function patchPurpose(agentId: string, agentName: string, goals: string) {
  return patchAgent(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ workspaceId, agentName, goals }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

function readTools(agentId: string) {
  return getTools(
    new NextRequest(
      `http://localhost:3000/api/agent-builder/${agentId}/tools?workspaceId=${workspaceId}`
    ),
    { params: Promise.resolve({ agentId }) }
  )
}

async function insertAgent(overrides: Partial<typeof agentBuilder.$inferInsert> = {}) {
  const id = generateId()
  await db.insert(agentBuilder).values({
    id,
    agentName: 'Spec fixture',
    goals: 'Fixture goal',
    userId: writerId,
    createdBy: writerId,
    workspaceId,
    ...overrides,
  })
  return id
}

async function readAgent(id: string) {
  const [row] = await db
    .select({
      spec: agentBuilder.spec,
      specRevision: agentBuilder.specRevision,
      staleFromStep: agentBuilder.staleFromStep,
      requirements: agentBuilder.requirements,
      goals: agentBuilder.goals,
    })
    .from(agentBuilder)
    .where(eq(agentBuilder.id, id))
  return row
}

async function readPrdFile(agentId: string): Promise<string | null> {
  const [row] = await db
    .select({ prdPath: agentBuilder.prdPath })
    .from(agentBuilder)
    .where(eq(agentBuilder.id, agentId))
  if (!row?.prdPath) return null
  const segments = row.prdPath.split('/')
  const fileName = segments.pop() ?? ''
  const folderId = await findWorkspaceFileFolderIdByPath(workspaceId, segments)
  const file = await getWorkspaceFileByName(workspaceId, fileName, { folderId: folderId ?? null })
  if (!file) return null
  return (await fetchWorkspaceFileBuffer(file, { maxBytes: 1024 * 1024 })).toString('utf-8')
}

describe('agent spec route', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-spec-'))
    setUploadDirServer(storageRoot)
    const now = new Date()
    await db.insert(user).values(
      fixtureUserIds.map((id) => ({
        id,
        name: 'Agent spec fixture',
        email: `${id}@agent-spec.test`,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      }))
    )
    await db
      .insert(userStats)
      .values(fixtureUserIds.map((id) => ({ id: generateId(), userId: id })))
    await insertWorkspaceFixture(db, [
      { id: workspaceId, name: 'Agent spec', ownerId: writerId, billedAccountUserId: writerId },
      { id: otherWorkspaceId, name: 'Other', ownerId: writerId, billedAccountUserId: writerId },
    ])
    await db.insert(permissions).values([
      {
        id: generateId(),
        entityType: 'workspace',
        entityId: workspaceId,
        userId: writerId,
        permissionType: 'write' as const,
      },
      {
        id: generateId(),
        entityType: 'workspace',
        entityId: workspaceId,
        userId: readerId,
        permissionType: 'read' as const,
      },
      {
        id: generateId(),
        entityType: 'workspace',
        entityId: otherWorkspaceId,
        userId: writerId,
        permissionType: 'write' as const,
      },
    ])
  }, 30_000)

  afterAll(async () => {
    await db
      .delete(agentBuilder)
      .where(inArray(agentBuilder.workspaceId, [workspaceId, otherWorkspaceId]))
    await db.delete(workflow).where(eq(workflow.workspaceId, workspaceId))
    await db.delete(folder).where(eq(folder.workspaceId, workspaceId))
    await db
      .delete(permissions)
      .where(inArray(permissions.entityId, [workspaceId, otherWorkspaceId]))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId, otherWorkspaceId]))
    await db.delete(userStats).where(inArray(userStats.userId, fixtureUserIds))
    await db.delete(user).where(inArray(user.id, fixtureUserIds))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
  })

  it('refuses a non-member read and a read-only member write, and stores nothing', async () => {
    const agentId = await insertAgent()

    signIn(outsiderId)
    expect((await getSpec(agentId)).status).toBe(403)

    signIn(readerId)
    expect((await getSpec(agentId)).status).toBe(200)
    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(403)

    expect(await readAgent(agentId)).toMatchObject({ spec: null, specRevision: 0 })
  })

  it('answers 404 for an agent in another workspace or one that was deleted', async () => {
    const foreignId = await insertAgent({ workspaceId: otherWorkspaceId })
    const deletedId = await insertAgent({ deletedAt: new Date() })
    signIn(writerId)

    expect((await getSpec(foreignId)).status).toBe(404)
    expect((await putSpec(deletedId, RUN_ONCE_SPEC, 0)).status).toBe(404)
    expect(await readAgent(deletedId)).toMatchObject({ spec: null, specRevision: 0 })
  })

  it.each([
    ['a chat agent with a structured output', { ...CHAT_SPEC, output: RUN_ONCE_SPEC.output }],
    ['a step that uses an unlisted tool', { ...RUN_ONCE_SPEC, tools: [] }],
    [
      'a step that belongs to no workflow',
      { ...RUN_ONCE_SPEC, workflows: [{ ...RUN_ONCE_SPEC.workflows[0], stepIds: [] }] },
    ],
    [
      'a listPath that is not an array',
      { ...RUN_ONCE_SPEC, output: { ...RUN_ONCE_SPEC.output, listPath: 'missing' } },
    ],
    [
      'two main workflows',
      {
        ...RUN_ONCE_SPEC,
        workflows: [
          RUN_ONCE_SPEC.workflows[0],
          { id: 'second', role: 'main', name: 'Second', purpose: 'Second', stepIds: [] },
        ],
      },
    ],
    [
      'an example missing a required input',
      { ...RUN_ONCE_SPEC, examples: [{ input: {}, expectation: 'Anything' }] },
    ],
  ])('refuses %s with 400 and stores nothing', async (_label, spec) => {
    const agentId = await insertAgent()
    signIn(writerId)

    expect((await putSpec(agentId, spec, 0)).status).toBe(400)
    expect(await readAgent(agentId)).toMatchObject({ spec: null, specRevision: 0 })
  })

  it('refuses a write that read an older revision and keeps the newer spec', async () => {
    const agentId = await insertAgent()
    signIn(writerId)

    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
    const stale = await putSpec(agentId, { ...RUN_ONCE_SPEC, name: 'Overwritten' }, 0)

    expect(stale.status).toBe(409)
    const row = await readAgent(agentId)
    expect(row.specRevision).toBe(1)
    expect(row.spec).toMatchObject({ name: RUN_ONCE_SPEC.name })
  })

  it('keeps the PRD file on the latest saved spec, and a refused save leaves it alone', async () => {
    const agentId = await insertAgent()
    signIn(writerId)
    const renamed = { ...RUN_ONCE_SPEC, name: 'Renamed research' }

    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
    expect(await readPrdFile(agentId)).toBe(renderAgentPrd(RUN_ONCE_SPEC))
    expect((await putSpec(agentId, renamed, 1)).status).toBe(200)
    expect((await putSpec(agentId, { ...RUN_ONCE_SPEC, name: 'Late writer' }, 1)).status).toBe(409)

    expect(await readPrdFile(agentId)).toBe(renderAgentPrd(renamed))
  })

  it('stores no spec when the PRD file cannot be written', async () => {
    const agentId = await insertAgent()
    signIn(writerId)
    const blockedRoot = path.join(storageRoot, 'not-a-directory')
    writeFileSync(blockedRoot, '')
    setUploadDirServer(blockedRoot)

    try {
      expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(500)
    } finally {
      setUploadDirServer(storageRoot)
    }
    expect(await readAgent(agentId)).toMatchObject({ spec: null, specRevision: 0 })
  })

  it('lets exactly one of two concurrent saves of the same revision win', async () => {
    const agentId = await insertAgent()
    signIn(writerId)

    const responses = await Promise.all([
      putSpec(agentId, { ...RUN_ONCE_SPEC, name: 'First writer' }, 0),
      putSpec(agentId, { ...RUN_ONCE_SPEC, name: 'Second writer' }, 0),
    ])

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409])
    const winner = responses.find((response) => response.status === 200)
    const body = await winner?.json()
    const row = await readAgent(agentId)
    expect(row.specRevision).toBe(1)
    expect(row.spec).toMatchObject({ name: body.spec.name })
  })

  it('marks nothing stale on an agent with no built artifact', async () => {
    const agentId = await insertAgent()
    signIn(writerId)

    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
    const edited = await putSpec(
      agentId,
      {
        ...RUN_ONCE_SPEC,
        tools: [...RUN_ONCE_SPEC.tools, { blockType: 'exa', purpose: 'Search' }],
      },
      1
    )

    expect(edited.status).toBe(200)
    expect(await readAgent(agentId)).toMatchObject({ specRevision: 2, staleFromStep: null })
  })

  it.each([
    [
      'a tools edit',
      { tools: [...RUN_ONCE_SPEC.tools, { blockType: 'exa', purpose: 'Search' }] },
      null,
      'tools',
    ],
    [
      'an examples edit',
      { examples: [{ input: { topic: 'seo' }, expectation: 'SEO terms' }] },
      null,
      'test',
    ],
    ['a UI edit', { ui: { interaction: 'run-once', result: 'table' } }, null, 'ui'],
    ['a rename', { name: 'Renamed agent' }, null, null],
    [
      'a UI edit after an earlier workflow edit',
      { ui: { interaction: 'run-once', result: 'table' } },
      'workflow',
      'workflow',
    ],
  ] as const)(
    'marks the earliest invalidated step after %s on a built agent',
    async (_label, change, existingStale, expected) => {
      const agentId = await insertAgent({ workflowId: generateId() })
      signIn(writerId)
      expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
      if (existingStale) {
        await db
          .update(agentBuilder)
          .set({ staleFromStep: existingStale })
          .where(eq(agentBuilder.id, agentId))
      }

      const response = await putSpec(agentId, { ...RUN_ONCE_SPEC, ...change }, 1)

      expect(response.status).toBe(200)
      expect((await response.json()).staleFromStep).toBe(expected)
      expect((await readAgent(agentId)).staleFromStep).toBe(expected)
    }
  )

  it.each([
    ['run-once', RUN_ONCE_SPEC],
    ['chat', CHAT_SPEC],
  ])('serves a %s PRD whose screen the UI step reads back from the spec', async (_label, spec) => {
    const agentId = await insertAgent()
    signIn(writerId)
    expect((await putSpec(agentId, spec, 0)).status).toBe(200)

    const response = await getSpec(agentId)
    expect(response.status).toBe(200)
    const body = await response.json()
    const contract = buildUiContract({ prdText: body.prdMarkdown, bindingContract: null })

    expect(body.revision).toBe(1)
    expect({ interaction: contract.interaction, result: contract.result }).toEqual(spec.ui)
  })

  async function insertBuiltAgent(agentName: string) {
    const folderId = generateId()
    const workflowId = generateId()
    const now = new Date()
    await db.insert(folder).values({
      id: folderId,
      resourceType: 'workflow',
      name: agentName,
      userId: writerId,
      workspaceId,
    })
    await db.insert(workflow).values({
      id: workflowId,
      userId: writerId,
      workspaceId,
      folderId,
      name: agentName,
      lastSynced: now,
      createdAt: now,
      updatedAt: now,
    })
    const agentId = await insertAgent({
      agentName,
      workflowFolderId: folderId,
      workflowId,
      specWorkflowIds: { main: workflowId },
    })
    return { agentId, folderId, workflowId }
  }

  async function readNames(ids: { agentId: string; folderId: string; workflowId: string }) {
    const [agent] = await db
      .select({ name: agentBuilder.agentName })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, ids.agentId))
    const [folderRow] = await db
      .select({ name: folder.name })
      .from(folder)
      .where(eq(folder.id, ids.folderId))
    const [workflowRow] = await db
      .select({ name: workflow.name })
      .from(workflow)
      .where(eq(workflow.id, ids.workflowId))
    return { agent: agent?.name, folder: folderRow?.name, workflow: workflowRow?.name }
  }

  it('renames the agent, its folder, and its workflow when the spec name changes', async () => {
    const ids = await insertBuiltAgent(`Research ${generateId().slice(0, 6)}`)
    signIn(writerId)
    const original = { ...RUN_ONCE_SPEC, name: (await readNames(ids)).agent ?? '' }
    expect((await putSpec(ids.agentId, original, 0)).status).toBe(200)
    const renamed = `Renamed ${generateId().slice(0, 6)}`

    expect((await putSpec(ids.agentId, { ...original, name: renamed }, 1)).status).toBe(200)

    expect(await readNames(ids)).toEqual({ agent: renamed, folder: renamed, workflow: renamed })
  })

  it('keeps the agent name when an edit leaves the spec name as it was', async () => {
    const agentName = `Display ${generateId().slice(0, 6)}`
    const ids = await insertBuiltAgent(agentName)
    signIn(writerId)
    expect((await putSpec(ids.agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)

    const edited = {
      ...RUN_ONCE_SPEC,
      guardrails: { ...RUN_ONCE_SPEC.guardrails, mustAlways: ['Cite'] },
    }
    expect((await putSpec(ids.agentId, edited, 1)).status).toBe(200)

    expect(await readNames(ids)).toEqual({
      agent: agentName,
      folder: agentName,
      workflow: agentName,
    })
  })

  it('returns a Purpose goal edit to Clarify and keeps stored examples when inputs still match', async () => {
    const requirements = {
      agentClass: 'run-once' as const,
      items: [
        { id: 'agent_class' as const, status: 'answered' as const, summary: 'Settled' },
        { id: 'outcome' as const, status: 'answered' as const, summary: 'Settled' },
        { id: 'inputs' as const, status: 'answered' as const, summary: 'Settled' },
        { id: 'output' as const, status: 'answered' as const, summary: 'Settled' },
        { id: 'external_effects' as const, status: 'answered' as const, summary: 'Settled' },
        { id: 'examples' as const, status: 'answered' as const, summary: '2 examples' },
      ],
      inputs: [{ key: 'topic', label: 'Topic', type: 'string' as const, required: true }],
      examples: [
        { input: { topic: 'crm' }, expectation: 'CRM keywords' },
        { input: { topic: 'seo' }, expectation: 'SEO keywords' },
      ],
      messageCount: 2,
    }
    const agentId = await insertAgent({ workflowId: generateId(), requirements })
    signIn(writerId)
    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
    const goal = 'Return ranked long-tail keyword ideas for a seed topic'

    const response = await patchPurpose(agentId, 'Spec fixture', goal)

    expect(response.status).toBe(200)
    expect((await response.json()).agent.staleFromStep).toBe('prd')
    const row = await readAgent(agentId)
    expect(row).toMatchObject({ specRevision: 1, staleFromStep: 'prd', goals: goal })
    expect((row.spec as AgentSpec).goal).toBe(RUN_ONCE_SPEC.goal)
    expect(row.requirements).toMatchObject({
      inputs: requirements.inputs,
      examples: requirements.examples,
      messageCount: 3,
    })
    expect(await readPrdFile(agentId)).toBe(renderAgentPrd(RUN_ONCE_SPEC))
  })

  it('refuses a Purpose goal longer than the spec holds and stores nothing', async () => {
    const agentId = await insertAgent({ workflowId: generateId() })
    signIn(writerId)
    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)

    const response = await patchPurpose(agentId, 'Spec fixture', 'x'.repeat(4_001))

    expect(response.status).toBe(400)
    const [row] = await db
      .select({ goals: agentBuilder.goals, specRevision: agentBuilder.specRevision })
      .from(agentBuilder)
      .where(eq(agentBuilder.id, agentId))
    expect(row).toEqual({ goals: 'Fixture goal', specRevision: 1 })
    expect((await readAgent(agentId)).staleFromStep).toBeNull()
  })

  it('keeps a stale PRD step when Tools derives the tool list', async () => {
    const agentId = await insertAgent({ workflowId: generateId() })
    signIn(writerId)
    expect((await putSpec(agentId, RUN_ONCE_SPEC, 0)).status).toBe(200)
    await db
      .update(agentBuilder)
      .set({ staleFromStep: 'prd', requiredTools: null })
      .where(eq(agentBuilder.id, agentId))

    const response = await readTools(agentId)

    expect(response.status).toBe(200)
    expect((await response.json()).staleFromStep).toBe('prd')
    expect((await readAgent(agentId)).staleFromStep).toBe('prd')
  })
})
