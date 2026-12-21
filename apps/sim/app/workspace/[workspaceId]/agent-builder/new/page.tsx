import type { Metadata } from 'next'
import { AgentBuilder } from '@/app/workspace/[workspaceId]/agent-builder/agent-builder'

export const metadata: Metadata = {
  title: 'New Agent',
}

interface NewAgentBuilderPageProps {
  params: Promise<{ workspaceId: string }>
}

export default async function NewAgentBuilderPage({ params }: NewAgentBuilderPageProps) {
  const { workspaceId } = await params
  return <AgentBuilder workspaceId={workspaceId} />
}
