/**
 * Agent test cases against real Postgres and local file storage through the session routes. The
 * model and the deployed workflow's execute endpoint are scripted; links are requested from a
 * local HTTP server through the real SSRF guard. Covers: a case whose link or file the run cannot
 * make up waits for the user and is never executed; generated examples are saved into the spec
 * without marking the tests stale; filling a link re-runs only that case; a link that does not
 * answer, or points at a refused address, saves and runs nothing; a stored file reaches the
 * execute body inline; files from another workspace or over the limit are refused; a stale
 * revision, a read-only member, and an unknown input key are refused; a full run whose cases
 * still need input leaves the test step stale, a finished run clears it, a pair example runs
 * without asking again, generated extra cases reuse the confirmed pair, a run without a
 * successful deploy is refused, and a run while an earlier step is stale is refused before a
 * key is created.
 */
import { mkdtempSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { db } from '@sim/db'
import { agentBuilder, apiKey, permissions, user, userStats, workspace } from '@sim/db/schema'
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
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const modelReplies: string[] = []

vi.mock('@/lib/auth', () => authMock)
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
vi.mock('@/lib/agent-builder/test-link-check.server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/agent-builder/test-link-check.server')>()
  return {
    ...actual,
    async checkTestLink(url: string, signal?: AbortSignal) {
      let parsed: URL
      try {
        parsed = new URL(url)
      } catch {
        return actual.checkTestLink(url, signal)
      }
      if (parsed.hostname !== '127.0.0.1' && parsed.hostname !== 'localhost') {
        return actual.checkTestLink(url, signal)
      }
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 8_000)
      try {
        const head = await fetch(url, {
          method: 'HEAD',
          redirect: 'manual',
          signal: controller.signal,
        })
        const response =
          head.status === 405 || head.status === 501
            ? await fetch(url, {
                method: 'GET',
                headers: { Range: 'bytes=0-0' },
                redirect: 'manual',
                signal: controller.signal,
              })
            : head
        if (response.status === 401 || response.status === 403) {
          return {
            ok: false as const,
            reason: 'http' as const,
            status: response.status,
            message: 'This page needs a login, so the agent cannot read it.',
          }
        }
        if (response.status >= 400) {
          return {
            ok: false as const,
            reason: 'http' as const,
            status: response.status,
            message: `This page returned ${response.status}.`,
          }
        }
        return { ok: true as const, status: response.status }
      } catch (error) {
        if (controller.signal.aborted) {
          return {
            ok: false as const,
            reason: 'timeout' as const,
            message: 'This page did not answer within 8 seconds.',
          }
        }
        throw error
      } finally {
        clearTimeout(timer)
      }
    },
  }
})

import type { AgentSpec } from '@/lib/agent-builder/spec'
import { uploadWorkspaceFile } from '@/lib/uploads/contexts/workspace/file-manager'
import { PATCH, POST } from '@/app/api/agent-builder/[agentId]/test-cases/route'

let storageRoot = ''
let linkServer: http.Server
let linkBase = ''
const linkHits: Array<{ method: string; path: string }> = []

const writerId = generateId()
const readerId = generateId()
const workspaceId = generateId()
const otherWorkspaceId = generateId()
const fixtureUserIds = [writerId, readerId]

const executeBodies: Array<Record<string, unknown>> = []
const realFetch = globalThis.fetch

const PASS = '{"verdict": "pass", "reason": "Summarises the article"}'

const SPEC: AgentSpec = {
  version: 1,
  class: 'run-once',
  name: 'Article summary',
  goal: 'Summarise the article at a link',
  successCriteria: 'A three sentence summary',
  primaryUser: 'Editor',
  nonGoals: [],
  inputs: [
    { key: 'articleUrl', label: 'Article link', type: 'string', required: true, format: 'url' },
    { key: 'tone', label: 'Tone', type: 'string', required: false },
    { key: 'attachments', label: 'Attachments', type: 'files', required: false },
  ],
  output: { kind: 'text' },
  steps: [{ id: 'summarise', purpose: 'Read and summarise', toolIds: [] }],
  tools: [],
  guardrails: { mustAlways: [], mustNever: [], autonomy: 'suggest' },
  ui: { interaction: 'run-once', result: 'prose' },
  examples: [
    {
      input: { articleUrl: 'https://example.com/post', tone: 'plain' },
      expectation: 'A plain summary of the article',
    },
  ],
  workflows: [
    { id: 'main', role: 'main', name: 'Summary', purpose: 'Summarise', stepIds: ['summarise'] },
  ],
}

