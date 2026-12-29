/**
 * Agent UI compile, revise, version list, and restore against real Postgres through the session
 * routes. Only the model is scripted. Covers: workspace role and the feature switch gate every
 * write; copy the model invents for fields the spec lacks is dropped; a revision against an
 * older version, or the loser of two concurrent revisions, saves nothing; a data change is only
 * proposed; a layout switch moves `spec.ui` and the UI together and a restore moves both back;
 * a rebuild after the saved UI was cleared keeps the latest copy; only 30 versions are kept.
 */
import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import { agentBuilder, agentBuilderUiVersion, permissions, user, workspace } from '@sim/db/schema'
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
import { asc, eq, inArray } from 'drizzle-orm'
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

import type { AgentSpec } from '@/lib/agent-builder/spec'
import { POST as compileRoute } from '@/app/api/agent-builder/[agentId]/ui/compile/route'
import { POST as reviseRoute } from '@/app/api/agent-builder/[agentId]/ui/revise/route'
import {
  GET as listVersionsRoute,
  POST as restoreRoute,
} from '@/app/api/agent-builder/[agentId]/ui/versions/route'

let storageRoot = ''

const writerId = generateId()
const readerId = generateId()
const workspaceId = generateId()
const fixtureUserIds = [writerId, readerId]

