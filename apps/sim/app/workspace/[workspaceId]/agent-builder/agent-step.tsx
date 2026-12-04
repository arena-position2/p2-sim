'use client'

import { useState } from 'react'
import { Button, Loader } from '@sim/emcn'
import { Check, ChevronDown, ChevronRight, Download, Expand, Sparkles } from '@sim/emcn/icons'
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

interface TestCasesResult {
  docFilePath: string
  docFileName: string
  docContent: string
  testCases: Array<{
    index: number
    title: string
    description: string
    inputPayload: string
    statusCode: number
    outputBody: string
    inputFilePath: string
    outputFilePath: string
  }>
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
  isGeneratingTestCases?: boolean
  testCasesError?: string | null
  testCasesResult?: TestCasesResult | null
  onRetryCreateWorkflow: () => void
  onDeployAndTest: () => void
  onGenerateTestCases: () => void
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
  isGeneratingTestCases = false,
  testCasesError = null,
  testCasesResult = null,
  onRetryCreateWorkflow,
  onDeployAndTest,
  onGenerateTestCases,
}: AgentStepProps) {
  const workflowStateQuery = useWorkflowState(workflowId ?? undefined)
  const [cotExpanded, setCotExpanded] = useState(false)
  const [fitViewKey, setFitViewKey] = useState(0)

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
              <Loader className='size-4 animate-spin' />
            </div>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                Thinking · Generating your workflow with Copilot...
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                Reading your PRD and chat, adding trigger, tool, and agent blocks, and wiring the
                workflow on the canvas.
              </p>
            </div>
          </div>

          <div className='flex flex-wrap gap-2 pl-12'>
            {(workflowSteps.length > 0
              ? workflowSteps
              : [
                  '1. Reading PRD & conversation',
                  '2. Designing blocks & edges',
                  '3. Saving workflow to canvas',
                ]
            ).map((step, idx) => (
              <span
                key={`${step}-${idx}`}
                className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-muted)] text-caption'
              >
                {step}
              </span>
            ))}
          </div>

          {workflowThinking ? (
            <div className='ml-12 rounded-xl border border-[var(--border)] bg-[var(--bg)]'>
              <div className='flex items-center gap-2 border-[var(--border)] border-b px-3.5 py-2 text-[var(--text-muted)] text-caption'>
                <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
                <span className='font-medium text-[var(--text-primary)]'>Workflow Building...</span>
              </div>
              <div className='max-h-60 overflow-y-auto whitespace-pre-wrap px-3.5 py-3 text-[var(--text-muted)] text-caption leading-relaxed'>
                {workflowThinking}
              </div>
            </div>
          ) : (
            <div className='flex flex-col gap-2.5 pt-1 pl-12'>
              <div className='h-3.5 w-2/3 animate-pulse rounded bg-[var(--bg)]' />
              <div className='h-3.5 w-1/2 animate-pulse rounded bg-[var(--bg)]' />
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
                    Deploying &amp; Testing...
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

          {workflowThinking && (
            <div className='rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/60'>
              <button
                type='button'
                onClick={() => setCotExpanded((prev) => !prev)}
                className='flex w-full items-center gap-2 px-4 py-2.5 text-left text-[var(--text-muted)] text-caption transition-colors hover:text-[var(--text-primary)]'
              >
                {cotExpanded ? (
                  <ChevronDown className='size-3.5 shrink-0' />
                ) : (
                  <ChevronRight className='size-3.5 shrink-0' />
                )}
                <span className='font-medium'>Building your workflow...</span>
              </button>
              {cotExpanded && (
                <div className='max-h-64 overflow-y-auto whitespace-pre-wrap border-[var(--border)] border-t px-4 py-3 text-[var(--text-muted)] text-caption leading-relaxed'>
                  {workflowThinking}
                </div>
              )}
            </div>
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

          {isDeploying && (
            <div className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
              <div className='flex items-center gap-3'>
                <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
                  <Loader className='size-4 animate-spin' />
                </div>
                <div className='flex flex-col gap-0.5'>
                  <p className='font-medium text-[var(--text-primary)] text-small'>
                    Thinking · Deploying &amp; testing your workflow...
                  </p>
                  <p className='text-[var(--text-muted)] text-caption'>
                    Creating a workspace API key, deploying the workflow, running a live cURL
                    request, and saving the response file.
                  </p>
                </div>
              </div>
              <div className='flex flex-wrap gap-2 pl-11'>
                <span className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-muted)] text-caption'>
                  1. Creating API key
                </span>
                <span className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-muted)] text-caption'>
                  2. Deploying workflow
                </span>
                <span className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-muted)] text-caption'>
                  3. Executing cURL test
                </span>
                <span className='rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--text-muted)] text-caption'>
                  4. Saving response to Files
                </span>
              </div>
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

              <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
                <p className='text-[var(--text-muted)] text-caption'>
                  Generate 2 sample test cases from the PRD and cURL request, execute them, and save
                  the test case document &amp; I/O files.
                </p>
                <Button
                  variant='primary'
                  disabled={isGeneratingTestCases}
                  onClick={onGenerateTestCases}
                  className='shrink-0 gap-1.5'
                >
                  {isGeneratingTestCases ? (
                    <>
                      <Loader className='size-[14px] animate-spin' />
                      Generating Test Cases...
                    </>
                  ) : (
                    <>
                      <Sparkles className='size-[14px]' />
                      Generate Test Cases
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {isGeneratingTestCases && (
            <div className='flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
              <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
                <Loader className='size-4 animate-spin' />
              </div>
              <div className='flex flex-col gap-0.5'>
                <p className='font-medium text-[var(--text-primary)] text-small'>
                  Generating &amp; running 2 sample test cases...
                </p>
                <p className='text-[var(--text-muted)] text-caption'>
                  Creating diverse inputs from your PRD, executing the workflow API, and saving the
                  test case document and input/output JSON files.
                </p>
              </div>
            </div>
          )}

          {testCasesError && (
            <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
              {testCasesError}
            </div>
          )}

          {testCasesResult && (
            <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5'>
              <div className='flex items-center justify-between gap-3'>
                <div className='flex flex-col gap-0.5'>
                  <span className='font-medium text-[var(--text-primary)] text-small'>
                    Test Case Document ({testCasesResult.testCases.length} sample cases)
                  </span>
                  <span className='text-[var(--text-muted)] text-caption'>
                    Saved to:{' '}
                    <strong className='text-[var(--text-primary)]'>
                      Files / {testCasesResult.docFilePath}
                    </strong>
                  </span>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    downloadFile(
                      testCasesResult.docContent,
                      testCasesResult.docFileName,
                      'text/markdown;charset=utf-8'
                    )
                  }
                  className='shrink-0 gap-1.5'
                >
                  <Download className='size-[14px]' />
                  Download Document (.md)
                </Button>
              </div>

              <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
                {testCasesResult.testCases.map((tc) => (
                  <div
                    key={tc.index}
                    className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 p-4'
                  >
                    <div className='flex items-start justify-between gap-2'>
                      <div className='flex flex-col gap-0.5'>
                        <span className='font-medium text-[var(--text-primary)] text-small'>
                          Test Case {tc.index}: {tc.title}
                        </span>
                        <span className='text-[var(--text-muted)] text-caption'>
                          {tc.description}
                        </span>
                      </div>
                      <span className='shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
                        HTTP {tc.statusCode}
                      </span>
                    </div>

                    <div className='flex flex-col gap-1'>
                      <span className='text-[var(--text-muted)] text-caption'>
                        Input:{' '}
                        <code className='text-[var(--text-primary)]'>{tc.inputFilePath}</code>
                      </span>
                      <pre className='max-h-36 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                        {tc.inputPayload}
                      </pre>
                    </div>

                    <div className='flex flex-col gap-1'>
                      <span className='text-[var(--text-muted)] text-caption'>
                        Output:{' '}
                        <code className='text-[var(--text-primary)]'>{tc.outputFilePath}</code>
                      </span>
                      <pre className='max-h-44 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                        {tc.outputBody}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
