/**
 * @vitest-environment node
 */
import { resetEnvMock, setEnv } from '@sim/testing'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const arenaHttp = vi.hoisted(() => {
  class ArenaAuthError extends Error {
    constructor(message: string) {
      super(message)
      this.name = 'ArenaAuthError'
    }
  }
  return {
    ArenaAuthError,
    arenaSolFetch: vi.fn(),
    resolveArenaCaller: vi.fn(),
  }
})

vi.mock('@/lib/arena/fetch', () => ({
  ArenaAuthError: arenaHttp.ArenaAuthError,
  arenaSolFetch: arenaHttp.arenaSolFetch,
}))

vi.mock('@/lib/arena/resolve-caller', () => ({
  resolveArenaCaller: arenaHttp.resolveArenaCaller,
}))

import { GET as clientUpdatedTasks } from '@/app/api/tools/arena/client-updated-tasks/route'
import { POST as addComment } from '@/app/api/tools/arena/comments/route'
import { POST as addCommentUpdated } from '@/app/api/tools/arena/comments-updated/route'
import { GET as conversationSummary } from '@/app/api/tools/arena/conversation-summary/route'
import { GET as getMeetings } from '@/app/api/tools/arena/get-meetings/route'
import { GET as getMyOverdueTasks } from '@/app/api/tools/arena/get-my-overdue-tasks/route'
import { GET as getMyTasks } from '@/app/api/tools/arena/get-my-tasks/route'
import { POST as getSearchedTasks } from '@/app/api/tools/arena/get-searched-tasks/route'
import { GET as projectSummary } from '@/app/api/tools/arena/project-summary/route'
import { POST as saveSummary } from '@/app/api/tools/arena/save-summary/route'
import { POST as createTask } from '@/app/api/tools/arena/tasks/route'
import { POST as createTaskUpdated } from '@/app/api/tools/arena/tasks-updated/route'

const caller = {
  mode: 'human' as const,
  userId: 'user-1',
  email: 'person@position2.com',
  name: 'Person',
  timezone: null,
  persona: null,
  workflowId: 'wf-1',
}

interface SolRoute {
  name: string
  error: string
  wrapsError: boolean
  call: () => Promise<Response>
}

