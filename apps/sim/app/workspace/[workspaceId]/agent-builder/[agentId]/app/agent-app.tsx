'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { createStateStore, type Spec } from '@json-render/core'
import { JSONUIProvider, Renderer, type SetState } from '@json-render/react'
import { Loader } from '@sim/emcn'
import { isRecordLike } from '@sim/utils/object'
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
import { normalizeUiOutput } from '@/lib/app-builder/normalize-ui-output'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import type { ThemeOverride } from '@/lib/app-builder/revise'
import { useSession } from '@/lib/auth/client'
import { AuroraSpecFrame } from '@/app/app-builder/aurora-frame'
import {
  useAgentBuilder,
  useAgentBuilderSchedule,
  useAgentBuilderSpec,
  useAgentBuilderUi,
  useSetAgentBuilderSchedule,
} from '@/hooks/queries/agent-builder'
import { useWorkflowExecution } from '@/hooks/queries/workflows'

const CHAT_STORAGE_PREFIX = 'sim-agent-chat:'
const WIZARD_STORAGE_PREFIX = 'sim-agent-wizard:'

function chatStorageKey(agentId: string): string {
  return `${CHAT_STORAGE_PREFIX}${agentId}`
}

function readStoredChat(agentId: string): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(chatStorageKey(agentId))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isRecordLike(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeStoredChat(agentId: string, ui: unknown, form?: unknown): void {
  try {
    const storedForm = isRecordLike(form)
      ? Object.fromEntries(Object.entries(form).filter(([key]) => key !== 'files'))
      : undefined
    window.localStorage.setItem(chatStorageKey(agentId), JSON.stringify({ ui, form: storedForm }))
  } catch {}
}

function storedChatUi(stored: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!stored) return null
  return isRecordLike(stored.ui) ? stored.ui : stored
}

function wizardStorageKey(agentId: string): string {
  return `${WIZARD_STORAGE_PREFIX}${agentId}`
}

