'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { ArrowUp, Sparkles, Undo } from '@sim/emcn/icons'
import { getErrorMessage } from '@sim/utils/errors'
import { generateShortId } from '@sim/utils/id'
import Link from 'next/link'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { staleBlocksCompiledUi, testsBlockUi } from '@/lib/agent-builder/test-gate'
import type {
  AgentBuilderTestCasesResult,
  AgentBuilderUiVersion,
} from '@/lib/api/contracts/agent-builder'
import { AgentApp } from '@/app/workspace/[workspaceId]/agent-builder/[agentId]/app/agent-app'
import {
  useAgentBuilder,
  useAgentBuilderTools,
  useAgentBuilderUi,
  useAgentBuilderUiVersions,
  useCompileAgentBuilderUi,
  useCreateAgentBuilderWorkflow,
  useGenerateAgentBuilderTestCases,
  useRestoreAgentBuilderUiVersion,
  useReviseAgentBuilderUi,
  useSetAgentBuilderSchedule,
  useUpdateAgentBuilderSpec,
} from '@/hooks/queries/agent-builder'

const HISTORY_TURNS = 8

const TIER_LABELS: Record<string, string> = {
  compile: 'Built from the spec',
  restore: 'Restored',
  theme: 'Colors',
  slots: 'Text and fields',
  layout: 'Layout',
  template: 'Template',
}

interface ChatTurn {
  id: string
  role: 'user' | 'assistant'
  text: string
  at: number
  proposal?: { spec: AgentSpec; summary: string; applied: boolean }
}

interface AgentSchedule {
  /** When the agent runs, in plain language. */
  description: string
  /** Who each result is sent to, when it is sent anywhere. */
  delivery: string | null
  /** Who a failed run is reported to, when it is reported anywhere. */
  failureDelivery: string | null
  enabled: boolean
}

interface SpecUiStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  specRevision: number
  spec: AgentSpec
  testCasesResult: AgentBuilderTestCasesResult | null
  staleFromStep: AgentBuilderStaleStep | null
  /** Set for a background agent. */
  schedule: AgentSchedule | null
  autoGenerate: boolean
  onAutoGenerateHandled: () => void
}

/**
 * A background agent's schedule stays off while it is built and tested, so nothing is sent and
 * the cron does not run. Turning it on here is the last step of the wizard.
 */
function ScheduleBar({
  workspaceId,
  agentId,
  schedule,
}: {
  workspaceId: string
  agentId: string
  schedule: AgentSchedule
}) {
  const setSchedule = useSetAgentBuilderSchedule()
  const next = !schedule.enabled
  const status = schedule.enabled
    ? `On. ${schedule.description}${schedule.delivery ? `, sending each result to ${schedule.delivery}` : ''}${schedule.failureDelivery ? `, reporting a failure to ${schedule.failureDelivery}` : ''}.`
    : `Off. Once on, it runs: ${schedule.description}. Test runs never send results.`

  return (
    <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b px-6 py-3'>
      <div className='min-w-0'>
        <p className='text-[var(--text-primary)] text-small'>Schedule</p>
        <p className='text-[var(--text-muted)] text-caption'>{status}</p>
        {setSchedule.error ? (
          <p className='text-[var(--text-error)] text-caption'>{setSchedule.error.message}</p>
        ) : null}
      </div>
      <Button
        variant={next ? 'primary' : 'outline'}
        size='sm'
        disabled={setSchedule.isPending}
        onClick={() => setSchedule.mutate({ agentId, workspaceId, enabled: next })}
        className='shrink-0 gap-1.5'
      >
        {setSchedule.isPending ? <Loader className='size-[14px] animate-spin' /> : null}
        {next ? 'Turn on schedule' : 'Turn off schedule'}
      </Button>
    </div>
  )
}

function savedTurns(versions: AgentBuilderUiVersion[]): ChatTurn[] {
  return versions
    .filter((version) => version.request)
    .flatMap((version) => {
      const at = Date.parse(version.createdAt)
      return [
        { id: `v${version.version}-q`, role: 'user' as const, text: version.request ?? '', at },
        {
          id: `v${version.version}-a`,
          role: 'assistant' as const,
          text: version.reply || 'Updated the UI.',
          at: at + 1,
        },
      ]
    })
}

