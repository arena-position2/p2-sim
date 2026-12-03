/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { knowledgeExecutorContext } from '@/lib/internal/knowledge/executor-context'
import type { InternalToolOperationContext } from '@/lib/internal/tool-operations/types'

const chatContext: InternalToolOperationContext = {
  workflowId: 'workflow-1',
  workspaceId: 'workspace-1',
  userId: 'owner-1',
  executionId: 'exec-1',
  executorDelegationOrigin: {
    workflowId: 'workflow-1',
    executionId: 'exec-1',
    principal: {
      kind: 'system',
      serviceId: 'chat',
      workspaceId: 'workspace-1',
      workflowId: 'workflow-1',
    },
    currentWorkflow: {
      workflowId: 'workflow-1',
      mode: 'deployment',
      deploymentVersionId: 'version-1',
    },
  },
}

describe('knowledgeExecutorContext', () => {
  it('keeps a deployed chat origin, including its deployment claim', () => {
    expect(knowledgeExecutorContext(chatContext).executorDelegationOrigin).toBe(
      chatContext.executorDelegationOrigin
    )
  })

  it('keeps deployed chat actorless before the snapshot version is known', () => {
    const context: InternalToolOperationContext = {
      ...chatContext,
      executorDelegationOrigin: {
        workflowId: 'workflow-1',
        executionId: 'exec-1',
        principal: {
          kind: 'system',
          serviceId: 'chat',
          workspaceId: 'workspace-1',
          workflowId: 'workflow-1',
        },
      },
    }

    expect(knowledgeExecutorContext(context).executorDelegationOrigin).toBe(
      context.executorDelegationOrigin
    )
  })

  it('keeps an actorless deployment claim instead of binding the execution user', () => {
    const context: InternalToolOperationContext = {
      ...chatContext,
      executorDelegationOrigin: {
        workflowId: 'workflow-1',
        executionId: 'exec-1',
        principal: {
          kind: 'system',
          serviceId: 'schedule',
          workspaceId: 'workspace-1',
          workflowId: 'workflow-1',
        },
        currentWorkflow: {
          workflowId: 'workflow-1',
          mode: 'deployment',
          deploymentVersionId: 'version-1',
        },
      },
    }

    expect(knowledgeExecutorContext(context).executorDelegationOrigin).toBe(
      context.executorDelegationOrigin
    )
  })

  it('rewrites an actorless run with no deployment claim onto the execution user', () => {
    const context: InternalToolOperationContext = {
      ...chatContext,
      executorDelegationOrigin: {
        workflowId: 'workflow-1',
        executionId: 'exec-1',
        principal: {
          kind: 'system',
          serviceId: 'schedule',
          workspaceId: 'workspace-1',
          workflowId: 'workflow-1',
        },
      },
    }

    expect(knowledgeExecutorContext(context).executorDelegationOrigin).toEqual({
      subjectUserId: 'owner-1',
      workflowId: 'workflow-1',
      executionId: 'exec-1',
    })
  })

  it('keeps a Sim-user origin, including its deployment claim', () => {
    const context: InternalToolOperationContext = {
      ...chatContext,
      executorDelegationOrigin: {
        subjectUserId: 'member-1',
        workflowId: 'workflow-1',
        executionId: 'exec-1',
        principal: {
          kind: 'session',
          userId: 'member-1',
          sessionId: 'session-1',
        },
        currentWorkflow: {
          workflowId: 'workflow-1',
          mode: 'draft',
        },
      },
    }

    expect(knowledgeExecutorContext(context).executorDelegationOrigin).toBe(
      context.executorDelegationOrigin
    )
  })

  it('leaves an actorless run with no execution user unchanged', () => {
    const context: InternalToolOperationContext = {
      ...chatContext,
      userId: undefined,
    }

    expect(knowledgeExecutorContext(context)).toBe(context)
  })
})
