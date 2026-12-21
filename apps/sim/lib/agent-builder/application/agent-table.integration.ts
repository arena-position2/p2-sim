/**
 * Agent-owned Sim Table lifecycle for `records` agents against real Postgres:
 * - first compile creates the table and records `specTableId` + `specTableColumnIds`
 * - recompile adds new columns and preserves existing column ids
 * - type change on a column while rows exist is refused with `conflict` (409)
 * - removed field leaves its column intact in the table and reports it in `orphanedFields`
 * - renaming the agent renames the table
 * - read-only workspace member is refused with `forbidden` (403)
 */
import { db } from '@sim/db'
import { agentBuilder, permissions, user, userTableDefinitions, workspace } from '@sim/db/schema'
import { deleteWorkspaceFixture, insertWorkspaceFixture } from '@sim/db/testing/workspace-fixtures'
import { authMock } from '@sim/testing/mocks/auth.mock'
import { posthogServerMock } from '@sim/testing/mocks/posthog-server.mock'
import { realtimeNotifyMock } from '@sim/testing/mocks/realtime-notify.mock'
import { generateId } from '@sim/utils/id'
import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth', () => authMock)
vi.mock('@/lib/realtime/notify', () => realtimeNotifyMock)
vi.mock('@/lib/posthog/server', () => posthogServerMock)

import { createSessionPrincipal } from '@sim/testing/factories/principal.factory'
import { ensureAgentTable, renameAgentTable } from '@/lib/agent-builder/application/agent-table'
import type { RecordsConfig } from '@/lib/agent-builder/spec'
import { OrchestrationError } from '@/lib/core/orchestration/types'
import { createTableRows } from '@/lib/table/application/rows'

let ownerId = ''
let readerId = ''
let workspaceId = ''
let agentId = ''

const BASE_RECORDS: RecordsConfig = {
  entity: { singular: 'Lead', plural: 'Leads' },
  fields: [
    {
      key: 'company',
      label: 'Company',
      type: 'string',
      required: true,
      editable: true,
      showInList: true,
      searchable: true,
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: ['New', 'Qualified', 'Won'],
      required: true,
      editable: true,
      showInList: true,
      searchable: false,
    },
  ],
  operations: ['list', 'create', 'read', 'update', 'delete'],
  actions: [],
}

beforeAll(async () => {
  ownerId = `user_${generateId()}`
  readerId = `user_${generateId()}`
  workspaceId = `ws_${generateId()}`
  agentId = `agent_${generateId()}`

  await db.insert(user).values([
    {
      id: ownerId,
      name: 'Owner',
      email: `${ownerId}@example.com`,
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: readerId,
      name: 'Reader',
      email: `${readerId}@example.com`,
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ])

  await insertWorkspaceFixture(db, {
    id: workspaceId,
    name: 'Agent Table Test WS',
    ownerId,
    billedAccountUserId: ownerId,
  })

  await db.insert(permissions).values({
    id: generateId(),
    userId: readerId,
    entityType: 'workspace',
    entityId: workspaceId,
    permissionType: 'read',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await db.insert(agentBuilder).values({
    id: agentId,
    agentName: 'Sales CRM',
    goals: 'Track sales leads',
    userId: ownerId,
    workspaceId,
    createdBy: ownerId,
  })
})

afterAll(async () => {
  await db.delete(agentBuilder).where(eq(agentBuilder.workspaceId, workspaceId))
  await db.delete(userTableDefinitions).where(eq(userTableDefinitions.workspaceId, workspaceId))
  await deleteWorkspaceFixture(db, eq(workspace.id, workspaceId))
  await db.delete(user).where(eq(user.id, ownerId))
  await db.delete(user).where(eq(user.id, readerId))
})

describe('ensureAgentTable & renameAgentTable', () => {
  it('refuses a read-only member with forbidden', async () => {
    const reader = createSessionPrincipal({ userId: readerId })
    await expect(
      ensureAgentTable({
        principal: reader,
        workspaceId,
        agentId,
        agentName: 'Sales CRM',
        records: BASE_RECORDS,
      })
    ).rejects.toMatchObject({ code: 'forbidden' })
  })

  it('provisions a table, adds columns keeping ids, refuses type change with rows, reports orphaned fields, and renames', async () => {
    const owner = createSessionPrincipal({ userId: ownerId })

    const created = await ensureAgentTable({
      principal: owner,
      workspaceId,
      agentId,
      agentName: 'Sales CRM',
      records: BASE_RECORDS,
    })
    expect(created.created).toBe(true)
    expect(created.orphanedFields).toEqual([])
    expect(created.columnIds.company).toBeTruthy()
    expect(created.columnIds.status).toBeTruthy()

    const withScore: RecordsConfig = {
      ...BASE_RECORDS,
      fields: [
        ...BASE_RECORDS.fields,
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
    }

    const updated = await ensureAgentTable({
      principal: owner,
      workspaceId,
      agentId,
      agentName: 'Sales CRM',
      records: withScore,
    })
    expect(updated.created).toBe(false)
    expect(updated.tableId).toBe(created.tableId)
    expect(updated.columnIds.company).toBe(created.columnIds.company)
    expect(updated.columnIds.status).toBe(created.columnIds.status)
    expect(updated.columnIds.score).toBeTruthy()

    await createTableRows.execute({
      principal: owner,
      input: {
        tableId: created.tableId,
        assertedWorkspaceId: workspaceId,
        strictWrite: true,
        dataKeying: 'names',
        kind: 'single',
        data: { company: 'Acme', status: 'New', score: 90 },
      },
    })

    const badTypeChange: RecordsConfig = {
      ...withScore,
      fields: withScore.fields.map((field) =>
        field.key === 'score' ? { ...field, type: 'string' } : field
      ),
    }
    await expect(
      ensureAgentTable({
        principal: owner,
        workspaceId,
        agentId,
        agentName: 'Sales CRM',
        records: badTypeChange,
      })
    ).rejects.toBeInstanceOf(OrchestrationError)

    const withoutScore = await ensureAgentTable({
      principal: owner,
      workspaceId,
      agentId,
      agentName: 'Sales CRM',
      records: BASE_RECORDS,
    })
    expect(withoutScore.orphanedFields).toEqual(['score'])
    expect(withoutScore.columnIds.score).toBeUndefined()

    await renameAgentTable({
      principal: owner,
      workspaceId,
      agentId,
      nextName: 'Enterprise CRM',
    })
    const [row] = await db
      .select({ name: userTableDefinitions.name })
      .from(userTableDefinitions)
      .where(eq(userTableDefinitions.id, created.tableId))
      .limit(1)
    expect(row?.name).toBe('Enterprise CRM')
  })
})
