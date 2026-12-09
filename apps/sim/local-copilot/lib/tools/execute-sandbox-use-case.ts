import { createCopilotApplicationAdapter } from '@/lib/mothership/application/adapter'
import { COPILOT_APPLICATION_DELEGATION_TTL_MS } from '@/lib/mothership/auth/application-delegation'
import { sandboxDelegationPolicy } from '@/lib/sandboxes/application/authorization'
import { sandboxOperations } from '@/lib/sandboxes/application/operations'

/** Arena Local Copilot adapter for workspace sandbox use cases. */
export const executeCopilotSandboxUseCase = createCopilotApplicationAdapter({
  domain: 'sandbox',
  delegation: {
    audience: sandboxDelegationPolicy.audience,
    ttlMs: COPILOT_APPLICATION_DELEGATION_TTL_MS,
    createDelegationId: (context) => `copilot-tool:${context.toolCallId}`,
  },
  operations: sandboxOperations,
})