/**
 * The UI step for agents with a spec: the screen is compiled from the spec, edited through a
 * revision chat that changes only what each request asks for, and kept as numbered versions.
 */
export function SpecUiStep({
  workspaceId,
  agentId,
  agentName,
  specRevision,
  spec,
  testCasesResult,
  staleFromStep,
  schedule,
  autoGenerate,
  onAutoGenerateHandled,
}: SpecUiStepProps) {
  const uiQuery = useAgentBuilderUi(workspaceId, agentId)
  const versionsQuery = useAgentBuilderUiVersions(workspaceId, agentId)
  const compile = useCompileAgentBuilderUi()
  const revise = useReviseAgentBuilderUi()
  const restore = useRestoreAgentBuilderUiVersion()
  const updateSpec = useUpdateAgentBuilderSpec()
  const agentQuery = useAgentBuilder(workspaceId, agentId)
  const toolsQuery = useAgentBuilderTools(workspaceId, agentId)
  const buildWorkflow = useCreateAgentBuilderWorkflow()
  const runTests = useGenerateAgentBuilderTestCases()
  const [rebuilding, setRebuilding] = useState(false)
  const [draft, setDraft] = useState('')
  const [localTurns, setLocalTurns] = useState<ChatTurn[]>([])
  const [panel, setPanel] = useState<'chat' | 'history'>('chat')
  const [error, setError] = useState<string | null>(null)
  const autoTriggeredRef = useRef(false)
  const chatBottomRef = useRef<HTMLDivElement>(null)

  const current = uiQuery.data?.result ?? null
  const compiled = current?.slots !== undefined && current.version !== undefined
  const versions = versionsQuery.data?.versions ?? []
  const previous = compiled
    ? versions.find((version) => current.version !== undefined && version.version < current.version)
    : undefined
  const busy =
    compile.isPending ||
    revise.isPending ||
    restore.isPending ||
    updateSpec.isPending ||
    rebuilding ||
    buildWorkflow.isPending ||
    runTests.isPending
  const uiStale = staleBlocksCompiledUi({ spec, staleFromStep }) ? staleFromStep : null
  const canRebuild =
    !staleBlocksCompiledUi({ spec, staleFromStep }) &&
    !testsBlockUi({ spec, staleFromStep, testCasesResult })
  const outOfDate = compiled && current.specRevision !== specRevision
  const turns = [...savedTurns(versions), ...localTurns].sort((a, b) => a.at - b.at)

  const runCompile = (refillCopy: boolean) => {
    setError(null)
    compile.mutate(
      { agentId, workspaceId, refillCopy },
      { onError: (err) => setError(getErrorMessage(err, 'Could not build the UI')) }
    )
  }

  useEffect(() => {
    if (!autoGenerate || uiQuery.isLoading || autoTriggeredRef.current) return
    autoTriggeredRef.current = true
    onAutoGenerateHandled()
    if (canRebuild && (!compiled || uiStale === 'ui')) runCompile(false)
  })

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns.length, revise.isPending])

  const addTurns = (...next: ChatTurn[]) => setLocalTurns((prev) => [...prev, ...next])

  const send = async () => {
    const message = draft.trim()
    if (!message || busy || current?.version === undefined) return
    setDraft('')
    const userTurn: ChatTurn = {
      id: generateShortId(),
      role: 'user',
      text: message,
      at: Date.now(),
    }
    const history = turns
      .slice(-HISTORY_TURNS)
      .map((turn) => ({ role: turn.role, content: turn.text }))
    try {
      const res = await revise.mutateAsync({
        agentId,
        workspaceId,
        message,
        history,
        baseVersion: current.version,
      })
      if (res.result?.version !== current.version) {
        if (res.droppedSlots.length > 0) {
          addTurns({
            id: generateShortId(),
            role: 'assistant',
            text: `The new layout has no place for: ${res.droppedSlots.join(', ')}. Undo brings them back.`,
            at: Date.now() + 2,
          })
        }
        return
      }
      const issues = res.issues.length > 0 ? `\n\n${res.issues.join('\n')}` : ''
      addTurns(userTurn, {
        id: generateShortId(),
        role: 'assistant',
        text: `${res.reply}${issues}`,
        at: Date.now(),
        ...(res.proposal ? { proposal: { ...res.proposal, applied: false } } : {}),
      })
    } catch (err) {
      addTurns(userTurn, {
        id: generateShortId(),
        role: 'assistant',
        text: `Could not update the UI: ${getErrorMessage(err)}`,
        at: Date.now(),
      })
    }
  }

  const applyProposal = async (turn: ChatTurn) => {
    if (!turn.proposal || busy) return
    try {
      await updateSpec.mutateAsync({
        agentId,
        workspaceId,
        spec: turn.proposal.spec,
        expectedRevision: specRevision,
      })
      setLocalTurns((prev) =>
        prev.map((item) =>
          item.id === turn.id && item.proposal
            ? { ...item, proposal: { ...item.proposal, applied: true } }
            : item
        )
      )
      addTurns({
        id: generateShortId(),
        role: 'assistant',
        text: 'Saved to the agent spec. Rebuild the affected steps when you are ready. The schedule stays off.',
        at: Date.now(),
      })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the change to the spec'))
    }
  }

  const rebuildAffected = async () => {
    if (busy) return
    setError(null)
    setRebuilding(true)
    try {
      const tools = toolsQuery.data?.tools ?? []
      if (tools.some((tool) => !tool.connected)) {
        setError('Connect every required tool before rebuilding.')
        return
      }
      await buildWorkflow.mutateAsync({
        agentId,
        workspaceId,
        updateFromPrd: Boolean(agentQuery.data?.agent.workflowId),
      })
      const tests = await runTests.mutateAsync({ agentId, workspaceId })
      const waiting = tests.testCases.filter((item) => item.status === 'needs-input')
      if (waiting.length > 0) {
        const missing = waiting.flatMap((item) => item.missingInputs ?? [])
        setError(
          missing.length > 0
            ? `A real value is needed for ${[...new Set(missing)].join(', ')} before tests can run.`
            : 'A real value is needed before tests can run.'
        )
        return
      }
      await compile.mutateAsync({ agentId, workspaceId, refillCopy: false })
      addTurns({
        id: generateShortId(),
        role: 'assistant',
        text: 'Rebuilt the workflow, tests, and UI. The schedule is still off.',
        at: Date.now(),
      })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not rebuild the affected steps'))
    } finally {
      setRebuilding(false)
    }
  }

  const runRestore = (version: number) => {
    setError(null)
    restore.mutate(
      { agentId, workspaceId, version },
      { onError: (err) => setError(getErrorMessage(err, 'Could not restore that version')) }
    )
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex shrink-0 items-center justify-between gap-4 border-[var(--border)] border-b px-6 py-3'>
        <div className='min-w-0'>
          <h1 className='truncate text-[var(--text-primary)] text-base tracking-tight'>
            <span className='font-semibold'>UI</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='truncate text-[var(--text-muted)] text-caption'>
            Built from the agent spec. Describe a change to edit it.
          </p>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          {compiled && previous ? (
            <Button
              variant='outline'
              size='sm'
              disabled={busy}
              onClick={() => runRestore(previous.version)}
              className='gap-1.5'
            >
              <Undo className='size-[14px]' />
              Undo
            </Button>
          ) : null}
          <Link
            href={`/workspace/${workspaceId}/agent-builder/${agentId}?step=2`}
            className='text-[var(--text-primary)] text-small underline-offset-2 hover:underline'
          >
            Edit spec
          </Link>
          {compiled ? (
            <a
              href={`/apps/${workspaceId}/${agentId}`}
              className='text-[var(--text-primary)] text-small underline-offset-2 hover:underline'
              onClick={(event) => {
                if (
                  (uiStale || outOfDate) &&
                  !window.confirm('This app is out of date. Open it anyway?')
                ) {
                  event.preventDefault()
                }
              }}
            >
              {uiStale || outOfDate ? 'Open app (out of date)' : 'Open app'}
            </a>
          ) : null}
          {compiled ? (
            <>
              <Button
                variant='outline'
                size='sm'
                disabled={busy || !canRebuild}
                onClick={() => runCompile(true)}
              >
                Rewrite text
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setPanel(panel === 'chat' ? 'history' : 'chat')}
              >
                {panel === 'chat' ? 'History' : 'Edit UI'}
              </Button>
            </>
          ) : null}
          <Button
            variant={compiled && !outOfDate ? 'outline' : 'primary'}
            size='sm'
            disabled={busy || !canRebuild || uiQuery.isLoading}
            onClick={() => runCompile(false)}
            className='gap-1.5'
          >
            {compile.isPending ? (
              <Loader className='size-[14px] animate-spin' />
            ) : (
              <Sparkles className='size-[14px]' />
            )}
            {compiled ? 'Rebuild UI' : 'Build UI'}
          </Button>
        </div>
      </div>

      {schedule && compiled ? (
        <ScheduleBar workspaceId={workspaceId} agentId={agentId} schedule={schedule} />
      ) : null}

      {uiStale || outOfDate ? (
        <div className='shrink-0 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3 text-[var(--text-primary)] text-small'>
          {uiStale
            ? staleStepMessage(uiStale)
            : 'The agent spec changed after this UI was built. Rebuild the UI before editing it.'}
        </div>
      ) : null}

      {error ? (
        <div className='shrink-0 border-[var(--border)] border-b bg-[var(--surface-5)] px-6 py-3 text-[var(--text-error)] text-small'>
          {error}
        </div>
      ) : null}

      <div className='flex min-h-0 flex-1 overflow-hidden'>
        {compiled ? (
          <aside className='flex h-full w-[340px] shrink-0 flex-col border-[var(--border)] border-r bg-[var(--bg)]'>
            <div className='shrink-0 border-[var(--border)] border-b px-4 py-3'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                {panel === 'chat' ? 'Edit UI' : 'Versions'}
              </p>
            </div>
            {panel === 'history' ? (
              <div className='min-h-0 flex-1 overflow-y-auto px-4 py-4'>
                <div className='flex flex-col gap-2'>
                  {versions.map((version) => (
                    <div
                      key={version.version}
                      className='flex items-start justify-between gap-3 rounded-lg border border-[var(--border)] px-3 py-2.5'
                    >
                      <div className='min-w-0'>
                        <p className='text-[var(--text-primary)] text-caption'>
                          Version {version.version} · {TIER_LABELS[version.tier] ?? version.tier}
                        </p>
                        <p className='truncate text-[var(--text-muted)] text-caption'>
                          {version.request ?? new Date(version.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {version.version === current.version ? (
                        <span className='shrink-0 text-[var(--text-muted)] text-caption'>
                          Current
                        </span>
                      ) : (
                        <Button
                          variant='outline'
                          size='sm'
                          disabled={busy}
                          onClick={() => runRestore(version.version)}
                        >
                          Restore
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className='min-h-0 flex-1 overflow-y-auto px-4 py-4'>
                  {turns.length === 0 && !revise.isPending ? (
                    <div className='flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-3.5 text-[var(--text-muted)] text-caption leading-relaxed'>
                      <p className='font-medium text-[var(--text-secondary)]'>
                        Describe a change, then send:
                      </p>
                      <p>• &ldquo;Rename the run button to Score leads&rdquo;</p>
                      <p>• &ldquo;Show the results as cards&rdquo;</p>
                      <p>• &ldquo;Use a dark green accent&rdquo;</p>
                    </div>
                  ) : (
                    <div className='flex flex-col gap-3'>
                      {turns.map((turn) =>
                        turn.role === 'user' ? (
                          <div key={turn.id} className='flex justify-end'>
                            <div className='max-w-[85%] rounded-2xl rounded-br-md bg-[var(--surface-5)] px-3.5 py-2.5 text-[var(--text-primary)] text-caption leading-relaxed'>
                              <p className='whitespace-pre-wrap'>{turn.text}</p>
                            </div>
                          </div>
                        ) : (
                          <div key={turn.id} className='flex items-start gap-2'>
                            <div className='mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--text-icon)]'>
                              <Sparkles className='size-3' />
                            </div>
                            <div className='flex min-w-0 flex-col gap-2 pt-0.5'>
                              <p className='whitespace-pre-wrap text-[var(--text-body)] text-caption leading-relaxed'>
                                {turn.text}
                              </p>
                              {turn.proposal ? (
                                <div className='flex flex-col gap-2 rounded-lg border border-[var(--border)] p-2.5'>
                                  <p className='text-[var(--text-secondary)] text-caption'>
                                    {turn.proposal.summary}
                                  </p>
                                  <p className='text-[var(--text-muted)] text-caption'>
                                    This changes what the agent takes or returns, so the workflow
                                    and tests must be rebuilt.
                                  </p>
                                  <Button
                                    variant='primary'
                                    size='sm'
                                    disabled={busy || turn.proposal.applied}
                                    onClick={() => void applyProposal(turn)}
                                    className='self-start'
                                  >
                                    {turn.proposal.applied ? 'Saved to spec' : 'Save to spec'}
                                  </Button>
                                  {turn.proposal.applied ? (
                                    <Button
                                      variant='outline'
                                      size='sm'
                                      disabled={busy}
                                      onClick={() => void rebuildAffected()}
                                      className='self-start'
                                    >
                                      Rebuild affected steps
                                    </Button>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        )
                      )}
                      {revise.isPending ? (
                        <>
                          <div className='flex justify-end'>
                            <div className='max-w-[85%] rounded-2xl rounded-br-md bg-[var(--surface-5)] px-3.5 py-2.5 text-[var(--text-primary)] text-caption leading-relaxed'>
                              <p className='whitespace-pre-wrap'>{revise.variables?.message}</p>
                            </div>
                          </div>
                          <div className='flex items-center gap-2 text-[var(--text-muted)] text-caption'>
                            <Loader className='size-3.5 animate-spin' />
                            <span>Updating UI...</span>
                          </div>
                        </>
                      ) : null}
                      <div ref={chatBottomRef} />
                    </div>
                  )}
                </div>
                <div className='shrink-0 border-[var(--border)] border-t p-3'>
                  <div className='flex items-end gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 transition-colors focus-within:border-[var(--text-muted)]'>
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          void send()
                        }
                      }}
                      placeholder='Describe what to change...'
                      rows={4}
                      disabled={busy || outOfDate}
                      className='min-w-0 flex-1 resize-none bg-transparent px-1 py-0.5 text-[var(--text-primary)] text-caption leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none'
                    />
                    <button
                      type='button'
                      disabled={!draft.trim() || busy || outOfDate}
                      onClick={() => void send()}
                      aria-label='Apply UI change'
                      className={cn(
                        'flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-caption transition-colors',
                        draft.trim() && !busy && !outOfDate
                          ? 'bg-[var(--text-primary)] text-[var(--bg)] hover:opacity-90'
                          : 'cursor-not-allowed bg-[var(--surface-5)] text-[var(--text-muted)]'
                      )}
                    >
                      <ArrowUp className='size-3.5' />
                    </button>
                  </div>
                </div>
              </>
            )}
          </aside>
        ) : null}

        <div className='min-h-0 flex-1 overflow-y-auto'>
          {uiQuery.isLoading || compile.isPending ? (
            <div className='flex h-full min-h-[320px] items-center justify-center gap-3 px-6'>
              <Loader className='size-4 shrink-0 animate-spin text-[var(--brand-blue)]' />
              <span className='text-[var(--text-primary)] text-small'>
                {compile.isPending ? 'Building the UI from the spec...' : 'Loading the UI...'}
              </span>
            </div>
          ) : compiled ? (
            <AgentApp workspaceId={workspaceId} agentId={agentId} />
          ) : (
            <div className='flex h-full min-h-[320px] flex-col items-center justify-center gap-2 px-6'>
              <p className='max-w-md text-center text-[var(--text-muted)] text-small'>
                {current
                  ? 'This UI was generated before the agent had a spec. Build it from the spec to edit it here.'
                  : 'Build the UI from the agent spec.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
