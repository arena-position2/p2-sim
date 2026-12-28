'use client'

import { Button, Loader } from '@sim/emcn'
import { Plus, Sparkles, Trash } from '@sim/emcn/icons'
import { useRouter } from 'next/navigation'
import { useAgentBuilders, useDeleteAgentBuilder } from '@/hooks/queries/agent-builder'

interface AgentBuilderListProps {
  workspaceId: string
}

export function AgentBuilderList({ workspaceId }: AgentBuilderListProps) {
  const router = useRouter()
  const { data, isLoading, error } = useAgentBuilders(workspaceId)
  const deleteAgentBuilder = useDeleteAgentBuilder()
  const agents = data?.agents ?? []

  const handleAdd = () => {
    router.push(`/workspace/${workspaceId}/agent-builder/new`)
  }

  const handleOpen = (agentId: string) => {
    router.push(`/workspace/${workspaceId}/agent-builder/${agentId}`)
  }

  const handleDelete = (e: React.MouseEvent, agentId: string) => {
    e.stopPropagation()
    deleteAgentBuilder.mutate({ agentId, workspaceId })
  }

  return (
    <div className='flex h-full flex-col bg-[var(--bg)]'>
      <header className='flex items-center justify-between border-[var(--border)] border-b px-7 py-4'>
        <div className='flex flex-col gap-0.5'>
          <h1 className='font-semibold text-[var(--text-primary)] text-lg'>Agent Builder</h1>
          <p className='text-[var(--text-muted)] text-caption'>
            Create and manage agents for this workspace.
          </p>
        </div>

        <Button variant='primary' onClick={handleAdd} className='gap-1.5'>
          <Plus className='size-[14px]' />
          Add
        </Button>
      </header>

      <main className='flex-1 overflow-y-auto px-7 py-6'>
        {isLoading ? (
          <div className='flex h-48 items-center justify-center'>
            <Loader className='size-5 animate-spin text-[var(--text-muted)]' />
          </div>
        ) : error ? (
          <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
            {error.message}
          </div>
        ) : agents.length === 0 ? (
          <div className='flex flex-col items-center justify-center rounded-xl border border-[var(--border)] border-dashed px-6 py-16 text-center'>
            <div className='flex size-10 items-center justify-center rounded-lg bg-[var(--surface-5)] text-[var(--text-icon)]'>
              <Sparkles className='size-5' />
            </div>
            <h2 className='mt-4 font-medium text-[var(--text-primary)] text-sm'>No agents yet</h2>
            <p className='mt-1 max-w-sm text-[var(--text-muted)] text-caption'>
              Define your first agent&apos;s purpose and goals to get started.
            </p>
            <Button variant='primary' onClick={handleAdd} className='mt-5 gap-1.5'>
              <Plus className='size-[14px]' />
              Add
            </Button>
          </div>
        ) : (
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {agents.map((agent) => {
              const isDeleting =
                deleteAgentBuilder.isPending && deleteAgentBuilder.variables?.agentId === agent.id

              return (
                <div
                  key={agent.id}
                  role='button'
                  tabIndex={0}
                  onClick={() => handleOpen(agent.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleOpen(agent.id)
                    }
                  }}
                  className='group flex cursor-pointer flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-left transition-colors hover:border-[var(--text-muted)] hover:bg-[var(--surface-5)]'
                >
                  <div className='flex flex-col gap-2'>
                    <div className='flex items-start justify-between gap-2'>
                      <div className='flex items-center gap-2'>
                        <span className='flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-5)] text-[var(--text-icon)] group-hover:bg-[var(--bg)]'>
                          <Sparkles className='size-[14px]' />
                        </span>
                        <h2 className='line-clamp-1 font-semibold text-[var(--text-primary)] text-sm'>
                          {agent.agentName}
                        </h2>
                      </div>
                      <span className='inline-flex shrink-0 items-center rounded-md border border-[var(--border)] bg-[var(--surface-5)] px-2 py-0.5 font-medium text-[var(--text-muted)] text-caption'>
                        {agent.buildStatus === 'failed'
                          ? 'Build failed'
                          : agent.buildStatus === 'building'
                            ? 'Building'
                            : agent.scheduleEnabled
                              ? 'Schedule on'
                              : agent.hasTestResults
                                ? 'Tested'
                                : agent.status}
                      </span>
                    </div>

                    <p className='line-clamp-3 text-[var(--text-muted)] text-small'>
                      {agent.goals}
                    </p>
                  </div>

                  <div className='mt-4 flex items-center justify-between border-[var(--border)] border-t pt-3 text-[var(--text-muted)] text-caption'>
                    <span>Created {new Date(agent.createdTs).toLocaleDateString()}</span>
                    <button
                      type='button'
                      aria-label={`Delete ${agent.agentName}`}
                      disabled={isDeleting}
                      onClick={(e) => handleDelete(e, agent.id)}
                      className='flex size-6 items-center justify-center rounded-md text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--bg)] hover:text-[var(--text-error)] focus-visible:opacity-100 disabled:opacity-50 group-hover:opacity-100'
                    >
                      <Trash className='size-[14px]' />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
