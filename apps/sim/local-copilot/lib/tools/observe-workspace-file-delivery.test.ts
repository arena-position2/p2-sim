/**
 * @vitest-environment node
 *
 * Failure modes:
 * - a Copilot read with a secret-trace registry classifies stored content
 * - a Copilot read with no registry is refused before the read runs
 */
import { createDelegatedPrincipal } from '@sim/testing/factories/principal.factory'
import { describe, expect, it } from 'vitest'
import { mustClassifyContent } from '@/lib/core/application'
import { ResolvedSecretTraceRegistry } from '@/executor/utils/resolved-secret-trace-registry'
import {
  WorkspaceFileDeliveryUnobservedError,
  withLocalWorkspaceFileDeliveryObservation,
} from '@/local-copilot/lib/tools/observe-workspace-file-delivery'

const CHAT = createDelegatedPrincipal()

describe('withLocalWorkspaceFileDeliveryObservation', () => {
  it('classifies a Copilot read when a secret-trace registry is present', async () => {
    const classified = await withLocalWorkspaceFileDeliveryObservation(
      {
        workspaceId: 'workspace-1',
        userId: 'user-1',
        resolvedSecretTraceRegistry: new ResolvedSecretTraceRegistry(),
      },
      async () => mustClassifyContent(CHAT)
    )

    expect(classified).toBe(true)
  })

  it('refuses a Copilot read before it runs when no secret-trace registry is present', async () => {
    let ran = false

    await expect(
      withLocalWorkspaceFileDeliveryObservation(
        {
          workspaceId: 'workspace-1',
          userId: 'user-1',
          resolvedSecretTraceRegistry: undefined,
        },
        async () => {
          ran = true
          return mustClassifyContent(CHAT)
        }
      )
    ).rejects.toBeInstanceOf(WorkspaceFileDeliveryUnobservedError)

    expect(ran).toBe(false)
  })
})
