import type { Metadata } from 'next'
import { getSession } from '@/lib/auth'
import { isFeatureEnabled } from '@/lib/core/config/feature-flags'
import { AgentBuilder } from '@/app/workspace/[workspaceId]/agent-builder/agent-builder'

export const metadata: Metadata = {
  title: 'New Agent',
}

interface NewAgentBuilderPageProps {
  params: Promise<{ workspaceId: string }>
}

export default async function NewAgentBuilderPage({ params }: NewAgentBuilderPageProps) {
  const { workspaceId } = await params
  const session = await getSession()
  const specFlowEnabled = await isFeatureEnabled('agent-builder-spec', {
    workspaceId,
    userId: session?.user?.id,
  })
  return <AgentBuilder workspaceId={workspaceId} specFlowEnabled={specFlowEnabled} />
}
