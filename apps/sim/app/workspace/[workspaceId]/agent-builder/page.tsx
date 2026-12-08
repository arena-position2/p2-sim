import type { Metadata } from 'next'
import { AgentBuilderList } from '@/app/workspace/[workspaceId]/agent-builder/agent-builder-list'

export const metadata: Metadata = {
  title: 'Agent Builder',
}

interface AgentBuilderPageProps {
  params: Promise<{ workspaceId: string }>
}

export default async function AgentBuilderPage({ params }: AgentBuilderPageProps) {
  const { workspaceId } = await params
  return <AgentBuilderList workspaceId={workspaceId} />
}
