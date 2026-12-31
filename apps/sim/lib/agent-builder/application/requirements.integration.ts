/**
 * The requirements gate on PRD generation against real Postgres through the session route. The
 * model is scripted. Covers: an agent with open decisions gets a 409 listing them and the
 * assessment is stored; accepting defaults still gets a 409 while a recipient is missing; a
 * complete checklist produces a spec whose schedule, timezone, and delivery are the checklist's,
 * whatever the model wrote; a spec of the wrong class fails generation and saves nothing. A
 * run-once agent whose inputs need a real link or pasted text stays blocked until every example
 * has exactly one of those values, a pair with both values is refused, and a successful generate
 * copies the saved values into the spec with confirmedInputs. Accepting defaults still
 * refuses when examples have no stored samples.
 */
import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import { agentBuilder, permissions, user, userStats, workspace } from '@sim/db/schema'
import { deleteWorkspaceFixture, insertWorkspaceFixture } from '@sim/db/testing/workspace-fixtures'
import { authMock, authMockFns } from '@sim/testing/mocks/auth.mock'
import { featureFlagsMock, featureFlagsMockFns } from '@sim/testing/mocks/feature-flags.mock'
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

vi.mock('@/lib/auth', () => authMock)
vi.mock('@/lib/core/config/feature-flags', () => featureFlagsMock)
vi.mock('@/lib/realtime/notify', () => realtimeNotifyMock)
vi.mock('@/lib/posthog/server', () => posthogServerMock)
vi.mock('@/lib/uploads/core/setup.server', () => uploadsSetupMock)
vi.mock('@/lib/agent-builder/model-config', () => ({
  getAgentBuilderProvider: () => ({
    config: { model: 'scripted' },
    provider: {
      async *chatCompletionStream() {
        const reply = modelReplies.shift()
        if (reply === undefined) throw new Error('No scripted model reply')
        yield { type: 'text', content: reply }
      },
    },
  }),
}))

import type { RequirementsChecklist } from '@/lib/agent-builder/requirements'
import { POST as generatePrd } from '@/app/api/agent-builder/[agentId]/prd/route'
import { PUT as saveExamples } from '@/app/api/agent-builder/[agentId]/requirements/route'

const writerId = generateId()
const workspaceId = generateId()
let storageRoot = ''

const SCHEDULE = { kind: 'daily', time: '07:30', timezone: 'Asia/Kolkata' } as const

function answered(id: RequirementsChecklist['items'][number]['id']) {
  return { id, status: 'answered' as const, summary: 'Settled in the chat' }
}

const COMPLETE: RequirementsChecklist = {
  agentClass: 'background',
  items: [
    answered('agent_class'),
    answered('outcome'),
    answered('cadence'),
    answered('timezone'),
    answered('delivery'),
    answered('failure_delivery'),
    answered('external_effects'),
    { id: 'settings', status: 'defaulted', proposedDefault: 'Queue: support' },
    { id: 'output', status: 'defaulted', proposedDefault: 'A short summary' },
    { id: 'examples', status: 'answered', summary: '2 examples' },
  ],
  schedule: SCHEDULE,
  delivery: { channel: 'email', to: 'lead@acme.io' },
  failureDelivery: 'none',
  examples: [
    { input: {}, expectation: 'A short morning digest of overnight tickets' },
    { input: {}, expectation: 'A digest that says nothing new arrived' },
  ],
  messageCount: 0,
}

/** The model's spec disagrees with the checklist on schedule and delivery. */
function modelSpec(agentClass: 'background' | 'run-once' = 'background') {
  const base = {
    version: 1,
    name: 'Morning digest',
    goal: 'Summarise overnight support tickets every morning',
    successCriteria: 'A short digest',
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
    guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
    examples: [],
    workflows: [
      { id: 'main', role: 'main', name: 'Digest', purpose: 'Summarise', stepIds: ['summarise'] },
    ],
  }
  return JSON.stringify(
    agentClass === 'background'
      ? {
          ...base,
          class: 'background',
          background: { schedule: { kind: 'hourly', minute: 0 }, settings: { queue: 'support' } },
          ui: { interaction: 'ops-room', result: 'summary' },
        }
      : { ...base, class: 'run-once', ui: { interaction: 'run-once', result: 'summary' } }
  )
}

async function insertAgent(
  requirements: RequirementsChecklist | null,
  goals = 'Summarise overnight support tickets every morning'
) {
  const agentId = generateId()
  await db.insert(agentBuilder).values({
    id: agentId,
    agentName: `Digest ${agentId.slice(0, 6)}`,
    goals,
    userId: writerId,
    createdBy: writerId,
    workspaceId,
    requirements,
  })
  return agentId
}

