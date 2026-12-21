import type { Metadata } from 'next'
import { getSession } from '@/lib/auth'
import { isFeatureEnabled } from '@/lib/core/config/feature-flags'
import { AgentBuilder } from '@/app/workspace/[workspaceId]/agent-builder/agent-builder'

export const metadata: Metadata = {
  title: 'Edit Agent',
}

interface EditAgentBuilderPageProps {
  params: Promise<{ workspaceId: string; agentId: string }>
}

export default async function EditAgentBuilderPage({ params }: EditAgentBuilderPageProps) {
  const { workspaceId, agentId } = await params
  const session = await getSession()
  const specFlowEnabled = await isFeatureEnabled('agent-builder-spec', {
    workspaceId,
    userId: session?.user?.id,
  })
  return (
    <AgentBuilder workspaceId={workspaceId} agentId={agentId} specFlowEnabled={specFlowEnabled} />
  )
}
