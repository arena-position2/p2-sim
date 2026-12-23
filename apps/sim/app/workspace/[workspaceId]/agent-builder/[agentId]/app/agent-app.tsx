'use client'

import { Loader } from '@sim/emcn'
import {
  agentWorkflowApis,
  endpointsFromText,
  workflowApisCurlText,
} from '@/lib/agent-builder/workflow-apis'
import { useSession } from '@/lib/auth/client'
import { CodeAppFrame } from '@/app/workspace/[workspaceId]/agent-builder/code-app-frame'
import {
  useAgentBuilder,
  useAgentBuilderDeployResult,
  useAgentBuilderUi,
} from '@/hooks/queries/agent-builder'

export function AgentApp({ workspaceId, agentId }: { workspaceId: string; agentId: string }) {
  const agent = useAgentBuilder(workspaceId, agentId)
  const ui = useAgentBuilderUi(workspaceId, agentId)
  const deploy = useAgentBuilderDeployResult(workspaceId, agentId)
  const { data: session } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''
  const saved = ui.data?.result ?? agent.data?.agent.uiResult ?? null

  if (agent.isLoading || ui.isLoading || deploy.isLoading) {
    return (
      <div className='flex h-full items-center justify-center'>
        <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
      </div>
    )
  }

  if (saved?.kind !== 'code') {
    return (
      <div className='flex h-full items-center justify-center px-6 text-[var(--text-muted)] text-small'>
        This agent does not have a saved UI yet. Generate one in the UI step.
      </div>
    )
  }

  const apis = agentWorkflowApis(
    agent.data?.agent.agentName ?? '',
    deploy.data?.result ?? agent.data?.agent.deployResult
  )

  return (
    <CodeAppFrame
      html={saved.html}
      endpoints={endpointsFromText(workflowApisCurlText(apis))}
      actorEmail={actorEmail}
    />
  )
}
