'use client'

import { useEffect, useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { Check, Sparkles } from '@sim/emcn/icons'
import { useQueryClient } from '@tanstack/react-query'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { requestJson } from '@/lib/api/client/request'
import { saveAgentBuilderToolSecretContract } from '@/lib/api/contracts/agent-builder'
import { INTEGRATIONS } from '@/lib/integrations'
import {
  CONNECT_MODE,
  CONNECT_QUERY_PARAM,
} from '@/app/workspace/[workspaceId]/integrations/connect-route'
import { agentBuilderKeys, useAgentBuilderTools } from '@/hooks/queries/agent-builder'

interface ToolsStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  workflowId: string | null
  isCreatingWorkflow?: boolean
  staleFromStep?: AgentBuilderStaleStep | null
  /** The builder moved the user here from a later step because a required tool disconnected. */
  returnedForDisconnect?: boolean
  onGoToClarify: () => void
  onCreateWorkflow: () => void
  onUpdateWorkflow: () => void
  onViewWorkflow: () => void
  onOpenWorkflow: (workflowId: string) => void
}

export function ToolsStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  isCreatingWorkflow = false,
  staleFromStep = null,
  returnedForDisconnect = false,
  onGoToClarify,
  onCreateWorkflow,
  onUpdateWorkflow,
  onViewWorkflow,
  onOpenWorkflow,
}: ToolsStepProps) {
  const queryClient = useQueryClient()
  const toolsQuery = useAgentBuilderTools(workspaceId, agentId, Boolean(agentId))
  const [keyDraft, setKeyDraft] = useState<{ blockType: string; value: string } | null>(null)
  const [savingType, setSavingType] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const reportedStale = toolsQuery.data?.staleFromStep
  useEffect(() => {
    if (reportedStale === undefined) return
    queryClient.setQueryData(
      ['agent-builder', 'detail', workspaceId, agentId],
      (current: { agent?: { staleFromStep?: AgentBuilderStaleStep | null } } | undefined) => {
        if (!current?.agent || current.agent.staleFromStep === reportedStale) return current
        return { ...current, agent: { ...current.agent, staleFromStep: reportedStale } }
      }
    )
  }, [agentId, queryClient, reportedStale, workspaceId])

  const tools = toolsQuery.data?.tools ?? []
  const allConnected = toolsQuery.data?.allConnected === true
  const resolvedWorkflowId = toolsQuery.data?.workflowId ?? workflowId
  const resolvedStale = reportedStale === undefined ? staleFromStep : reportedStale
  const workflowNeedsUpdate = Boolean(resolvedWorkflowId) && resolvedStale === 'workflow'
  const prdStale = resolvedStale === 'prd'

  const handleChooseAccount = async (blockType: string, credentialId: string) => {
    setSavingType(blockType)
    setSaveError(null)
    try {
      await requestJson(saveAgentBuilderToolSecretContract, {
        params: { agentId },
        body: { workspaceId, blockType, credentialId },
      })
      await queryClient.invalidateQueries({
        queryKey: agentBuilderKeys.tools(workspaceId, agentId),
      })
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save that account.')
    } finally {
      setSavingType(null)
    }
  }

  const handleConnectTool = (tool: {
    blockType: string
    authType?: 'oauth' | 'service_account' | 'api_key' | 'none'
    providerId?: string
  }) => {
    if (tool.authType === 'api_key') {
      setSaveError(null)
      setKeyDraft({ blockType: tool.blockType, value: '' })
      return
    }
    const normalizedBlock = tool.blockType.toLowerCase()
    const strippedSlug = normalizedBlock.replace(/_v\d+$/, '').replaceAll('_', '-')
    const matchedIntegration = INTEGRATIONS.find(
      (item) =>
        item.type.toLowerCase() === normalizedBlock ||
        item.slug.toLowerCase() === normalizedBlock ||
        item.slug.toLowerCase() === strippedSlug ||
        (tool.providerId ? item.slug.toLowerCase() === tool.providerId.toLowerCase() : false)
    )

    const mode =
      tool.authType === 'service_account' ? CONNECT_MODE.serviceAccount : CONNECT_MODE.oauth
    if (matchedIntegration) {
      const base = `/workspace/${workspaceId}/integrations/${encodeURIComponent(matchedIntegration.slug)}`
      window.open(`${base}?${CONNECT_QUERY_PARAM}=${mode}`, '_blank', 'noopener')
      return
    }

    window.open(`/workspace/${workspaceId}/integrations`, '_blank', 'noopener')
  }

  const handleSaveKey = async (blockType: string) => {
    const apiKey = keyDraft?.blockType === blockType ? keyDraft.value.trim() : ''
    if (!apiKey || savingType) return
    setSavingType(blockType)
    setSaveError(null)
    try {
      const saved = await requestJson(saveAgentBuilderToolSecretContract, {
        params: { agentId },
        body: { workspaceId, blockType, apiKey },
      })
      queryClient.setQueryData(
        ['agent-builder', 'tools', workspaceId, agentId],
        (current: { tools?: Array<{ blockType: string; connected: boolean }> } | undefined) => {
          if (!current?.tools) return current
          return {
            ...current,
            tools: current.tools.map((tool) =>
              tool.blockType === blockType || tool.blockType === saved.blockType
                ? { ...tool, blockType: saved.blockType, connected: true }
                : tool
            ),
            allConnected: current.tools.every((tool) =>
              tool.blockType === blockType || tool.blockType === saved.blockType
                ? true
                : tool.connected
            ),
          }
        }
      )
      setKeyDraft(null)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the API key.')
    } finally {
      setSavingType(null)
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      {prdStale ? (
        <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
          <p className='text-[var(--text-primary)] text-small'>{staleStepMessage('prd')}</p>
          <Button variant='primary' className='shrink-0' onClick={onGoToClarify}>
            Go to Clarify
          </Button>
        </div>
      ) : null}
      {returnedForDisconnect && !allConnected ? (
        <div className='rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4 text-[var(--text-primary)] text-small'>
          A required account is no longer connected. Reconnect it to continue.
        </div>
      ) : null}
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Tools &amp; integrations</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            Add the accounts, credentials, and API keys this workflow needs before the Agent tab.
          </p>
        </div>

        <div className='flex shrink-0 items-center gap-2'>
          {resolvedWorkflowId && (
            <Button
              variant='outline'
              size='sm'
              disabled={!allConnected}
              onClick={() => onOpenWorkflow(resolvedWorkflowId)}
            >
              Open Workflow
            </Button>
          )}
        </div>
      </div>

      {toolsQuery.isLoading ? (
        <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
          <div className='flex items-center gap-3'>
            <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
              <Loader className='size-4 animate-spin' />
            </div>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                Analyzing your PRD for required tools...
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                Matching your agent requirements against available Agentic AI integrations and
                checking connections.
              </p>
            </div>
          </div>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className='h-28 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg)]'
              />
            ))}
          </div>
        </div>
      ) : toolsQuery.error ? (
        <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
          {toolsQuery.error.message}
        </div>
      ) : tools.length === 0 ? (
        <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-5'>
          <div className='flex items-center gap-3'>
            <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
              <Check className='size-4' />
            </span>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                No external tools required
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                {resolvedWorkflowId
                  ? 'Your workflow is ready. Continue to the Agent tab to deploy and test.'
                  : 'Your PRD requires no external tool connections. Generate the workflow to continue.'}
              </p>
            </div>
          </div>
          {workflowNeedsUpdate ? (
            <div className='flex shrink-0 items-center gap-2'>
              <Button variant='outline' disabled={prdStale} onClick={onViewWorkflow}>
                View Workflow
              </Button>
              <Button
                variant='primary'
                disabled={prdStale || isCreatingWorkflow}
                onClick={onUpdateWorkflow}
                className='gap-1.5'
              >
                <Sparkles className='size-[14px]' />
                Update workflow
              </Button>
            </div>
          ) : !resolvedWorkflowId ? (
            <Button
              variant='primary'
              disabled={prdStale || isCreatingWorkflow}
              onClick={onCreateWorkflow}
              className='shrink-0 gap-1.5'
            >
              <Sparkles className='size-[14px]' />
              Generate Workflow
            </Button>
          ) : (
            <Button
              variant='primary'
              disabled={prdStale}
              onClick={onViewWorkflow}
              className='shrink-0 gap-1.5'
            >
              <Sparkles className='size-[14px]' />
              View Workflow
            </Button>
          )}
        </div>
      ) : (
        <div className='flex flex-col gap-4'>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {tools.map((tool) => (
              <div
                key={tool.id}
                className='flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4'
              >
                <div className='flex items-start justify-between gap-3'>
                  <div className='flex flex-col gap-1'>
                    <div className='flex items-center gap-2'>
                      <span className='font-medium text-[var(--text-primary)] text-small'>
                        {tool.name}
                      </span>
                      <span className='rounded-full border border-[var(--border)] bg-[var(--surface-5)] px-2 py-0.5 text-[var(--text-muted)] text-caption uppercase'>
                        {tool.authType === 'oauth'
                          ? 'Account'
                          : tool.authType === 'service_account'
                            ? 'Credential'
                            : 'API key'}
                      </span>
                    </div>
                    <p className='line-clamp-2 text-[var(--text-muted)] text-caption'>
                      {tool.description}
                    </p>
                  </div>

                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 font-medium text-caption',
                      tool.connected
                        ? 'bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'
                        : 'bg-[var(--surface-5)] text-[var(--text-muted)]'
                    )}
                  >
                    {tool.connected
                      ? tool.authType === 'api_key'
                        ? 'Key saved'
                        : 'Connected'
                      : tool.authType === 'api_key'
                        ? 'Key needed'
                        : 'Not connected'}
                  </span>
                </div>

                {!tool.connected &&
                tool.authType === 'api_key' &&
                keyDraft?.blockType === tool.blockType ? (
                  <form
                    className='flex items-center gap-2'
                    onSubmit={(event) => {
                      event.preventDefault()
                      void handleSaveKey(tool.blockType)
                    }}
                  >
                    <input
                      type='password'
                      autoComplete='off'
                      value={keyDraft.value}
                      onChange={(event) =>
                        setKeyDraft({ blockType: tool.blockType, value: event.target.value })
                      }
                      placeholder='API key'
                      className='min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--surface-5)] px-2 py-1 text-[var(--text-primary)] text-caption'
                    />
                    <Button
                      type='submit'
                      variant='primary'
                      size='sm'
                      disabled={savingType === tool.blockType || keyDraft.value.trim().length === 0}
                    >
                      {savingType === tool.blockType ? 'Saving' : 'Save'}
                    </Button>
                  </form>
                ) : null}

                {tool.accounts && tool.accounts.length > 1 ? (
                  <label className='flex flex-col gap-1 text-[var(--text-muted)] text-caption'>
                    Choose the account this tool should use
                    <select
                      className='rounded-md border border-[var(--border)] bg-[var(--surface-5)] px-2 py-1 text-[var(--text-primary)] text-caption'
                      value={tool.chosenAccountId ?? ''}
                      disabled={savingType === tool.blockType}
                      onChange={(event) => {
                        if (event.target.value) {
                          void handleChooseAccount(tool.blockType, event.target.value)
                        }
                      }}
                    >
                      <option value=''>Select an account</option>
                      {tool.accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.displayName}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}

                {!tool.connected &&
                  tool.authType !== 'none' &&
                  !(tool.accounts && tool.accounts.length > 1) &&
                  keyDraft?.blockType !== tool.blockType && (
                    <div className='flex justify-end'>
                      <Button variant='primary' size='sm' onClick={() => handleConnectTool(tool)}>
                        {tool.authType === 'api_key'
                          ? 'Add API key'
                          : tool.authType === 'service_account'
                            ? 'Add credential'
                            : 'Connect'}
                      </Button>
                    </div>
                  )}
              </div>
            ))}
          </div>

          {saveError ? <p className='text-[var(--text-error)] text-caption'>{saveError}</p> : null}
          <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                {!allConnected
                  ? 'Finish the required tools'
                  : workflowNeedsUpdate
                    ? 'Workflow is out of date'
                    : resolvedWorkflowId
                      ? 'Workflow created'
                      : 'All required tools are connected'}
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                {!allConnected
                  ? 'Connect every required account, credential, and API key before continuing.'
                  : workflowNeedsUpdate
                    ? 'The PRD changed. Update the workflow so it matches, or view the current canvas.'
                    : resolvedWorkflowId
                      ? 'Your workflow is already saved. View it on the Agent page.'
                      : 'Generate the workflow based on your PRD and connected tools.'}
              </p>
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              {workflowNeedsUpdate ? (
                <>
                  <Button
                    variant='outline'
                    disabled={prdStale || !allConnected}
                    onClick={onViewWorkflow}
                  >
                    View Workflow
                  </Button>
                  <Button
                    variant='primary'
                    disabled={prdStale || !allConnected || isCreatingWorkflow}
                    onClick={onUpdateWorkflow}
                    className='gap-1.5'
                  >
                    <Sparkles className='size-[14px]' />
                    Update workflow
                  </Button>
                </>
              ) : resolvedWorkflowId ? (
                <Button
                  variant='primary'
                  disabled={prdStale || !allConnected}
                  onClick={onViewWorkflow}
                  className='gap-1.5'
                >
                  <Sparkles className='size-[14px]' />
                  View Workflow
                </Button>
              ) : (
                <Button
                  variant='primary'
                  disabled={prdStale || !allConnected || isCreatingWorkflow}
                  onClick={onCreateWorkflow}
                  className='gap-1.5'
                >
                  <Sparkles className='size-[14px]' />
                  Generate Workflow
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
