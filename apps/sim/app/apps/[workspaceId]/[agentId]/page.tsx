import type { Metadata } from 'next'
import { StandaloneAgentApp } from '@/app/apps/[workspaceId]/[agentId]/standalone-app'

export const metadata: Metadata = {
  title: 'App',
}

interface StandaloneAgentAppPageProps {
  params: Promise<{ workspaceId: string; agentId: string }>
}

export default async function StandaloneAgentAppPage({ params }: StandaloneAgentAppPageProps) {
  const { workspaceId, agentId } = await params
  return <StandaloneAgentApp workspaceId={workspaceId} agentId={agentId} />
}
