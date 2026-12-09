'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, ChipTextarea, Loader } from '@sim/emcn'
import { Check, Download, Expand, SquareArrowUpRight } from '@sim/emcn/icons'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import { PreviewWorkflow } from '@/app/workspace/[workspaceId]/w/components/preview/components/preview-workflow'
import { useWorkflowState } from '@/hooks/queries/workflows'

interface DeployAndTestResult {
  workflowId: string
  deploymentVersion: number | null
  apiKeyId: string
  apiKeyName: string
  curlCommand: string
  executeStatus: number
  responseFilePath: string
  responseFileName: string
  responseBody: string
  status: string
  currentStage: string
}

interface RevisionTurn {
  role: 'user' | 'assistant'
  text: string
}

function WorkflowBuildProgress({
  steps,
  thinking,
  caption,
}: {
  steps: string[]
  thinking: string
  caption: string
}) {
  const visibleSteps = steps.length > 0 ? steps : ['Preparing workflow generation...']

  return (
    <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-6'>
      <div className='flex items-center gap-3'>
        <div className='flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
          <Loader className='size-4 animate-spin' />
        </div>
        <div className='flex flex-col gap-0.5'>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            {steps.length > 0
              ? steps[steps.length - 1]
              : 'Generating your workflow with Copilot...'}
          </p>
          <p className='text-[var(--text-muted)] text-caption'>{caption}</p>
        </div>
      </div>

      <div className='flex flex-col gap-1.5 pl-12'>
        {visibleSteps.map((step, idx, arr) => {
          const isCurrent = idx === arr.length - 1
          return (
            <div
              key={`${step}-${idx}`}
              className='flex items-center gap-2 text-[var(--text-muted)] text-caption'
            >
              {isCurrent ? (
                <Loader className='size-3 shrink-0 animate-spin text-[var(--brand-blue)]' />
              ) : (
                <Check className='size-3 shrink-0 text-[var(--brand-blue)]' />
              )}
              <span className={isCurrent ? 'font-medium text-[var(--text-primary)]' : undefined}>
                {step}
              </span>
            </div>
          )
        })}
      </div>

      <ThinkingStatus
        variant='workflow'
        thinking={thinking}
        isStreaming
        className='ml-12 bg-[var(--bg)]'
      />
    </div>
  )
}

interface AgentStepProps {
  workspaceId: string
  agentName: string
  workflowId: string | null
  workflowSummary?: string | null
  workflowThinking?: string | null
  workflowSteps?: string[]
  isCreatingWorkflow: boolean
  workflowError: string | null
  revisionTurns: RevisionTurn[]
  isDeploying: boolean
  deployError: string | null
  deployResult: DeployAndTestResult | null
  onRetryCreateWorkflow: () => void
  onReviseWorkflow: (message: string) => void
  onOpenEditor: () => void
  onContinueToTest: () => void
}

