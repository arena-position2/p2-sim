import { redirect } from 'next/navigation'

interface AgentAppPageProps {
  params: Promise<{ workspaceId: string; agentId: string }>
}

export default async function AgentAppPage({ params }: AgentAppPageProps) {
  const { workspaceId, agentId } = await params
  redirect(`/apps/${workspaceId}/${agentId}`)
}