function generate(agentId: string, body: Record<string, unknown> = {}) {
  return generatePrd(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/prd`, {
      method: 'POST',
      body: JSON.stringify({ workspaceId, ...body }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

function putExamples(agentId: string, examples: RequirementsChecklist['examples']) {
  return saveExamples(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/requirements`, {
      method: 'PUT',
      body: JSON.stringify({ workspaceId, examples }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

const ARTICLE_GOAL = 'Enhance an article the user pastes as text or a link, and return AEO gaps'

const RUN_ONCE: RequirementsChecklist = {
  agentClass: 'run-once',
  items: [
    answered('agent_class'),
    answered('outcome'),
    answered('inputs'),
    answered('output'),
    answered('external_effects'),
    { id: 'examples', status: 'missing' },
  ],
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
  messageCount: 0,
}

function runOnceSpec() {
  return JSON.stringify({
    version: 1,
    class: 'run-once',
    name: 'AEO enhancer',
    goal: ARTICLE_GOAL,
    successCriteria: 'Lists the gaps',
    primaryUser: 'Editor',
    nonGoals: [],
    inputs: [
      { key: 'article_url', label: 'Article link', type: 'string', required: true, format: 'url' },
      {
        key: 'article_text',
        label: 'Article text',
        type: 'string',
        required: true,
        format: 'verbatim',
      },
    ],
    output: {
      kind: 'structured',
      schema: {
        type: 'object',
        properties: { gaps: { type: 'array', items: { type: 'string' } } },
        required: ['gaps'],
      },
    },
    steps: [{ id: 'enhance', purpose: 'Find AEO gaps', toolIds: [] }],
    tools: [],
    guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
    examples: [
      { input: { article_url: null, article_text: null }, expectation: 'Lists gaps' },
      { input: { article_url: null, article_text: null }, expectation: 'Lists gaps' },
    ],
    ui: { interaction: 'run-once', result: 'summary' },
    workflows: [
      { id: 'main', role: 'main', name: 'Enhance', purpose: 'Find gaps', stepIds: ['enhance'] },
    ],
  })
}

async function readAgent(id: string) {
  const [row] = await db.select().from(agentBuilder).where(eq(agentBuilder.id, id))
  return row
}

describe('PRD requirements gate', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-requirements-'))
    setUploadDirServer(storageRoot)
    const now = new Date()
    await db.insert(user).values({
      id: writerId,
      name: 'Requirements fixture',
      email: `${writerId}@agent-requirements.test`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    })
    await db.insert(userStats).values({ id: generateId(), userId: writerId })
    await insertWorkspaceFixture(db, [
      { id: workspaceId, name: 'Requirements', ownerId: writerId, billedAccountUserId: writerId },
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
    await db.delete(permissions).where(eq(permissions.entityId, workspaceId))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId]))
    await db.delete(userStats).where(eq(userStats.userId, writerId))
    await db.delete(user).where(eq(user.id, writerId))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
  })

  beforeEach(() => {
    modelReplies.length = 0
    featureFlagsMockFns.mockIsFeatureEnabled.mockImplementation(
      async (flag: string) => flag === 'agent-builder-spec'
    )
    authMockFns.mockGetSession.mockResolvedValue({
      user: { id: writerId, name: 'Fixture', email: `${writerId}@agent-requirements.test` },
      session: { id: generateId() },
    })
  })

  it('refuses a PRD while decisions are open, lists them, and stores the assessment', async () => {
    const agentId = await insertAgent(null)
    modelReplies.push(
      JSON.stringify({
        agentClass: 'background',
        items: [answered('agent_class'), { id: 'outcome', status: 'missing' }],
        schedule: null,
        delivery: null,
        failureDelivery: null,
      })
    )

    const response = await generate(agentId)
    expect(response.status).toBe(409)
    const body = await response.json()
    expect(body.missing.map((item: { id: string }) => item.id)).toEqual(
      expect.arrayContaining([
        'outcome',
        'cadence',
        'timezone',
        'delivery',
        'failure_delivery',
        'external_effects',
      ])
    )
    expect(body.missing.map((item: { id: string }) => item.id)).not.toContain('agent_class')
    const stored = await readAgent(agentId)
    expect(stored.requirements).toMatchObject({ agentClass: 'background', messageCount: 0 })
    expect(stored.spec).toBeNull()
    expect(modelReplies).toEqual([])
  })

  it('still refuses with accepted defaults while the recipient is missing', async () => {
    const agentId = await insertAgent({
      ...COMPLETE,
      items: COMPLETE.items.map((item) =>
        item.id === 'delivery'
          ? { id: 'delivery', status: 'defaulted', proposedDefault: 'Email the requester' }
          : item
      ),
      delivery: null,
    })

    const response = await generate(agentId, { acceptDefaults: true })
    expect(response.status).toBe(409)
    expect((await response.json()).missing).toEqual([expect.objectContaining({ id: 'delivery' })])
    expect((await readAgent(agentId)).spec).toBeNull()
  })

  it('needs accepted defaults, then holds the spec to the checklist schedule and delivery', async () => {
    const agentId = await insertAgent(COMPLETE)

    const refused = await generate(agentId)
    expect(refused.status).toBe(409)
    expect((await refused.json()).missing.map((item: { id: string }) => item.id).sort()).toEqual([
      'output',
      'settings',
    ])

    modelReplies.push(modelSpec())
    const generated = await generate(agentId, { acceptDefaults: true })
    expect(generated.status).toBe(200)
    const { spec } = await readAgent(agentId)
    expect(spec).toMatchObject({
      class: 'background',
      background: {
        schedule: SCHEDULE,
        delivery: { channel: 'email', to: 'lead@acme.io' },
      },
      tools: [expect.objectContaining({ blockType: 'gmail_v2' })],
    })
  }, 30_000)

  it('still refuses accepted defaults when examples have no stored samples', async () => {
    const agentId = await insertAgent({
      ...COMPLETE,
      items: COMPLETE.items.map((item) =>
        item.id === 'examples'
          ? { id: 'examples', status: 'defaulted', proposedDefault: 'Two typical mornings' }
          : item
      ),
      examples: undefined,
    })

    const response = await generate(agentId, { acceptDefaults: true })
    expect(response.status).toBe(409)
    expect((await response.json()).missing).toEqual([expect.objectContaining({ id: 'examples' })])
    expect((await readAgent(agentId)).spec).toBeNull()
  })

  it('refuses a PRD until every example has a real link or pasted text', async () => {
    const agentId = await insertAgent(RUN_ONCE, ARTICLE_GOAL)

    const refused = await generate(agentId)
    expect(refused.status).toBe(409)
    expect((await refused.json()).missing).toEqual([expect.objectContaining({ id: 'examples' })])
    expect((await readAgent(agentId)).spec).toBeNull()
  })

  it('rejects an example that fills both the article link and the article text', async () => {
    const agentId = await insertAgent(RUN_ONCE, ARTICLE_GOAL)
    const both = {
      input: {
        article_url: 'https://www.reuters.com/world/story',
        article_text: 'The pasted article',
      },
      expectation: 'Lists the gaps',
    }

    const response = await putExamples(agentId, [both, both])
    expect(response.status).toBe(400)
    expect((await readAgent(agentId)).requirements?.examples).toBeUndefined()
  })

  it('refuses a PRD when inputs are answered without a structured list', async () => {
    const agentId = await insertAgent(
      {
        ...RUN_ONCE,
        inputs: undefined,
      },
      ARTICLE_GOAL
    )
    modelReplies.push(
      JSON.stringify({
        agentClass: 'run-once',
        items: RUN_ONCE.items,
        inputs: [],
      })
    )

    const response = await generate(agentId)
    expect(response.status).toBe(409)
    expect((await response.json()).missing).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'inputs' })])
    )
    expect((await readAgent(agentId)).spec).toBeNull()
  })

  it('copies saved example values into the spec so Test does not ask again', async () => {
    const agentId = await insertAgent(RUN_ONCE, ARTICLE_GOAL)
    const saved = await putExamples(agentId, [
      {
        input: { article_url: 'https://www.reuters.com/world/story-one', article_text: null },
        expectation: 'Lists gaps for the first article',
      },
      {
        input: { article_url: null, article_text: 'The second article the user pasted.' },
        expectation: 'Lists gaps for the pasted article',
      },
    ])
    expect(saved.status).toBe(200)
    expect((await saved.json()).readyForPrd).toBe(true)
    expect((await readAgent(agentId)).requirements).toMatchObject({
      items: expect.arrayContaining([
        expect.objectContaining({ id: 'examples', status: 'answered' }),
      ]),
    })

    modelReplies.push(runOnceSpec())
    const generated = await generate(agentId)
    expect(generated.status).toBe(200)
    const { spec } = await readAgent(agentId)
    expect(spec).toMatchObject({
      examples: [
        {
          input: {
            article_url: 'https://www.reuters.com/world/story-one',
            article_text: null,
          },
          confirmedInputs: ['article_url'],
        },
        {
          input: {
            article_url: null,
            article_text: 'The second article the user pasted.',
          },
          confirmedInputs: ['article_text'],
        },
      ],
    })
  }, 30_000)

  it('fails generation and saves nothing when the spec keeps the wrong class', async () => {
    const agentId = await insertAgent(COMPLETE)
    modelReplies.push(modelSpec('run-once'), modelSpec('run-once'))

    const response = await generate(agentId, { acceptDefaults: true })
    expect(response.status).toBe(500)
    expect(modelReplies).toEqual([])
    expect(await readAgent(agentId)).toMatchObject({ spec: null, prdPath: null })
  })
})
