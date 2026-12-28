'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button, Loader } from '@sim/emcn'
import {
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Expand,
  RefreshCw,
  Sparkles,
} from '@sim/emcn/icons'
import { isSuccessfulDeploy } from '@/lib/agent-builder/deploy-success'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'
import { PreviewWorkflow } from '@/app/workspace/[workspaceId]/w/components/preview/components/preview-workflow'
import { useWorkflowState } from '@/hooks/queries/workflows'

function cleanWorkflowSummary(raw: string): string {
  return raw
    .replace(/<options>[\s\S]*?<\/options>/gi, '')
    .replace(/<options>[\s\S]*$/gi, '')
    .replace(/<suggestions>[\s\S]*?<\/suggestions>/gi, '')
    .replace(/^(Workflow (?:updated|created) successfully\.)(?=[A-Z])/i, '$1\n\n')
    .replace(/\s+(#{1,4}\s+)/g, '\n\n$1')
    .replace(/([.:])\s+(\d+\.\s+)/g, '$1\n$2')
    .replace(/\s+-\s+(?=`|['"*A-Z])/g, '\n- ')
    .trim()
}

function renderSummaryInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className='font-medium text-[var(--text-primary)]'>
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className='rounded bg-[var(--surface-5)] px-1 py-0.5 font-mono text-[11px] text-[var(--text-primary)]'
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function WorkflowSummaryContent({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <div className='flex flex-col gap-2 text-[var(--text-body)] text-caption leading-relaxed'>
      {lines.map((line, idx) => {
        const headingMatch = line.match(/^#{1,4}\s+(.*)$/)
        if (headingMatch) {
          return (
            <h4
              key={idx}
              className='mt-1 font-semibold text-[var(--text-primary)] text-caption tracking-tight first:mt-0'
            >
              {renderSummaryInline(headingMatch[1])}
            </h4>
          )
        }

        const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/)
        if (numberedMatch) {
          return (
            <div key={idx} className='flex items-start gap-2 pl-1'>
              <span className='mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-5)] font-medium text-[10px] text-[var(--text-secondary)]'>
                {numberedMatch[1]}
              </span>
              <span className='flex-1'>{renderSummaryInline(numberedMatch[2])}</span>
            </div>
          )
        }

        const bulletMatch = line.match(/^[-*]\s+(.*)$/)
        if (bulletMatch) {
          return (
            <div key={idx} className='flex items-start gap-2 pl-5'>
              <span className='mt-1.5 size-1 shrink-0 rounded-full bg-[var(--text-muted)]' />
              <span className='flex-1'>{renderSummaryInline(bulletMatch[1])}</span>
            </div>
          )
        }

        return <p key={idx}>{renderSummaryInline(line)}</p>
      })}
    </div>
  )
}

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
  error?: string | null
  skipReason?: string | null
  linkedWorkflows: LinkedWorkflowDeployResult[]
  status: string
  currentStage: string
}

interface LinkedWorkflowDeployResult {
  workflowId: string
  workflowName: string
  error: string | null
  apiKeyName: string | null
  executeStatus: number | null
  curlCommand: string | null
  responseFileName: string | null
  responseBody: string
}

function LinkedWorkflowCard({ linked }: { linked: LinkedWorkflowDeployResult }) {
  return (
    <div className='flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3'>
      <div className='flex items-center justify-between gap-3'>
        <span className='font-medium text-[var(--text-primary)] text-small'>
          {linked.workflowName}
        </span>
        {linked.executeStatus !== null && (
          <span className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
            HTTP {linked.executeStatus}
          </span>
        )}
      </div>
      {linked.error ? (
        <p className='text-[var(--text-error)] text-caption'>{linked.error}</p>
      ) : (
        <>
          <span className='text-[var(--text-muted)] text-caption'>
            API Key created:{' '}
            <strong className='text-[var(--text-primary)]'>{linked.apiKeyName}</strong>
          </span>
          <pre className='overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[var(--text-primary)] text-caption'>
            {linked.curlCommand}
          </pre>
          {linked.responseBody.includes('"blockOutputs"') && (
            <span className='text-[var(--text-muted)] text-caption'>
              Each block that ran is listed under blockOutputs, in order.
            </span>
          )}
          <pre className='max-h-56 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[var(--text-primary)] text-caption'>
            {linked.responseBody}
          </pre>
        </>
      )}
    </div>
  )
}

/** The build's own test run of the workflow, from the build's `done` event. */
export interface WorkflowVerifyOutcome {
  ran: boolean
  succeeded: boolean | null
  runCount: number
  editCount: number
  abortedReason?: string | null
}

interface AgentStepProps {
  workspaceId: string
  agentName: string
  workflowId: string | null
  workflowSummary?: string | null
  workflowThinking?: string | null
  workflowSteps?: string[]
  isCreatingWorkflow: boolean
  /** The last build's failure, also when it left a partial draft behind. */
  workflowError: string | null
  verify?: WorkflowVerifyOutcome | null
  /** Why Deploy & Test is unavailable right now. */
  deployBlockedReason?: string | null
  isDeploying: boolean
  deployError: string | null
  deployResult: DeployAndTestResult | null
  /** A deploy result, test run, or UI exists that applying a fix would clear. */
  hasLaterResults?: boolean
  staleFromStep?: AgentBuilderStaleStep | null
  onResolveStale?: () => void
  onRetryCreateWorkflow: () => void
  onFixWorkflow: (fixInstructions?: string) => void
  onDeployAndTest: (options?: { regenerate?: boolean }) => void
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
  verify = null,
  deployBlockedReason = null,
  isDeploying,
  deployError,
  deployResult,
  hasLaterResults = false,
  staleFromStep = null,
  onResolveStale,
  onRetryCreateWorkflow,
  onFixWorkflow,
  onDeployAndTest,
  onContinueToTest,
}: AgentStepProps) {
  const workflowStateQuery = useWorkflowState(workflowId ?? undefined)
  const [fitViewKey, setFitViewKey] = useState(0)
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(true)
  const [isFixPanelOpen, setIsFixPanelOpen] = useState(false)
  const [fixInstructions, setFixInstructions] = useState('')
  const deployProgressRef = useRef<HTMLDivElement>(null)
  const cleanedSummary = workflowSummary ? cleanWorkflowSummary(workflowSummary) : ''

  const handleSubmitFix = () => {
    const trimmed = fixInstructions.trim()
    setIsFixPanelOpen(false)
    setFixInstructions('')
    onFixWorkflow(trimmed || undefined)
  }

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

  const earlierStale =
    staleFromStep === 'prd' || staleFromStep === 'tools' || staleFromStep === 'workflow'
      ? staleFromStep
      : null

  return (
    <div className='flex flex-col gap-6'>
      {earlierStale ? (
        <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
          <p className='text-[var(--text-primary)] text-small'>{staleStepMessage(earlierStale)}</p>
          {onResolveStale ? (
            <Button variant='primary' className='shrink-0' onClick={onResolveStale}>
              {earlierStale === 'workflow' ? 'Update workflow' : 'Go to that step'}
            </Button>
          ) : null}
        </div>
      ) : null}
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
                  ? isSuccessfulDeploy(deployResult)
                    ? 'Your agent is deployed. Check the response below, then continue to Test.'
                    : 'Your workflow is ready. Deploy it and check the response before you continue to Test.'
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

          {cleanedSummary && (
            <div className='ml-12 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3'>
              <WorkflowSummaryContent text={cleanedSummary} />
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
          <div className='flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-5)]'>
            <div className='flex items-center justify-between gap-4 px-5 py-4'>
              <div className='flex min-w-0 items-center gap-3'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                  <Check className='size-4' />
                </span>
                <div className='flex min-w-0 flex-col gap-0.5'>
                  <p className='font-medium text-[var(--text-primary)] text-small'>
                    {cleanedSummary.toLowerCase().includes('updated')
                      ? 'Workflow updated'
                      : 'Workflow created'}
                  </p>
                  <p className='truncate text-[var(--text-muted)] text-caption'>
                    Your workflow is ready. Generate the API to deploy it and capture a live test
                    response.
                  </p>
                </div>
              </div>

              <div className='flex shrink-0 items-center gap-2'>
                <Button
                  variant='outline'
                  disabled={isDeploying}
                  onClick={() => setIsFixPanelOpen((prev) => !prev)}
                  className='shrink-0 gap-1.5'
                >
                  Fix Workflow
                </Button>
                {(!deployResult || !isSuccessfulDeploy(deployResult)) && (
                  <Button
                    variant='primary'
                    disabled={isDeploying || Boolean(deployBlockedReason)}
                    onClick={() => onDeployAndTest()}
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
                {deployResult && isSuccessfulDeploy(deployResult) && (
                  <Button
                    variant='outline'
                    disabled={isDeploying || Boolean(deployBlockedReason)}
                    onClick={() => onDeployAndTest({ regenerate: true })}
                    className='shrink-0 gap-1.5'
                  >
                    {isDeploying ? (
                      <>
                        <Loader className='size-[14px] animate-spin' />
                        Regenerating API...
                      </>
                    ) : (
                      <>
                        <RefreshCw className='size-[14px]' />
                        Regenerate API
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            {isFixPanelOpen && (
              <div className='flex flex-col gap-3 border-[var(--border)] border-t bg-[var(--bg)] px-5 py-4'>
                <div className='flex flex-col gap-1'>
                  <label
                    htmlFor='agent-builder-fix-instructions'
                    className='font-medium text-[var(--text-primary)] text-caption'
                  >
                    What should be fixed in this workflow?
                  </label>
                  <textarea
                    id='agent-builder-fix-instructions'
                    rows={3}
                    value={fixInstructions}
                    onChange={(event) => setFixInstructions(event.target.value)}
                    onKeyDown={(event) => {
                      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                        event.preventDefault()
                        handleSubmitFix()
                      }
                    }}
                    placeholder='Describe the issue or changes you want (e.g. "Use Gmail instead of Slack", "Fix the Google Sheets range", or leave blank to auto-inspect and fix)...'
                    className='w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface-5)] px-3 py-2 text-[var(--text-primary)] text-caption placeholder:text-[var(--text-muted)] focus:border-[var(--brand-blue)] focus:outline-none'
                  />
                </div>
                {hasLaterResults ? (
                  <p className='text-[var(--text-muted)] text-caption'>
                    Applying a fix clears the deploy result, tests, and UI.
                  </p>
                ) : null}
                <div className='flex items-center justify-end gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => {
                      setIsFixPanelOpen(false)
                      setFixInstructions('')
                    }}
                  >
                    Cancel
                  </Button>
                  <Button variant='primary' size='sm' onClick={handleSubmitFix}>
                    Apply Fix
                  </Button>
                </div>
              </div>
            )}

            {cleanedSummary && (
              <div className='border-[var(--border)] border-t bg-[var(--bg)]'>
                <button
                  type='button'
                  onClick={() => setIsSummaryExpanded((prev) => !prev)}
                  className='flex w-full items-center justify-between px-5 py-2.5 text-left text-[var(--text-secondary)] text-caption transition-colors hover:text-[var(--text-primary)]'
                >
                  <span className='font-medium'>Summary of changes</span>
                  {isSummaryExpanded ? (
                    <ChevronDown className='size-3.5 text-[var(--text-muted)]' />
                  ) : (
                    <ChevronRight className='size-3.5 text-[var(--text-muted)]' />
                  )}
                </button>
                {isSummaryExpanded && (
                  <div className='max-h-60 overflow-y-auto border-[var(--border)] border-t px-5 py-3.5'>
                    <WorkflowSummaryContent text={cleanedSummary} />
                  </div>
                )}
              </div>
            )}
          </div>

          {workflowError ? (
            <div className='flex items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4'>
              <div className='flex min-w-0 flex-col gap-1'>
                <p className='text-[var(--text-error)] text-small'>{workflowError}</p>
                <p className='text-[var(--text-muted)] text-caption'>
                  The workflow below is what the build saved before it stopped.
                </p>
              </div>
              <Button variant='primary' onClick={onRetryCreateWorkflow} className='shrink-0'>
                Retry
              </Button>
            </div>
          ) : verify && verify.succeeded === false ? (
            <div className='flex items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4'>
              <p className='text-[var(--text-primary)] text-small'>
                The test run during the build failed
                {verify.abortedReason ? `: ${verify.abortedReason}` : ''}. Fix the workflow before
                you deploy it.
              </p>
              <Button
                variant='outline'
                onClick={() => setIsFixPanelOpen(true)}
                className='shrink-0'
              >
                Fix Workflow
              </Button>
            </div>
          ) : null}

          {deployBlockedReason && !workflowError && !earlierStale ? (
            <p className='text-[var(--text-muted)] text-caption'>{deployBlockedReason}</p>
          ) : null}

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
                    This can take a minute. You&apos;ll stay on Agent when it finishes.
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
                key={`${fitViewKey}-${workflowStateQuery.dataUpdatedAt}`}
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

          {deployError && deployError !== deployResult?.error && (
            <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
              {deployError}
            </div>
          )}

          {deployResult?.error ? (
            <div className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5'>
              <p className='text-[var(--text-error)] text-small'>{deployResult.error}</p>
              {deployResult.linkedWorkflows.length > 0 && (
                <div className='flex flex-col gap-3'>
                  <span className='text-[var(--text-muted)] text-caption'>
                    These linked workflows were handled before it stopped. Retry reuses the ones
                    that passed.
                  </span>
                  {deployResult.linkedWorkflows.map((linked) => (
                    <LinkedWorkflowCard key={linked.workflowId} linked={linked} />
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {deployResult && isSuccessfulDeploy(deployResult) && (
            <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5'>
              <div className='flex items-center justify-between gap-3'>
                <div className='flex items-center gap-2'>
                  <span className='flex size-6 items-center justify-center rounded-full bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]'>
                    <Check className='size-3.5' />
                  </span>
                  <span className='font-medium text-[var(--text-primary)] text-small'>
                    {deployResult.executeStatus === 204
                      ? 'Workflow deployed'
                      : 'Workflow deployed & tested'}
                  </span>
                </div>
                <span className='rounded-full border border-[var(--border)] bg-[var(--surface-5)] px-2.5 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
                  HTTP {deployResult.executeStatus}
                </span>
              </div>

              <div className='flex flex-col gap-1.5 text-caption'>
                {deployResult.skipReason ? (
                  <span className='text-[var(--text-muted)]'>{deployResult.skipReason}</span>
                ) : null}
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
                {deployResult.responseBody.includes('"blockOutputs"') && (
                  <span className='text-[var(--text-muted)] text-caption'>
                    Each block that ran is listed under blockOutputs, in order.
                  </span>
                )}
                <pre className='max-h-72 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3 font-mono text-[var(--text-primary)] text-caption'>
                  {deployResult.responseBody}
                </pre>
              </div>

              {deployResult.linkedWorkflows.length > 0 && (
                <div className='flex flex-col gap-3 border-[var(--border)] border-t pt-4'>
                  <span className='font-medium text-[var(--text-primary)] text-small'>
                    Linked workflows ({deployResult.linkedWorkflows.length})
                  </span>
                  {deployResult.linkedWorkflows.map((linked) => (
                    <LinkedWorkflowCard key={linked.workflowId} linked={linked} />
                  ))}
                </div>
              )}

              <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
                <p className='text-[var(--text-muted)] text-caption'>
                  Workflow deployed and tested. Continue to the Test tab to generate and run sample
                  test cases, or use Regenerate API after workflow changes.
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