export function AgentStep({
  workspaceId,
  agentName,
  workflowId,
  workflowSummary,
  workflowThinking,
  workflowSteps = [],
  isCreatingWorkflow,
  workflowError,
  revisionTurns,
  isDeploying,
  deployError,
  deployResult,
  onRetryCreateWorkflow,
  onReviseWorkflow,
  onOpenEditor,
  onContinueToTest,
}: AgentStepProps) {
  const workflowStateQuery = useWorkflowState(workflowId ?? undefined)
  const [fitViewKey, setFitViewKey] = useState(0)
  const [revisionDraft, setRevisionDraft] = useState('')
  const deployProgressRef = useRef<HTMLDivElement>(null)
  const isRevising = isCreatingWorkflow && Boolean(workflowId)

  const previewUpdatedAt = useRef(0)

  useEffect(() => {
    if (!isDeploying) return
    deployProgressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isDeploying])

  useEffect(() => {
    const updatedAt = workflowStateQuery.dataUpdatedAt
    if (!updatedAt || updatedAt === previewUpdatedAt.current) return
    const hadPreview = previewUpdatedAt.current > 0
    previewUpdatedAt.current = updatedAt
    if (hadPreview) setFitViewKey((current) => current + 1)
  }, [workflowStateQuery.dataUpdatedAt])

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Agent</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            {isRevising
              ? 'Updating the workflow from your instruction.'
              : isCreatingWorkflow
                ? 'Building your workflow on the canvas using your PRD and conversation.'
                : isDeploying
                  ? 'Creating API key, deploying your workflow, and running a live test.'
                  : workflowId
                    ? 'Change the workflow until it looks right, then continue to test cases.'
                    : 'Generate your workflow to continue.'}
          </p>
        </div>
      </div>

      {isCreatingWorkflow && !workflowId ? (
        <WorkflowBuildProgress
          steps={workflowSteps}
          thinking={workflowThinking ?? ''}
          caption='Reading your PRD, input schema, and conversation to design and wire the workflow on the canvas.'
        />
      ) : workflowError && !workflowId ? (
        <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
          <p className='text-[var(--text-error)] text-small'>{workflowError}</p>
          <Button variant='primary' onClick={onRetryCreateWorkflow} className='shrink-0'>
            Retry
          </Button>
        </div>
      ) : workflowId ? (
        <div className='flex flex-col gap-5'>
          <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
            <div className='flex items-center gap-3'>
              <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                <Check className='size-4' />
              </span>
              <div className='flex flex-col gap-0.5'>
                <p className='font-medium text-[var(--text-primary)] text-small'>
                  Workflow created
                </p>
                <p className='text-[var(--text-muted)] text-caption'>
                  {workflowSummary ||
                    'Your workflow is ready. Change it below, or continue when you want test cases.'}
                </p>
              </div>
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <Button variant='outline' onClick={onOpenEditor} className='gap-1.5'>
                <SquareArrowUpRight className='size-[14px]' />
                Open in editor
              </Button>
              <Button
                variant='primary'
                disabled={isDeploying || isCreatingWorkflow}
                onClick={onContinueToTest}
                className='gap-1.5'
              >
                {isDeploying ? (
                  <>
                    <Loader className='size-[14px] animate-spin' />
                    Deploying...
                  </>
                ) : (
                  'Continue to test cases'
                )}
              </Button>
            </div>
          </div>

          {isCreatingWorkflow && (
            <WorkflowBuildProgress
              steps={workflowSteps}
              thinking={workflowThinking ?? ''}
              caption='Applying your change to the current workflow.'
            />
          )}

          {isDeploying && (
            <div
              ref={deployProgressRef}
              className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'
            >
              <div className='flex items-center gap-3'>
                <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
                  <Loader className='size-4 animate-spin' />
                </div>
                <div className='flex flex-col gap-0.5'>
                  <p className='font-medium text-[var(--text-primary)] text-small'>
                    Generating API key and deploying...
                  </p>
                  <p className='text-[var(--text-muted)] text-caption'>
                    This can take a minute. You&apos;ll move to Test when it finishes.
                  </p>
                </div>
              </div>
              <ThinkingStatus variant='deploy' isStreaming className='bg-[var(--bg)]' />
            </div>
          )}

          {workflowThinking && !isDeploying && !isCreatingWorkflow && (
            <ThinkingStatus variant='workflow' thinking={workflowThinking} />
          )}

          <div className='relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]'>
            {workflowStateQuery.data && (
              <div className='absolute top-3 right-3 z-10 flex items-center gap-1.5'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setFitViewKey((prev) => prev + 1)}
                  className='gap-1.5 bg-[var(--bg)]/90 backdrop-blur-sm'
                  aria-label='Fit workflow to screen'
                >
                  <Expand className='size-[14px]' />
                  Fit to screen
                </Button>
              </div>
            )}
            {workflowStateQuery.isLoading ? (
              <div className='flex h-[480px] items-center justify-center gap-2.5 text-[var(--text-muted)] text-small'>
                <Loader className='size-4 animate-spin' />
                <span>Loading workflow preview...</span>
              </div>
            ) : workflowStateQuery.data ? (
              <PreviewWorkflow
                key={fitViewKey}
                workflowState={workflowStateQuery.data}
                workspaceId={workspaceId}
                height={480}
                width='100%'
                fitPadding={0.15}
                isPannable
              />
            ) : (
              <div className='flex h-[240px] items-center justify-center text-[var(--text-muted)] text-small'>
                Workflow preview unavailable.
              </div>
            )}
          </div>

          <div className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
            {revisionTurns.length > 0 && (
              <div className='flex max-h-64 flex-col gap-3 overflow-auto'>
                {revisionTurns.map((turn, index) => (
                  <div
                    key={`${turn.role}-${index}`}
                    className={
                      turn.role === 'user'
                        ? 'ml-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text-primary)] text-caption'
                        : 'mr-8 whitespace-pre-wrap text-[var(--text-body)] text-caption'
                    }
                  >
                    {turn.text}
                  </div>
                ))}
              </div>
            )}
            <ChipTextarea
              value={revisionDraft}
              onChange={(event) => setRevisionDraft(event.target.value)}
              placeholder='Change the workflow…'
              rows={3}
              disabled={isCreatingWorkflow || isDeploying}
              className='w-full'
            />
            <div className='flex justify-end'>
              <Button
                variant='outline'
                disabled={isCreatingWorkflow || isDeploying || revisionDraft.trim().length === 0}
                onClick={() => {
                  const message = revisionDraft.trim()
                  if (!message) return
                  setRevisionDraft('')
                  onReviseWorkflow(message)
                }}
              >
                Update workflow
              </Button>
            </div>
          </div>

          {workflowError && (
            <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
              {workflowError}
            </div>
          )}

          {deployError && (
            <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
              {deployError}
            </div>
          )}

          {deployResult && (
            <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5'>
              <div className='flex items-center justify-between gap-3'>
                <div className='flex items-center gap-2'>
                  <span className='flex size-6 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                    <Check className='size-3.5' />
                  </span>
                  <span className='font-medium text-[var(--text-primary)] text-small'>
                    Workflow deployed &amp; tested
                  </span>
                </div>
                <span className='rounded-full border border-[var(--border)] bg-[var(--surface-5)] px-2.5 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
                  HTTP {deployResult.executeStatus}
                </span>
              </div>

              <div className='flex flex-col gap-1.5 text-caption'>
                <span className='text-[var(--text-muted)]'>
                  API Key created:{' '}
                  <strong className='text-[var(--text-primary)]'>{deployResult.apiKeyName}</strong>
                </span>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-[var(--text-muted)]'>
                    Response saved to:{' '}
                    <strong className='text-[var(--text-primary)]'>
                      Files / {deployResult.responseFilePath}
                    </strong>
                  </span>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      downloadFile(
                        deployResult.responseBody,
                        deployResult.responseFileName,
                        'application/json;charset=utf-8'
                      )
                    }
                    className='shrink-0 gap-1.5'
                  >
                    <Download className='size-[14px]' />
                    Download File
                  </Button>
                </div>
              </div>

              <div className='flex flex-col gap-1.5'>
                <span className='font-medium text-[var(--text-secondary)] text-caption'>
                  cURL Request
                </span>
                <pre className='overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3 font-mono text-[var(--text-primary)] text-caption'>
                  {deployResult.curlCommand}
                </pre>
              </div>

              <div className='flex flex-col gap-1.5'>
                <span className='font-medium text-[var(--text-secondary)] text-caption'>
                  Response ({deployResult.responseFileName})
                </span>
                <pre className='max-h-72 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3 font-mono text-[var(--text-primary)] text-caption'>
                  {deployResult.responseBody}
                </pre>
              </div>

              {deployResult.executeStatus >= 400 && (
                <p className='border-[var(--border)] border-t pt-4 text-[var(--text-muted)] text-caption'>
                  The live run failed. Ask for a change above, or continue to test cases to deploy
                  again.
                </p>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
