'use client'

import { ArrowLeft } from '@sim/emcn/icons'
import Link from 'next/link'
import { AgentApp } from '@/app/workspace/[workspaceId]/agent-builder/[agentId]/app/agent-app'

export function StandaloneAgentApp({
  workspaceId,
  agentId,
}: {
  workspaceId: string
  agentId: string
}) {
  const backHref = `/workspace/${workspaceId}/agent-builder/${agentId}`

  return (
    <div className='flex h-dvh min-h-0 flex-col bg-[var(--bg)]'>
      <div className='flex shrink-0 items-center px-3 py-2'>
        <Link
          href={backHref}
          className='inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[var(--text-secondary)] text-sm hover:bg-[var(--surface-5)] hover:text-[var(--text-primary)]'
        >
          <ArrowLeft className='size-3.5' />
          Back
        </Link>
      </div>
      <div className='min-h-0 flex-1'>
        <AgentApp workspaceId={workspaceId} agentId={agentId} />
      </div>
    </div>
  )
}
