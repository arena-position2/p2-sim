'use client'

import { useEffect, useMemo, useState } from 'react'
import { createStateStore, type Spec } from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { Loader } from '@sim/emcn'
import { auroraActions } from '@/lib/app-builder/actions'
import { restoreChatHistory, writeChatHistory } from '@/lib/app-builder/chat-history'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  parseWorkflowCurls,
  splitCurlText,
  withLoggedInWorkflowEmail,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE, seedStateFromSpec } from '@/lib/app-builder/defaults'
import { initialLoads, resolveLoadInput } from '@/lib/app-builder/initial-load'
import { normalizeAuroraSpec } from '@/lib/app-builder/normalize-spec'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import type { ThemeOverride } from '@/lib/app-builder/revise'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import { setAppBuilderWorkspaceId } from '@/lib/app-builder/upload'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import { useAgentBuilder, useAgentBuilderUi } from '@/hooks/queries/agent-builder'

export function AgentApp({ workspaceId, agentId }: { workspaceId: string; agentId: string }) {
  const agent = useAgentBuilder(workspaceId, agentId)
  const ui = useAgentBuilderUi(workspaceId, agentId)
  const { data: session } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''
  const saved = ui.data?.result ?? agent.data?.agent.uiResult ?? null
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const spec = useMemo(
    () => (saved?.spec?.root ? normalizeAuroraSpec(saved.spec as Spec) : null),
    [saved?.spec]
  )

  useEffect(() => {
    setAppBuilderWorkspaceId(workspaceId)
  }, [workspaceId])

  useEffect(() => {
    const state = (spec as (Spec & { state?: Record<string, unknown> }) | null)?.state
    if (state) seedStateFromSpec(store, state, { overwrite: true })
    restoreChatHistory(store, agentId)
  }, [agentId, spec, store])

  useEffect(() => {
    return store.subscribe(() => {
      writeChatHistory(agentId, store.getSnapshot())
    })
  }, [agentId, store])

  const setState = useMemo<SetState>(
    () => (updater) => {
      const previous = store.getSnapshot()
      const next = updater(previous)
      const changes: Record<string, unknown> = {}
      for (const key of Object.keys(next)) {
        if (next[key] !== previous[key]) changes[`/${key}`] = next[key]
      }
      if (Object.keys(changes).length > 0) store.update(changes)
    },
    [store]
  )

  const actionHandlers = useMemo(
    () =>
      buildHandlers(
        () => setState,
        () => store.getSnapshot()
      ),
    [setState, store]
  )

  useEffect(() => {
    const curl = joinDeployCurls({
      curlCommand: agent.data?.agent.deployResult?.curlCommand,
      linkedWorkflows: agent.data?.agent.deployResult?.linkedWorkflows,
    })
    if (!curl) return
    const { curls } = splitCurlText(curl)
    const parsed = parseWorkflowCurls(curls)
    if (!parsed.ok) return
    store.update({
      '/config': {
        endpoints: parsed.endpoints.map((endpoint) => ({
          ...endpoint,
          headers: actorEmail
            ? withLoggedInWorkflowEmail(endpoint.url, endpoint.headers, actorEmail)
            : endpoint.headers,
        })),
      },
    })
  }, [
    actorEmail,
    agent.data?.agent.deployResult?.curlCommand,
    agent.data?.agent.deployResult?.linkedWorkflows,
    store,
  ])

  useEffect(() => {
    if (!spec || !agent.data?.agent.deployResult?.curlCommand) return
    const loads = initialLoads(spec)
    if (loads.length === 0) return
    let cancelled = false
    void (async () => {
      for (const load of loads) {
        if (cancelled) return
        const state = store.getSnapshot()
        await auroraActions.runEndpoint?.(
          {
            endpoint: load.endpoint,
            target: load.target,
            input: resolveLoadInput(load.input, state),
          },
          setState,
          state
        )
      }
    })()
    return () => {
      cancelled = true
    }
  }, [agent.data?.agent.deployResult?.curlCommand, setState, spec, store])

  if (agent.isLoading || ui.isLoading) {
    return (
      <div className='flex h-full items-center justify-center'>
        <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
      </div>
    )
  }

  if (!spec && (agent.isError || ui.isError)) {
    return (
      <div className='flex h-full items-center justify-center px-6 text-[var(--text-muted)] text-small'>
        Couldn't open this app.
      </div>
    )
  }

  if (!spec || !saved) {
    return (
      <div className='flex h-full items-center justify-center px-6 text-[var(--text-muted)] text-small'>
        This agent does not have a saved UI yet.
      </div>
    )
  }

  const theme = (saved.theme ?? {}) as ThemeOverride

  return (
    <AuroraSpecFrame theme={theme} className='h-full'>
      <JSONUIProvider
        registry={registry}
        store={store}
        handlers={actionHandlers}
        functions={auroraComputedFunctions}
      >
        <Renderer spec={spec} registry={registry} />
      </JSONUIProvider>
    </AuroraSpecFrame>
  )
}
