import type { Metadata } from 'next'
import { AgentApp } from '@/app/workspace/[workspaceId]/agent-builder/[agentId]/app/agent-app'

export const metadata: Metadata = {
  title: 'Agent app',
}

interface AgentAppPageProps {
  params: Promise<{ workspaceId: string; agentId: string }>
}

export default async function AgentAppPage({ params }: AgentAppPageProps) {
  const { workspaceId, agentId } = await params
  return <AgentApp workspaceId={workspaceId} agentId={agentId} />
}
