'use client'

import { useEffect, useMemo, useState } from 'react'
import { createStateStore, type Spec } from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { Loader } from '@sim/emcn'
import { OPS_STATE_PATH } from '@/lib/agent-builder/compile/ui'
import { requestJson } from '@/lib/api/client/request'
import {
  getAgentBuilderChatHistoryContract,
  saveAgentBuilderChatHistoryContract,
} from '@/lib/api/contracts/agent-builder'
import { auroraActions } from '@/lib/app-builder/actions'
import { auroraComputedFunctions } from '@/lib/app-builder/computed'
import {
  parseWorkflowCurls,
  splitCurlText,
  type WorkflowEndpoint,
  withLoggedInWorkflowEmail,
} from '@/lib/app-builder/curl'
import { INITIAL_STATE } from '@/lib/app-builder/defaults'
import { initialLoads, resolveLoadInput } from '@/lib/app-builder/initial-load'
import { normalizeAuroraSpec } from '@/lib/app-builder/normalize-spec'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import type { ThemeOverride } from '@/lib/app-builder/revise'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import {
  useAgentBuilder,
  useAgentBuilderSchedule,
  useAgentBuilderUi,
} from '@/hooks/queries/agent-builder'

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

  const appEndpoints = agent.data?.agent.appEndpoints
  const appRunPath = agent.data?.agent.appRunPath ?? 'server'
  const endpoints = useMemo(() => {
    const named = appEndpoints ?? []
    if (appRunPath === 'direct') {
      return named.flatMap((entry) => {
        if (!entry.curlCommand) return []
        const parsed = parseWorkflowCurls(splitCurlText(entry.curlCommand).curls)
        if (!parsed.ok) return []
        return parsed.endpoints.map((endpoint) => ({ ...endpoint, name: entry.name }))
      })
    }
    return named.map((entry): WorkflowEndpoint => {
      const runUrl = new URL(`/api/agent-builder/${agentId}/run`, window.location.origin)
      runUrl.searchParams.set('workspaceId', workspaceId)
      runUrl.searchParams.set('endpoint', entry.name)
      return {
        name: entry.name,
        method: 'POST',
        url: runUrl.toString(),
        headers: { 'Content-Type': 'application/json' },
        body: {
          input: {},
          ...(entry.stream
            ? {
                stream: true,
                includeSteps: entry.includeSteps,
                ...(entry.sections.length > 0 ? { sections: entry.sections } : {}),
              }
            : {}),
          ...(entry.selectedOutputs.length > 0 ? { selectedOutputs: entry.selectedOutputs } : {}),
        },
      }
    })
  }, [agentId, appEndpoints, appRunPath, workspaceId])
  const [loadedEndpoints, setLoadedEndpoints] = useState(false)

  useEffect(() => {
    if (endpoints.length === 0) return
    store.update({
      '/config': {
        endpoints: endpoints.map((endpoint) => ({
          ...endpoint,
          headers: actorEmail
            ? withLoggedInWorkflowEmail(endpoint.url, endpoint.headers, actorEmail)
            : endpoint.headers,
        })),
      },
    })
    setLoadedEndpoints(true)
  }, [actorEmail, endpoints, store])

  // Generated (pre-spec) screens keep sample rows in state; only compiled screens seed from it.
  const compiledState = saved?.slots ? saved.spec.state : undefined
  useEffect(() => {
    if (!compiledState) return
    const current = store.getSnapshot()
    const missing: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(compiledState)) {
      if (current[key] === undefined) missing[`/${key}`] = value
    }
    if (Object.keys(missing).length > 0) store.update(missing)
  }, [compiledState, store])

  const isChat = Boolean(compiledState?.ui && 'messages' in (compiledState.ui as object))
  useEffect(() => {
    if (!isChat) return
    let cancelled = false
    void requestJson(getAgentBuilderChatHistoryContract, {
      params: { agentId },
      query: { workspaceId },
    }).then((history) => {
      if (cancelled) return
      if (history.conversations.length === 0 && history.messages.length === 0) return
      store.update({
        '/ui/conversations': history.conversations,
        '/ui/messages': history.messages,
      })
    })
    return () => {
      cancelled = true
    }
  }, [agentId, isChat, store, workspaceId])

  useEffect(() => {
    if (!isChat) return
    const timer = window.setInterval(() => {
      const snapshot = store.getSnapshot()
      const ui = snapshot.ui
      if (!ui || typeof ui !== 'object') return
      const conversations = Array.isArray((ui as { conversations?: unknown }).conversations)
        ? ((ui as { conversations: unknown[] }).conversations ?? [])
        : []
      const messages = Array.isArray((ui as { messages?: unknown }).messages)
        ? ((ui as { messages: unknown[] }).messages ?? [])
        : []
      void requestJson(saveAgentBuilderChatHistoryContract, {
        params: { agentId },
        body: { workspaceId, conversations, messages },
      })
    }, 2000)
    return () => window.clearInterval(timer)
  }, [agentId, isChat, store, workspaceId])

  const isBackground = Boolean(compiledState && 'ops' in compiledState)
  const schedule = useAgentBuilderSchedule(workspaceId, agentId, isBackground)
  useEffect(() => {
    if (!schedule.data) return
    const { enabled, nextRunAt, delivery, runs, latestResult } = schedule.data
    store.update({
      [OPS_STATE_PATH]: {
        schedule: schedule.data.schedule,
        status: enabled ? 'On' : 'Off',
        nextRun: enabled && nextRunAt ? new Date(nextRunAt).toLocaleString() : 'Not scheduled',
        delivery: delivery ?? 'Run history only',
        runs: runs.map((run) => ({
          id: run.executionId,
          startedAt: new Date(run.startedAt).toLocaleString(),
          trigger: run.trigger,
          status: run.status,
          duration: run.durationMs === null ? '' : `${Math.round(run.durationMs / 1000)}s`,
        })),
      },
      ...(latestResult !== null && latestResult !== undefined
        ? {
            '/data/result': latestResult,
            '/run/status': 'done',
          }
        : {}),
    })
  }, [schedule.data, store])

  useEffect(() => {
    if (!spec || !loadedEndpoints) return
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
  }, [spec, loadedEndpoints, setState, store])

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