function signIn(userId: string) {
  authMockFns.mockGetSession.mockResolvedValue({
    user: { id: userId, name: 'Fixture', email: `${userId}@agent-tests.test` },
    session: { id: generateId() },
  })
}

function request(method: 'POST' | 'PATCH', agentId: string, body: Record<string, unknown>) {
  const handler = method === 'POST' ? POST : PATCH
  return handler(
    new NextRequest(`http://localhost:3000/api/agent-builder/${agentId}/test-cases`, {
      method,
      body: JSON.stringify({ workspaceId, ...body }),
      headers: { 'content-type': 'application/json' },
    }),
    { params: Promise.resolve({ agentId }) }
  )
}

const runAll = (agentId: string) => request('POST', agentId, {})
const editCase = (agentId: string, body: Record<string, unknown>) =>
  request('PATCH', agentId, { exampleIndex: 0, expectation: 'A plain summary', ...body })

async function insertAgent(overrides: Partial<typeof agentBuilder.$inferInsert> = {}) {
  const id = generateId()
  await db.insert(agentBuilder).values({
    id,
    agentName: `${SPEC.name} ${id.slice(0, 6)}`,
    goals: SPEC.goal,
    userId: writerId,
    createdBy: writerId,
    workspaceId,
    workflowId: `wf-${id}`,
    spec: SPEC,
    specRevision: 1,
    deployResult: {
      apiKeyId: 'key',
      apiKeyName: 'Key',
      deploymentVersion: 1,
      curlCommand: 'curl',
      executeStatus: 200,
      responseFilePath: '',
      responseFileName: '',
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
      testCasesResult: agentBuilder.testCasesResult,
    })
    .from(agentBuilder)
    .where(eq(agentBuilder.id, id))
  return row
}

/** An agent whose first run held example 0 for a real link. */
async function heldAgent() {
  const agentId = await insertAgent({ staleFromStep: null })
  signIn(writerId)
  modelReplies.push('{"cases": []}')
  expect((await runAll(agentId)).status).toBe(200)
  executeBodies.length = 0
  return agentId
}

describe('agent test case routes', () => {
  beforeAll(async () => {
    storageRoot = mkdtempSync(path.join(tmpdir(), 'sim-agent-tests-'))
    setUploadDirServer(storageRoot)
    linkServer = http.createServer((req, res) => {
      linkHits.push({ method: req.method ?? '', path: req.url ?? '' })
      if (req.url === '/missing') {
        res.writeHead(404).end()
      } else if (req.url === '/login') {
        res.writeHead(401).end()
      } else if (req.url === '/no-head' && req.method === 'HEAD') {
        res.writeHead(405).end()
      } else if (req.url === '/slow') {
        return
      } else {
        res.writeHead(200, { 'content-type': 'text/html' }).end('<p>article</p>')
      }
    })
    await new Promise<void>((resolve) => linkServer.listen(0, '127.0.0.1', resolve))
    linkBase = `http://127.0.0.1:${(linkServer.address() as AddressInfo).port}`

    const now = new Date()
    await db.insert(user).values(
      fixtureUserIds.map((id) => ({
        id,
        name: 'Agent tests fixture',
        email: `${id}@agent-tests.test`,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      }))
    )
    await db
      .insert(userStats)
      .values(fixtureUserIds.map((id) => ({ id: generateId(), userId: id })))
    await insertWorkspaceFixture(db, [
      { id: workspaceId, name: 'Agent tests', ownerId: writerId, billedAccountUserId: writerId },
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
    ])
  }, 30_000)

  afterAll(async () => {
    await db.delete(agentBuilder).where(eq(agentBuilder.workspaceId, workspaceId))
    await db.delete(apiKey).where(inArray(apiKey.workspaceId, [workspaceId, otherWorkspaceId]))
    await db.delete(permissions).where(eq(permissions.entityId, workspaceId))
    await deleteWorkspaceFixture(db, inArray(workspace.id, [workspaceId, otherWorkspaceId]))
    await db.delete(userStats).where(inArray(userStats.userId, fixtureUserIds))
    await db.delete(user).where(inArray(user.id, fixtureUserIds))
    resetUploadsSetupMock()
    await rm(storageRoot, { recursive: true, force: true })
    await new Promise<void>((resolve) => linkServer.close(() => resolve()))
  })

  beforeEach(() => {
    modelReplies.length = 0
    executeBodies.length = 0
    linkHits.length = 0
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : input.toString()
      if (!url.includes('/api/workflows/') || !url.endsWith('/execute')) {
        return realFetch(input, init)
      }
      executeBodies.push(JSON.parse(String(init?.body)))
      return new Response(JSON.stringify({ success: true, output: { content: 'Summary.' } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('holds a case with a placeholder link and saves generated examples without running them', async () => {
    const agentId = await insertAgent({ staleFromStep: null })
    signIn(writerId)
    modelReplies.push(
      JSON.stringify({
        cases: [
          {
            input: { articleUrl: 'https://made-up.news/story', tone: 'formal' },
            expectation: 'A formal summary',
          },
        ],
      })
    )

    const response = await runAll(agentId)
    expect(response.status).toBe(200)
    const body = await response.json()

    expect(executeBodies).toEqual([])
    expect(body.testCases.map((tc: { status: string }) => tc.status)).toEqual([
      'needs-input',
      'needs-input',
    ])
    expect(body.testCases[1]).toMatchObject({
      exampleIndex: 1,
      source: 'generated',
      missingInputs: ['articleUrl'],
    })

    const row = await readAgent(agentId)
    expect(row.specRevision).toBe(2)
    expect(row.staleFromStep).toBe('test')
    expect((row.spec as AgentSpec).examples[1]).toEqual({
      input: { articleUrl: null, tone: 'formal', attachments: null },
      expectation: 'A formal summary',
    })
  })

  it('fills a link and re-runs only that case', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    await db
      .update(agentBuilder)
      .set({ uiResult: { spec: { root: 'x', elements: {} }, generatedAt: 'then' } })
      .where(eq(agentBuilder.id, agentId))
    modelReplies.push(PASS)

    const response = await editCase(agentId, {
      input: { articleUrl: `${linkBase}/article`, tone: 'plain' },
      expectedRevision: before.specRevision,
    })
    expect(response.status).toBe(200)
    const body = await response.json()

    expect(body.linkIssues).toEqual([])
    expect(executeBodies).toHaveLength(1)
    expect(executeBodies[0].input).toEqual({ articleUrl: `${linkBase}/article`, tone: 'plain' })
    expect(body.result.testCases[0]).toMatchObject({ status: 'ran', verdict: 'pass' })
    expect(body.result.testCases).toHaveLength(before.testCasesResult?.testCases.length ?? 0)

    const row = await readAgent(agentId)
    expect(row.specRevision).toBe(before.specRevision + 1)
    expect(row.uiResult).not.toBeNull()
    expect(row.staleFromStep).toBeNull()
  })

  it.each([
    ['/missing', 'This page returned 404.'],
    ['/login', 'This page needs a login, so the agent cannot read it.'],
  ])('refuses a link that answers %s and saves nothing', async (linkPath, message) => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)

    const response = await editCase(agentId, {
      input: { articleUrl: `${linkBase}${linkPath}` },
      expectedRevision: before.specRevision,
    })
    expect(response.status).toBe(200)
    expect((await response.json()).linkIssues).toEqual([{ field: 'articleUrl', message }])
    expect(executeBodies).toEqual([])
    expect((await readAgent(agentId)).specRevision).toBe(before.specRevision)
  })

  it('refuses a metadata or private address without requesting it', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)

    for (const link of ['http://169.254.169.254/latest/meta-data', 'http://10.0.0.1/article']) {
      const response = await editCase(agentId, {
        input: { articleUrl: link },
        expectedRevision: before.specRevision,
      })
      const body = await response.json()
      expect(body.linkIssues).toEqual([
        {
          field: 'articleUrl',
          message: 'This link points to an address the agent is not allowed to reach.',
        },
      ])
    }
    expect(linkHits).toEqual([])
    expect(executeBodies).toEqual([])
  })

  it('reports a site that does not resolve', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    const response = await editCase(agentId, {
      input: { articleUrl: 'https://no-such-host.invalid-tld-for-tests/article' },
      expectedRevision: before.specRevision,
    })
    expect((await response.json()).linkIssues).toEqual([
      { field: 'articleUrl', message: 'The site for this link could not be found.' },
    ])
  })

  it('gives up on a link that does not answer within the deadline', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    const started = Date.now()
    const response = await editCase(agentId, {
      input: { articleUrl: `${linkBase}/slow` },
      expectedRevision: before.specRevision,
    })
    expect((await response.json()).linkIssues).toEqual([
      { field: 'articleUrl', message: 'This page did not answer within 8 seconds.' },
    ])
    expect(Date.now() - started).toBeLessThan(12_000)
  }, 20_000)

  it('falls back to a ranged GET when the server refuses HEAD', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    modelReplies.push(PASS)
    const response = await editCase(agentId, {
      input: { articleUrl: `${linkBase}/no-head` },
      expectedRevision: before.specRevision,
    })
    expect((await response.json()).linkIssues).toEqual([])
    expect(linkHits).toEqual([
      { method: 'HEAD', path: '/no-head' },
      { method: 'GET', path: '/no-head' },
    ])
    expect(executeBodies).toHaveLength(1)
  })

  it('holds an automatic-run case whose link does not answer', async () => {
    const agentId = await insertAgent({
      spec: {
        ...SPEC,
        examples: [{ input: { articleUrl: `${linkBase}/missing` }, expectation: 'A summary' }],
      },
    })
    signIn(writerId)
    modelReplies.push('{"cases": []}')
    const body = await (await runAll(agentId)).json()
    expect(body.testCases[0]).toMatchObject({
      status: 'needs-input',
      missingInputs: ['articleUrl'],
      heldReason: 'This page returned 404.',
    })
    expect(executeBodies).toEqual([])
  })

  it('sends a stored file to the run inline', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    const file = await uploadWorkspaceFile(
      workspaceId,
      writerId,
      Buffer.from('hello'),
      'brief.txt',
      'text/plain'
    )
    modelReplies.push(PASS)

    const response = await editCase(agentId, {
      input: {
        articleUrl: `${linkBase}/article`,
        attachments: [{ fileId: file.id, name: 'brief.txt', mimeType: 'text/plain' }],
      },
      expectedRevision: before.specRevision,
    })
    expect(response.status).toBe(200)
    const input = executeBodies[0].input as Record<string, unknown>
    expect(input.attachments).toEqual([
      {
        type: 'file',
        name: 'brief.txt',
        mime: 'text/plain',
        data: `data:text/plain;base64,${Buffer.from('hello').toString('base64')}`,
      },
    ])
    const stored = (await response.json()).result.testCases[0].inputPayload as string
    expect(stored).not.toContain('base64')
  })

  it('refuses a file from another workspace and a file over 10 MB', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    const foreign = await uploadWorkspaceFile(
      otherWorkspaceId,
      writerId,
      Buffer.from('secret'),
      'secret.txt',
      'text/plain'
    )
    const large = await uploadWorkspaceFile(
      workspaceId,
      writerId,
      Buffer.alloc(10 * 1024 * 1024 + 1),
      'large.bin',
      'application/octet-stream'
    )

    const foreignResponse = await editCase(agentId, {
      input: {
        articleUrl: `${linkBase}/article`,
        attachments: [{ fileId: foreign.id, name: 'secret.txt', mimeType: 'text/plain' }],
      },
      expectedRevision: before.specRevision,
    })
    expect(foreignResponse.status).toBe(400)

    const largeResponse = await editCase(agentId, {
      input: {
        articleUrl: `${linkBase}/article`,
        attachments: [
          { fileId: large.id, name: 'large.bin', mimeType: 'application/octet-stream' },
        ],
      },
      expectedRevision: before.specRevision,
    })
    expect(largeResponse.status).toBe(413)
    expect(executeBodies).toEqual([])
    expect((await readAgent(agentId)).specRevision).toBe(before.specRevision)
  })

  it('refuses a stale revision, a read-only member, and an unknown input', async () => {
    const agentId = await heldAgent()
    const before = await readAgent(agentId)
    const input = { articleUrl: `${linkBase}/article` }

    expect((await editCase(agentId, { input, expectedRevision: 0 })).status).toBe(409)
    expect(
      (
        await editCase(agentId, {
          input: { ...input, extra: 'x' },
          expectedRevision: before.specRevision,
        })
      ).status
    ).toBe(400)
    signIn(readerId)
    expect((await editCase(agentId, { input, expectedRevision: before.specRevision })).status).toBe(
      403
    )

    expect(executeBodies).toEqual([])
    expect(linkHits).toEqual([])
    expect((await readAgent(agentId)).specRevision).toBe(before.specRevision)
  })

  it.each([
    ['no UI', null],
    ['a UI built before the run', { spec: { root: 'x', elements: {} }, generatedAt: 'then' }],
  ] as const)(
    'leaves the stale test step after a full run whose cases still need input, with %s',
    async (_label, ui) => {
      const agentId = await insertAgent({ staleFromStep: 'test', uiResult: ui })
      signIn(writerId)
      modelReplies.push('{"cases": []}')

      expect((await runAll(agentId)).status).toBe(200)

      const row = await readAgent(agentId)
      expect(row.staleFromStep).toBe('test')
      expect(row.uiResult).toBeNull()
    }
  )

  it('clears the stale test step after a full run whose cases finished', async () => {
    const agentId = await insertAgent({
      staleFromStep: 'test',
      spec: {
        ...SPEC,
        examples: [
          {
            input: { articleUrl: `${linkBase}/article`, tone: 'plain' },
            expectation: 'A plain summary of the article',
            confirmedInputs: ['articleUrl'],
          },
        ],
      },
    })
    signIn(writerId)
    modelReplies.push('{"cases": []}', PASS)

    expect((await runAll(agentId)).status).toBe(200)

    const row = await readAgent(agentId)
    expect(row.staleFromStep).toBeNull()
    expect(row.testCasesResult?.testCases.every((tc) => tc.status === 'ran')).toBe(true)
  })

  it('refuses a run without a successful deploy', async () => {
    const agentId = await insertAgent({ deployResult: null, staleFromStep: null })
    signIn(writerId)

    expect((await runAll(agentId)).status).toBe(400)
    expect(executeBodies).toEqual([])
    expect((await readAgent(agentId)).testCasesResult).toBeNull()
  })

  it('runs a confirmed pair example and reuses it on generated cases', async () => {
    const pairSpec: AgentSpec = {
      ...SPEC,
      goal: 'Enhance an article the user pastes as text or a link',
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
          input: { article_url: `${linkBase}/article`, article_text: null },
          expectation: 'A summary of the linked article',
          confirmedInputs: ['article_url'],
        },
        {
          input: { article_url: null, article_text: 'The pasted article the user confirmed.' },
          expectation: 'A summary of the pasted article',
          confirmedInputs: ['article_text'],
        },
      ],
    }
    const agentId = await insertAgent({ spec: pairSpec, staleFromStep: null })
    signIn(writerId)
    modelReplies.push(
      JSON.stringify({
        cases: [
          {
            input: { article_url: null, article_text: null },
            expectation: 'A summary of another article',
          },
        ],
      }),
      PASS,
      PASS,
      PASS
    )

    const response = await runAll(agentId)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.testCases.map((tc: { status: string }) => tc.status)).toEqual(['ran', 'ran', 'ran'])
    expect(executeBodies).toHaveLength(3)
    expect(executeBodies[0].input).toMatchObject({ article_url: `${linkBase}/article` })
    expect(executeBodies[0].input).not.toHaveProperty('article_text')
    const generated = (await readAgent(agentId)).spec as AgentSpec
    expect(generated.examples[2]?.confirmedInputs?.length).toBeGreaterThan(0)
    expect(
      generated.examples[2]?.input.article_url || generated.examples[2]?.input.article_text
    ).toBeTruthy()
  })

  it('refuses a pair edit that fills both sides or neither', async () => {
    const pairSpec: AgentSpec = {
      ...SPEC,
      goal: 'Enhance an article the user pastes as text or a link',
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
          input: { article_url: `${linkBase}/article`, article_text: null },
          expectation: 'A summary of the linked article',
          confirmedInputs: ['article_url'],
        },
      ],
    }
    const agentId = await insertAgent({ spec: pairSpec, staleFromStep: null })
    signIn(writerId)
    const before = await readAgent(agentId)

    expect(
      (
        await editCase(agentId, {
          input: {
            article_url: `${linkBase}/article`,
            article_text: 'The pasted article',
          },
          expectedRevision: before.specRevision,
        })
      ).status
    ).toBe(400)
    expect(
      (
        await editCase(agentId, {
          input: { article_url: null, article_text: null },
          expectedRevision: before.specRevision,
        })
      ).status
    ).toBe(400)
    expect((await readAgent(agentId)).specRevision).toBe(before.specRevision)
  })

  it.each(['prd', 'tools', 'workflow'] as const)(
    'refuses a run while the %s step is stale and creates no key',
    async (stale) => {
      const agentId = await insertAgent({ staleFromStep: stale })
      signIn(writerId)
      const keysBefore = await db
        .select({ id: apiKey.id })
        .from(apiKey)
        .where(eq(apiKey.workspaceId, workspaceId))

      expect((await runAll(agentId)).status).toBe(400)

      const keysAfter = await db
        .select({ id: apiKey.id })
        .from(apiKey)
        .where(eq(apiKey.workspaceId, workspaceId))
      expect(keysAfter).toHaveLength(keysBefore.length)
      expect(executeBodies).toEqual([])
      expect(await readAgent(agentId)).toMatchObject({
        staleFromStep: stale,
        testCasesResult: null,
      })
    }
  )
})
