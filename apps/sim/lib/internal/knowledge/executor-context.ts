import { resolvePrincipalSubject } from '@sim/auth/principal'
import type { InternalToolOperationContext } from '@/lib/internal/tool-operations/types'

/**
 * A deployed run searches as the workspace, not as its billing account.
 * Deployed chat is a system principal, and a schedule or webhook is likewise
 * actorless once it carries a deployment claim: that claim is what authorizes
 * the read. Rewriting the origin onto the execution user dropped the claim and
 * then required the payer to be a current member, so a workspace upload the
 * tester could read came back empty in deployed chat.
 *
 * A principal that already is a Sim user keeps its origin. An actorless run
 * with no deployment claim and an execution user is still rewritten to that
 * user, because without a claim there is no workspace authority to bind.
 * Deployed chat is the exception: it stays actorless even before the snapshot
 * version is known, rather than inheriting the payer's documents.
 */
export function knowledgeExecutorContext(
  context: InternalToolOperationContext
): InternalToolOperationContext {
  const origin = context.executorDelegationOrigin
  if (!origin) return context
  const principalSubject = origin.principal ? resolvePrincipalSubject(origin.principal) : null
  const deployedChat = origin.principal?.kind === 'system' && origin.principal.serviceId === 'chat'
  if (
    principalSubject?.kind === 'sim_user' ||
    origin.subjectUserId ||
    !context.userId ||
    deployedChat ||
    origin.currentWorkflow?.mode === 'deployment'
  ) {
    return context
  }
  return {
    ...context,
    executorDelegationOrigin: {
      subjectUserId: context.userId,
      workflowId: origin.workflowId,
      ...(origin.executionId ? { executionId: origin.executionId } : {}),
    },
  }
}
