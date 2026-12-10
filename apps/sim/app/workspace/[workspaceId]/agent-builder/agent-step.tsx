'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Loader } from '@sim/emcn'
import { Check, Download, Expand, Sparkles } from '@sim/emcn/icons'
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

interface AgentStepProps {
  workspaceId: string
  agentName: string
  workflowId: string | null
  workflowSummary?: string | null
  workflowThinking?: string | null
  workflowSteps?: string[]
  isCreatingWorkflow: boolean
  workflowError: string | null
  isDeploying: boolean
  deployError: string | null
  deployResult: DeployAndTestResult | null
  onRetryCreateWorkflow: () => void
  onFixWorkflow: () => void
  onDeployAndTest: () => void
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
  isDeploying,
  deployError,
  deployResult,
  onRetryCreateWorkflow,
  onFixWorkflow,
  onDeployAndTest,
  onContinueToTest,
}: AgentStepProps) {
  const workflowStateQuery = useWorkflowState(workflowId ?? undefined)
  const [fitViewKey, setFitViewKey] = useState(0)
  const deployProgressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isDeploying) return
    deployProgressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isDeploying])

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
            {isCreatingWorkflow
              ? 'Building your workflow on the canvas using your PRD and conversation.'
              : isDeploying
                ? 'Creating API key, deploying your workflow, and running a live test.'
                : workflowId
                  ? 'Your workflow is ready. Inspect it below, deploy & test, and generate your agent UI.'
                  : 'Generate your workflow to continue.'}
          </p>
        </div>
      </div>

      {isCreatingWorkflow ? (
        <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-6'>
          <div className='flex items-center gap-3'>
            <div className='flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
              <Sparkles className='size-4' />
            </div>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                {workflowSteps.length > 0
                  ? workflowSteps[workflowSteps.length - 1]
                  : 'Generating your workflow with Copilot...'}
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                Reading your PRD, input schema, and conversation to design and wire the workflow on
                the canvas.
              </p>
            </div>
          </div>

          <div className='flex flex-col gap-1.5 pl-12'>
            {(workflowSteps.length > 0 ? workflowSteps : ['Preparing workflow generation...']).map(
              (step, idx, arr) => {
                const isCurrent = idx === arr.length - 1
                return (
                  <div
                    key={`${step}-${idx}`}
                    className='flex items-center gap-2 text-[var(--text-muted)] text-caption'
                  >
                    {isCurrent ? (
                      <span className='size-2 shrink-0 rounded-full bg-[var(--brand-blue)]' />
                    ) : (
                      <Check className='size-3 shrink-0 text-[var(--brand-blue)]' />
                    )}
                    <span
                      className={isCurrent ? 'font-medium text-[var(--text-primary)]' : undefined}
                    >
                      {step}
                    </span>
                  </div>
                )
              }
            )}
          </div>

          <ThinkingStatus
            variant='workflow'
            thinking={workflowThinking ?? ''}
            isStreaming={isCreatingWorkflow}
            className='ml-12 bg-[var(--bg)]'
          />

          {workflowSummary && (
            <div className='ml-12 whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-3 text-[var(--text-body)] text-caption leading-relaxed'>
              {workflowSummary}
              <span className='ml-0.5 inline-block h-3 w-1 animate-pulse bg-[var(--text-muted)] align-middle' />
            </div>
          )}
        </div>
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
                    'Your workflow is ready. Generate the API to create an API key, deploy the workflow, and capture a live test response.'}
                </p>
              </div>
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <Button variant='outline' onClick={onFixWorkflow} className='shrink-0 gap-1.5'>
                Fix Workflow
              </Button>
              {(!deployResult || deployResult.executeStatus >= 400) && (
                <Button
                  variant='primary'
                  disabled={isDeploying}
                  onClick={onDeployAndTest}
                  className='shrink-0 gap-1.5'
                >
                  {isDeploying ? (
                    <>
                      <Loader className='size-[14px] animate-spin' />
                      Generating API...
                    </>
                  ) : (
                    <>
                      <Sparkles className='size-[14px]' />
                      {deployResult ? 'Retry Deploy & Test' : 'Generate API'}
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {isDeploying && (
            <div
              ref={deployProgressRef}
              className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'
            >
              <div className='flex items-center gap-3'>
                <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
                  <Sparkles className='size-4' />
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

          {workflowThinking && !isDeploying && (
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

              <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
                <p className='text-[var(--text-muted)] text-caption'>
                  Workflow deployed and tested. Continue to the Test tab to generate and run sample
                  test cases.
                </p>
                <Button variant='primary' onClick={onContinueToTest} className='shrink-0 gap-1.5'>
                  Continue
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