function jsonRequest(path: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function getRequest(path: string): NextRequest {
  return new NextRequest(`http://localhost${path}`)
}

const routes: SolRoute[] = [
  {
    name: 'create task',
    error: 'Failed to create task',
    wrapsError: false,
    call: () =>
      createTask(jsonRequest('/api/tools/arena/tasks', { workflowId: 'wf-1', name: 'Task' })),
  },
  {
    name: 'create task by names',
    error: 'Failed to create task',
    wrapsError: false,
    call: () =>
      createTaskUpdated(
        jsonRequest('/api/tools/arena/tasks-updated', { workflowId: 'wf-1', name: 'Task' })
      ),
  },
  {
    name: 'add comment',
    error: 'Failed to add comment',
    wrapsError: true,
    call: () =>
      addComment(jsonRequest('/api/tools/arena/comments', { workflowId: 'wf-1', value: 'Note' })),
  },
  {
    name: 'add comment by task number',
    error: 'Failed to add comment',
    wrapsError: true,
    call: () =>
      addCommentUpdated(
        jsonRequest('/api/tools/arena/comments-updated', { workflowId: 'wf-1', comment: 'Note' })
      ),
  },
  {
    name: 'get my tasks',
    error: 'Failed to get my tasks',
    wrapsError: true,
    call: () => getMyTasks(getRequest('/api/tools/arena/get-my-tasks?workflowId=wf-1')),
  },
  {
    name: 'get my overdue tasks',
    error: 'Failed to get my overdue tasks',
    wrapsError: true,
    call: () =>
      getMyOverdueTasks(getRequest('/api/tools/arena/get-my-overdue-tasks?workflowId=wf-1')),
  },
  {
    name: 'get meetings',
    error: 'Failed to get meetings',
    wrapsError: true,
    call: () =>
      getMeetings(
        getRequest('/api/tools/arena/get-meetings?workflowId=wf-1&clientId=c-1&period=today')
      ),
  },
  {
    name: 'get searched tasks',
    error: 'Failed to fetch searched tasks',
    wrapsError: true,
    call: () =>
      getSearchedTasks(jsonRequest('/api/tools/arena/get-searched-tasks', { workflowId: 'wf-1' })),
  },
  {
    name: 'client updated tasks',
    error: 'Failed to get updated tasks',
    wrapsError: true,
    call: () =>
      clientUpdatedTasks(
        getRequest('/api/tools/arena/client-updated-tasks?workflowId=wf-1&cid=c-1&period=today')
      ),
  },
  {
    name: 'save summary',
    error: 'Failed to save summary',
    wrapsError: true,
    call: () =>
      saveSummary(
        jsonRequest('/api/tools/arena/save-summary', { workflowId: 'wf-1', summary: 'Done' })
      ),
  },
  {
    name: 'project summary',
    error: 'Failed to get project summary',
    wrapsError: true,
    call: () =>
      projectSummary(getRequest('/api/tools/arena/project-summary?workflowId=wf-1&cid=c-1')),
  },
  {
    name: 'conversation summary',
    error: 'Failed to get conversation summary',
    wrapsError: true,
    call: () =>
      conversationSummary(
        getRequest('/api/tools/arena/conversation-summary?workflowId=wf-1&taskId=t-1')
      ),
  },
]

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('Arena sol routes', () => {
  beforeEach(() => {
    arenaHttp.resolveArenaCaller.mockReset()
    arenaHttp.arenaSolFetch.mockReset()
  })

  afterEach(() => {
    resetEnvMock()
  })

  it('returns the caller reason when Arena cannot resolve who is acting', async () => {
    arenaHttp.resolveArenaCaller.mockResolvedValue({
      found: false,
      reason: 'User not found or email domain not allowed',
    })
    for (const route of routes) {
      const response = await route.call()
      expect(response.status, route.name).toBe(400)
      expect(await response.json(), route.name).toEqual({
        error: route.error,
        details: 'User not found or email domain not allowed',
      })
    }
  })

  it('forwards an Arena error status instead of reporting success', async () => {
    arenaHttp.resolveArenaCaller.mockResolvedValue({ found: true, caller })
    arenaHttp.arenaSolFetch.mockImplementation(() => jsonResponse({ message: 'arena down' }, 502))
    for (const route of routes) {
      const response = await route.call()
      expect(response.status, route.name).toBe(502)
      const body = await response.json()
      if (route.wrapsError) {
        expect(body, route.name).toMatchObject({
          error: route.error,
          details: { message: 'arena down' },
        })
      } else {
        expect(body.message, route.name).toBe('arena down')
      }
    }
  })

  it('returns 401 when Arena authentication fails', async () => {
    arenaHttp.resolveArenaCaller.mockResolvedValue({ found: true, caller })
    arenaHttp.arenaSolFetch.mockRejectedValue(new arenaHttp.ArenaAuthError('Arena token expired'))
    for (const route of routes) {
      const response = await route.call()
      expect(response.status, route.name).toBe(401)
      expect(await response.json(), route.name).toEqual({ error: 'Arena token expired' })
    }
  })

  it('returns the Arena payload on success', async () => {
    arenaHttp.resolveArenaCaller.mockResolvedValue({ found: true, caller })
    arenaHttp.arenaSolFetch.mockImplementation(() => jsonResponse({ id: 'row-1', ok: true }, 200))
    for (const route of routes) {
      if (!route.wrapsError) continue
      const response = await route.call()
      expect(response.status, route.name).toBe(200)
      expect(await response.json(), route.name).toEqual({ id: 'row-1', ok: true })
    }
  })

  it('adds the Arena home redirect when a task is created', async () => {
    setEnv({ ARENA_FRONTEND_APP_URL: 'https://arena.example' })
    arenaHttp.resolveArenaCaller.mockResolvedValue({ found: true, caller })
    arenaHttp.arenaSolFetch.mockImplementation(() => jsonResponse({ sysId: 'task-1' }, 200))
    const created = await createTask(
      jsonRequest('/api/tools/arena/tasks', { workflowId: 'wf-1', name: 'Task' })
    )
    expect(created.status).toBe(200)
    expect(await created.json()).toEqual({
      sysId: 'task-1',
      redirectUrl: 'https://arena.example/arn/home?sysId=task-1',
    })
    const updated = await createTaskUpdated(
      jsonRequest('/api/tools/arena/tasks-updated', { workflowId: 'wf-1', name: 'Task' })
    )
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({
      redirectUrl: 'https://arena.example/arn/home?sysId=task-1',
    })
  })
})