const SPEC: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: 'Keyword research',
  goal: 'Return ranked keyword ideas for a seed topic',
  successCriteria: 'Ten relevant keywords with volume',
  primaryUser: 'Content marketer',
  nonGoals: [],
  inputs: [{ key: 'topic', label: 'Topic', type: 'string', required: true }],
  output: {
    kind: 'structured',
    schema: {
      type: 'object',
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
  steps: [{ id: 'research', purpose: 'Look up keyword volumes', toolIds: [] }],
  tools: [],
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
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

function signIn(userId: string) {
  authMockFns.mockGetSession.mockResolvedValue({
    user: { id: userId, name: 'Fixture', email: `${userId}@agent-ui.test` },
    session: { id: generateId() },
  })
}

function post(
  handler: typeof compileRoute,
  agentId: string,
  suffix: string,
  body: Record<string, unknown>
) {
  return handler(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/ui/${suffix}`, {
      method: 'POST',
      body: JSON.stringify({ workspaceId, ...body }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

const compile = (agentId: string, body: Record<string, unknown> = {}) =>
  post(compileRoute, agentId, 'compile', body)
const revise = (agentId: string, message: string, baseVersion: number) =>
  post(reviseRoute, agentId, 'revise', { message, baseVersion })
const restore = (agentId: string, version: number) =>
  post(restoreRoute, agentId, 'versions', { version })

function listVersions(agentId: string) {
  return listVersionsRoute(
    new NextRequest(
      `http://localhost:3000/api/agent-builder/${agentId}/ui/versions?workspaceId=${workspaceId}`
    ),
    { params: Promise.resolve({ agentId }) }
  )
}

async function insertAgent(overrides: Partial<typeof agentBuilder.$inferInsert> = {}) {
  const id = generateId()
  await db.insert(agentBuilder).values({
    id,
    agentName: SPEC.name,
    goals: SPEC.goal,
    userId: writerId,
    createdBy: writerId,
    workspaceId,
    spec: SPEC,
    specRevision: 1,
    testCasesResult: {
      docFilePath: 'agent-builder/keyword-research/test-cases/keyword-research-test-cases.md',
      docFileName: 'keyword-research-test-cases.md',
      docContent: 'passed',
      testCases: [
        {
          index: 1,
          title: 'Example 1',
          description: 'CRM keywords ranked by volume',
          inputPayload: '{"input":{"topic":"crm"}}',
          statusCode: 200,
          outputBody: '{"keywords":[]}',
          inputFilePath: '',
          outputFilePath: '',
          verdict: 'pass',
          status: 'ran',
          exampleIndex: 0,
          source: 'example',
        },
      ],
    },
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
      uiResult: agentBuilder.uiResult,
    })
    .from(agentBuilder)
    .where(eq(agentBuilder.id, id))
  return row
}

async function versionRows(agentId: string) {
  return db
    .select({
      version: agentBuilderUiVersion.version,
      tier: agentBuilderUiVersion.tier,
      layout: agentBuilderUiVersion.layout,
    })
    .from(agentBuilderUiVersion)
    .where(eq(agentBuilderUiVersion.agentId, agentId))
    .orderBy(asc(agentBuilderUiVersion.version))
}

async function compiledAgent() {
  const agentId = await insertAgent()
  signIn(writerId)
  modelReplies.push('{}')
  const response = await compile(agentId)
  expect(response.status).toBe(200)
  return agentId
}

describe('agent UI routes', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-ui-'))
    setUploadDirServer(storageRoot)
    const now = new Date()
    await db.insert(user).values(
      fixtureUserIds.map((id) => ({
        id,
        name: 'Agent UI fixture',
        email: `${id}@agent-ui.test`,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      }))
    )
    await insertWorkspaceFixture(db, [
      { id: workspaceId, name: 'Agent UI', ownerId: writerId, billedAccountUserId: writerId },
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
    ])
  }, 30_000)

  afterAll(async () => {
    await db.delete(agentBuilder).where(eq(agentBuilder.workspaceId, workspaceId))
    await db.delete(permissions).where(eq(permissions.entityId, workspaceId))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId]))
    await db.delete(user).where(inArray(user.id, fixtureUserIds))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
  })

  beforeEach(() => {
    modelReplies.length = 0
    modelCalls = 0
  })

  it('refuses a build from a read-only member', async () => {
    const agentId = await insertAgent()

    signIn(readerId)
    expect((await compile(agentId)).status).toBe(403)

    expect(await versionRows(agentId)).toEqual([])
    expect((await readAgent(agentId)).uiResult).toBeNull()
  })

  it('refuses a build for an agent with no spec', async () => {
    const agentId = await insertAgent({ spec: null, specRevision: 0 })
    signIn(writerId)

    expect((await compile(agentId)).status).toBe(400)
    expect(await versionRows(agentId)).toEqual([])
  })

  it('builds version 1 with the model copy and drops fields the spec does not have', async () => {
    const agentId = await insertAgent()
    signIn(writerId)
    modelReplies.push(JSON.stringify({ title: 'Keyword finder', columns: ['volume', 'invented'] }))

    const response = await compile(agentId)

    expect(response.status).toBe(200)
    const { result } = await response.json()
    expect(result).toMatchObject({ version: 1, specRevision: 1 })
    expect(result.slots).toMatchObject({ title: 'Keyword finder', columns: ['volume'] })
    expect(await versionRows(agentId)).toEqual([{ version: 1, tier: 'compile', layout: 'cards' }])
  })

  it('saves a text edit as a new version that carries the request and reply', async () => {
    const agentId = await compiledAgent()
    modelReplies.push(
      JSON.stringify({ tier: 'slots', reply: 'Renamed.', slots: { runLabel: 'Find keywords' } })
    )

    const response = await revise(agentId, 'Rename the run button', 1)

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toMatchObject({ tier: 'slots', changedSlots: ['runLabel'], issues: [] })
    expect(body.result).toMatchObject({ version: 2, slots: { runLabel: 'Find keywords' } })
    const listed = await (await listVersions(agentId)).json()
    expect(listed.versions).toMatchObject([
      { version: 2, tier: 'slots', request: 'Rename the run button', reply: 'Renamed.' },
      { version: 1, tier: 'compile', request: null },
    ])
  })

  it('refuses a revision against an older version without asking the model', async () => {
    const agentId = await compiledAgent()
    modelReplies.push(JSON.stringify({ tier: 'slots', reply: 'Ok', slots: { runLabel: 'Go' } }))
    expect((await revise(agentId, 'Rename the run button', 1)).status).toBe(200)
    const callsBefore = modelCalls

    const stale = await revise(agentId, 'Rename it again', 1)

    expect(stale.status).toBe(409)
    expect(modelCalls).toBe(callsBefore)
    expect((await versionRows(agentId)).map((row) => row.version)).toEqual([1, 2])
  })

  it('lands exactly one of two concurrent revisions of the same version', async () => {
    const agentId = await compiledAgent()
    modelReplies.push(
      JSON.stringify({ tier: 'slots', reply: 'A', slots: { runLabel: 'First' } }),
      JSON.stringify({ tier: 'slots', reply: 'B', slots: { runLabel: 'Second' } })
    )

    const responses = await Promise.all([
      revise(agentId, 'Call it First', 1),
      revise(agentId, 'Call it Second', 1),
    ])

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409])
    expect((await versionRows(agentId)).map((row) => row.version)).toEqual([1, 2])
  })

  it('returns a data change as a proposal and leaves the spec and UI alone', async () => {
    const agentId = await compiledAgent()
    const before = await readAgent(agentId)
    modelReplies.push(
      JSON.stringify({
        tier: 'data',
        reply: 'That needs the agent to return a difficulty.',
        summary: 'Return a difficulty score per keyword',
        dataChange: {
          output: {
            ...SPEC.output,
            schema: {
              type: 'object',
              properties: {
                keywords: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      keyword: { type: 'string' },
                      volume: { type: 'number' },
                      difficulty: { type: 'number' },
                    },
                  },
                },
              },
            },
          },
        },
      })
    )

    const response = await revise(agentId, 'Show keyword difficulty', 1)

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.tier).toBe('data')
    expect(body.proposal.spec.output.schema.properties.keywords.items.properties).toHaveProperty(
      'difficulty'
    )
    const after = await readAgent(agentId)
    expect(after.specRevision).toBe(before.specRevision)
    expect(after.spec).toEqual(before.spec)
    expect((await versionRows(agentId)).map((row) => row.version)).toEqual([1])
  })

  it('switches the layout in the spec and the UI together, and a restore switches it back', async () => {
    const agentId = await compiledAgent()
    modelReplies.push(JSON.stringify({ tier: 'layout', reply: 'Now a table.', result: 'table' }))

    const switched = await revise(agentId, 'Show it as a table', 1)

    expect(switched.status).toBe(200)
    const afterSwitch = await readAgent(agentId)
    expect(afterSwitch.spec).toMatchObject({ ui: { result: 'table' } })
    expect(afterSwitch.specRevision).toBe(2)
    expect(afterSwitch.uiResult).toMatchObject({ version: 2, specRevision: 2 })
    expect(afterSwitch.staleFromStep).toBeNull()

    const restored = await restore(agentId, 1)

    expect(restored.status).toBe(200)
    const afterRestore = await readAgent(agentId)
    expect(afterRestore.spec).toMatchObject({ ui: { result: 'cards' } })
    expect(afterRestore.uiResult).toMatchObject({ version: 3, specRevision: 3 })
    expect(await versionRows(agentId)).toEqual([
      { version: 1, tier: 'compile', layout: 'cards' },
      { version: 2, tier: 'layout', layout: 'table' },
      { version: 3, tier: 'restore', layout: 'cards' },
    ])
  })

  it('keeps the latest copy when the saved UI was cleared by a workflow rebuild', async () => {
    const agentId = await insertAgent()
    signIn(writerId)
    modelReplies.push(JSON.stringify({ title: 'Custom title' }))
    expect((await compile(agentId)).status).toBe(200)
    await db.update(agentBuilder).set({ uiResult: null }).where(eq(agentBuilder.id, agentId))

    const rebuilt = await compile(agentId)

    expect(rebuilt.status).toBe(200)
    expect((await rebuilt.json()).result.slots).toMatchObject({ title: 'Custom title' })
    expect(modelCalls).toBe(1)
  })

  it('keeps only the latest 30 versions', async () => {
    const agentId = await compiledAgent()
    for (let attempt = 0; attempt < 31; attempt++) {
      expect((await compile(agentId)).status).toBe(200)
    }

    const versions = (await versionRows(agentId)).map((row) => row.version)
    expect(versions).toHaveLength(30)
    expect(versions[0]).toBe(3)
    expect(versions.at(-1)).toBe(32)
  }, 60_000)
})