function readStoredWizard(agentId: string): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(wizardStorageKey(agentId))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isRecordLike(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeStoredWizard(agentId: string, snapshot: Record<string, unknown>): void {
  try {
    window.localStorage.setItem(
      wizardStorageKey(agentId),
      JSON.stringify({ ui: snapshot.ui, form: snapshot.form, data: snapshot.data })
    )
  } catch {}
}

function workflowIdFromExecuteUrl(url: string): string {
  const match = /\/api\/workflows\/([^/?#]+)\/execute/.exec(url)
  return match?.[1] ?? ''
}

export function AgentApp({ workspaceId, agentId }: { workspaceId: string; agentId: string }) {
  const agent = useAgentBuilder(workspaceId, agentId)
  const ui = useAgentBuilderUi(workspaceId, agentId)
  const spec = useAgentBuilderSpec(workspaceId, agentId)
  const { data: session } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''
  const saved = ui.data?.result ?? agent.data?.agent.uiResult ?? null
  const [store] = useState(() => createStateStore(INITIAL_STATE))
  const screen = useMemo(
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
      const snapshot = store.getSnapshot()
      const uiState = snapshot.ui
      if (isRecordLike(uiState) && Array.isArray(uiState.conversations)) {
        writeStoredChat(agentId, uiState, snapshot.form)
      }
      if (spec.data?.spec?.class === 'multi-step' && spec.data.spec.ui.features?.draft) {
        writeStoredWizard(agentId, snapshot)
      }
    },
    [agentId, spec.data?.spec, store]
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
    const asyncRun = spec.data?.spec?.class === 'run-once' && spec.data.spec.ui.run === 'async'
    if (appRunPath === 'direct') {
      return named.flatMap((entry) => {
        if (!entry.curlCommand) return []
        const parsed = parseWorkflowCurls(splitCurlText(entry.curlCommand).curls)
        if (!parsed.ok) return []
        return parsed.endpoints.map((endpoint) => ({
          ...endpoint,
          name: entry.name,
          headers: asyncRun
            ? { ...endpoint.headers, 'X-Execution-Mode': 'async' }
            : endpoint.headers,
        }))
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
        headers: {
          'Content-Type': 'application/json',
          ...(asyncRun ? { 'X-Execution-Mode': 'async' } : {}),
        },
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
  }, [agentId, appEndpoints, appRunPath, spec.data?.spec, workspaceId])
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
    const compiledUi = isRecordLike(compiledState?.ui) ? compiledState.ui : null
    const stored =
      compiledUi && Array.isArray(compiledUi.conversations) ? readStoredChat(agentId) : null
    const storedUi = storedChatUi(stored)
    if (storedUi && compiledUi) {
      store.update({
        '/ui': {
          ...compiledUi,
          ...storedUi,
          conversations: Array.isArray(storedUi.conversations) ? storedUi.conversations : [],
          messages: Array.isArray(storedUi.messages) ? storedUi.messages : [],
          activeConversation:
            typeof storedUi.activeConversation === 'string' ? storedUi.activeConversation : '',
          draft: typeof storedUi.draft === 'string' ? storedUi.draft : '',
        },
      })
      if (stored && isRecordLike(stored.form)) {
        store.update({ '/form': { ...stored.form, files: [] } })
      }
    }
    if (spec.data?.spec?.class === 'multi-step' && spec.data.spec.ui.features?.draft) {
      const storedWizard = readStoredWizard(agentId)
      if (storedWizard) {
        store.update({
          ...(isRecordLike(storedWizard.ui) ? { '/ui': storedWizard.ui } : {}),
          ...(isRecordLike(storedWizard.form) ? { '/form': storedWizard.form } : {}),
          ...(isRecordLike(storedWizard.data) ? { '/data': storedWizard.data } : {}),
        })
      }
    }
  }, [agentId, compiledState, spec.data?.spec, store])

  useEffect(() => {
    const compiledUi = isRecordLike(compiledState?.ui) ? compiledState.ui : null
    if (!compiledUi || !Array.isArray(compiledUi.conversations)) return
    const timer = window.setInterval(() => {
      const current = store.getSnapshot()
      const uiState = current.ui
      if (isRecordLike(uiState) && Array.isArray(uiState.conversations)) {
        writeStoredChat(agentId, uiState, current.form)
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [agentId, compiledState, store])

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
  const setSchedule = useSetAgentBuilderSchedule()
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const selectedRun = isRecordLike(snapshot.ui) ? snapshot.ui.selectedRun : null
  const selectedExecutionId =
    isRecordLike(selectedRun) && typeof selectedRun.id === 'string' ? selectedRun.id : ''
  const mainWorkflowId =
    agent.data?.agent.workflowId ?? workflowIdFromExecuteUrl(endpoints[0]?.url ?? '')
  const selectedExecution = useWorkflowExecution(
    mainWorkflowId,
    selectedExecutionId,
    isBackground && Boolean(selectedExecutionId)
  )
  useEffect(() => {
    if (!schedule.data) return
    const { enabled, nextRunAt, delivery, failureDelivery, runs, latestResult } = schedule.data
    const run = store.getSnapshot().run
    const viewingHistory = isRecordLike(run) && run.endpoint === 'history'
    store.update({
      [OPS_STATE_PATH]: {
        schedule: schedule.data.schedule,
        status: enabled ? 'On' : 'Off',
        nextRun: enabled && nextRunAt ? new Date(nextRunAt).toLocaleString() : 'Not scheduled',
        delivery: delivery ?? 'Run history only',
        failureDelivery: failureDelivery ?? 'Run history only',
        runs: runs.map((item) => ({
          id: item.executionId,
          startedAt: new Date(item.startedAt).toLocaleString(),
          trigger: item.trigger,
          status: item.status,
          duration: item.durationMs === null ? '' : `${Math.round(item.durationMs / 1000)}s`,
        })),
      },
      ...(latestResult !== null && latestResult !== undefined && !viewingHistory
        ? {
            '/data/result': normalizeUiOutput(latestResult),
            '/run/status': 'done',
          }
        : {}),
    })
  }, [schedule.data, store])

  useEffect(() => {
    if (!isBackground || !schedule.data) return
    if (!isRecordLike(snapshot.ui) || snapshot.ui.scheduleFlip !== true) return
    store.update({ '/ui/scheduleFlip': false })
    setSchedule.mutate({
      agentId,
      workspaceId,
      enabled: !schedule.data.enabled,
    })
  }, [agentId, isBackground, schedule.data, setSchedule.mutate, snapshot.ui, store, workspaceId])

  useEffect(() => {
    if (!isBackground) return
    const status = isRecordLike(snapshot.run) ? snapshot.run.status : ''
    if (status === 'done' || status === 'error' || status === 'cancelled') {
      void schedule.refetch()
    }
  }, [isBackground, schedule.refetch, snapshot.run])

  useEffect(() => {
    const recorded = selectedExecution.data
    if (!recorded) return
    const run = store.getSnapshot().run
    if (isRecordLike(run) && run.status === 'running' && run.endpoint !== 'history') return
    if (recorded.status === 'completed') {
      store.update({
        '/data/result': normalizeUiOutput(recorded.finalOutput),
        '/run': { status: 'done', error: '', endpoint: 'history' },
      })
      return
    }
    if (recorded.status === 'failed' || recorded.status === 'cancelled') {
      store.update({
        '/run': {
          status: recorded.status === 'cancelled' ? 'cancelled' : 'error',
          error: recorded.error ?? 'The run failed.',
          endpoint: 'history',
        },
      })
    }
  }, [selectedExecution.data, store])

  useEffect(() => {
    if (!screen || !loadedEndpoints) return
    const loads = initialLoads(screen)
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
  }, [screen, loadedEndpoints, setState, store])

  if (agent.isLoading || ui.isLoading) {
    return (
      <div className='flex h-full items-center justify-center'>
        <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
      </div>
    )
  }

  if (!screen && (agent.isError || ui.isError)) {
    return (
      <div className='flex h-full items-center justify-center px-6 text-[var(--text-muted)] text-small'>
        Couldn't open this app.
      </div>
    )
  }

  if (!screen || !saved) {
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
        <Renderer spec={screen} registry={registry} />
      </JSONUIProvider>
    </AuroraSpecFrame>
  )
}
