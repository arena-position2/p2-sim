import type { Metadata } from 'next'
import { AgentBuilder } from '@/app/workspace/[workspaceId]/agent-builder/agent-builder'

export const metadata: Metadata = {
  title: 'Edit Agent',
}

interface EditAgentBuilderPageProps {
  params: Promise<{ workspaceId: string; agentId: string }>
}

export default async function EditAgentBuilderPage({ params }: EditAgentBuilderPageProps) {
  const { workspaceId, agentId } = await params
  return <AgentBuilder workspaceId={workspaceId} agentId={agentId} />
}
