'use client'

import { useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { Check, RefreshCw, Sparkles } from '@sim/emcn/icons'
import { useQueryClient } from '@tanstack/react-query'
import { requestJson } from '@/lib/api/client/request'
import { getAgentBuilderToolsContract } from '@/lib/api/contracts/agent-builder'
import { INTEGRATIONS } from '@/lib/integrations'
import {
  CONNECT_MODE,
  CONNECT_QUERY_PARAM,
} from '@/app/workspace/[workspaceId]/integrations/connect-route'
import { useAgentBuilderTools } from '@/hooks/queries/agent-builder'

interface ToolsStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  workflowId: string | null
  isCreatingWorkflow?: boolean
  onCreateWorkflow: () => void
  onViewWorkflow: () => void
  onOpenWorkflow: (workflowId: string) => void
}

export function ToolsStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  isCreatingWorkflow = false,
  onCreateWorkflow,
  onViewWorkflow,
  onOpenWorkflow,
}: ToolsStepProps) {
  const queryClient = useQueryClient()
  const toolsQuery = useAgentBuilderTools(workspaceId, agentId, Boolean(agentId))
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (!agentId || isRefreshing) return
    setIsRefreshing(true)
    try {
      // Re-extract from the current PRD and persist requiredTools on the server.
      const fresh = await requestJson(getAgentBuilderToolsContract, {
        params: { agentId },
        query: { workspaceId, refresh: 'true' },
      })
      queryClient.setQueryData(['agent-builder', 'tools', workspaceId, agentId], fresh)
    } finally {
      setIsRefreshing(false)
    }
  }

  const tools = toolsQuery.data?.tools ?? []
  const allConnected = toolsQuery.data?.allConnected ?? true
  const resolvedWorkflowId = toolsQuery.data?.workflowId ?? workflowId

  const handleConnectTool = (tool: {
    blockType: string
    authType?: 'oauth' | 'api_key' | 'none'
    providerId?: string
  }) => {
    const normalizedBlock = tool.blockType.toLowerCase()
    const strippedSlug = normalizedBlock.replace(/_v\d+$/, '').replaceAll('_', '-')
    const matchedIntegration = INTEGRATIONS.find(
      (item) =>
        item.type.toLowerCase() === normalizedBlock ||
        item.slug.toLowerCase() === normalizedBlock ||
        item.slug.toLowerCase() === strippedSlug ||
        (tool.providerId ? item.slug.toLowerCase() === tool.providerId.toLowerCase() : false)
    )

    if (matchedIntegration) {
      const base = `/workspace/${workspaceId}/integrations/${encodeURIComponent(matchedIntegration.slug)}`
      const targetUrl =
        tool.authType === 'oauth' ? `${base}?${CONNECT_QUERY_PARAM}=${CONNECT_MODE.oauth}` : base
      window.open(targetUrl, '_blank', 'noopener')
      return
    }

    window.open(`/workspace/${workspaceId}/integrations`, '_blank', 'noopener')
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Tools &amp; integrations</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            Connect the external tools required by your workflow before proceeding to the Agent tab.
          </p>
        </div>

        <div className='flex shrink-0 items-center gap-2'>
          {resolvedWorkflowId && (
            <Button variant='outline' size='sm' onClick={() => onOpenWorkflow(resolvedWorkflowId)}>
              Open Workflow
            </Button>
          )}
          <Button
            variant='outline'
            size='sm'
            onClick={() => void handleRefresh()}
            disabled={toolsQuery.isFetching || isRefreshing}
            className='gap-1.5'
          >
            <RefreshCw
              className={cn(
                'size-[14px]',
                (toolsQuery.isFetching || isRefreshing) && 'animate-spin'
              )}
            />
            Refresh
          </Button>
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
          {!resolvedWorkflowId ? (
            <Button
              variant='primary'
              disabled={isCreatingWorkflow}
              onClick={onCreateWorkflow}
              className='shrink-0 gap-1.5'
            >
              <Sparkles className='size-[14px]' />
              Generate Workflow
            </Button>
          ) : (
            <Button variant='primary' onClick={onViewWorkflow} className='shrink-0 gap-1.5'>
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
                        {tool.authType === 'oauth' ? 'OAuth' : 'API Key'}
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
                    {tool.connected ? 'Connected' : 'Not connected'}
                  </span>
                </div>

                {!tool.connected && tool.authType !== 'none' && (
                  <div className='flex justify-end'>
                    <Button variant='primary' size='sm' onClick={() => handleConnectTool(tool)}>
                      Connect
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                {resolvedWorkflowId
                  ? 'Workflow created'
                  : allConnected
                    ? 'All required tools are connected'
                    : 'Connect remaining tools'}
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                {resolvedWorkflowId
                  ? 'Your workflow is already saved. View it on the Agent page.'
                  : allConnected
                    ? 'Generate the workflow based on your PRD and connected tools.'
                    : 'Connect each tool in its new tab. This list updates when you return here, or click Refresh. You can also skip to generate the workflow now.'}
              </p>
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              {resolvedWorkflowId ? (
                <Button variant='primary' onClick={onViewWorkflow} className='gap-1.5'>
                  <Sparkles className='size-[14px]' />
                  View Workflow
                </Button>
              ) : (
                <>
                  {!allConnected && (
                    <Button
                      variant='outline'
                      disabled={isCreatingWorkflow}
                      onClick={onCreateWorkflow}
                    >
                      Skip
                    </Button>
                  )}
                  <Button
                    variant='primary'
                    disabled={!allConnected || isCreatingWorkflow}
                    onClick={onCreateWorkflow}
                    className='gap-1.5'
                  >
                    <Sparkles className='size-[14px]' />
                    Generate Workflow
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
