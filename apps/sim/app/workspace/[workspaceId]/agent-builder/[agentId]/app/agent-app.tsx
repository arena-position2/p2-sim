'use client'

import { Loader } from '@sim/emcn'
import { useSession } from '@/lib/auth/client'
import {
  CodeAppFrame,
  endpointsFromText,
} from '@/app/workspace/[workspaceId]/agent-builder/code-app-frame'
import { useAgentBuilder, useAgentBuilderUi } from '@/hooks/queries/agent-builder'

export function AgentApp({ workspaceId, agentId }: { workspaceId: string; agentId: string }) {
  const agent = useAgentBuilder(workspaceId, agentId)
  const ui = useAgentBuilderUi(workspaceId, agentId)
  const { data: session } = useSession()
  const actorEmail = session?.user?.email?.trim() ?? ''
  const saved = ui.data?.result ?? agent.data?.agent.uiResult ?? null

  if (agent.isLoading || ui.isLoading) {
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

  return (
    <CodeAppFrame
      html={saved.html}
      endpoints={endpointsFromText(agent.data?.agent.deployResult?.curlCommand ?? '')}
      actorEmail={actorEmail}
    />
  )
}
