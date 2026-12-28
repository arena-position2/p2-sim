'use client'

import { Button, Loader } from '@sim/emcn'
import { Download, Sparkles } from '@sim/emcn/icons'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'
import { HarnessChat } from '@/app/workspace/[workspaceId]/agent-builder/harness-chat'

export interface AgentBuilderTestCasesResult {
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
    workflowId?: string
    status?: 'ran' | 'needs-input'
    missingInputs?: Array<string | { name: string; kind: 'url' | 'files' }>
    lockedInputs?: string[]
    passed?: boolean
    error?: string | null
  }>
  harness?: {
    passed: number
    failed: number
    capReached: boolean
    fixRounds: number
    leftover: Array<{ index: number; title: string; error: string | null }>
  }
}

interface TestStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  workflowId: string | null
  isLoadingExisting?: boolean
  isGeneratingTestCases: boolean
  testCasesError: string | null
  testCasesResult: AgentBuilderTestCasesResult | null
  staleFromStep?: AgentBuilderStaleStep | null
  onResolveStale?: () => void
  onGenerateTestCases: () => void
  onGenerateUi: () => void
  canGenerateUi?: boolean
  onHarnessTurnComplete?: (result: { needsRedeploy: boolean }) => void
}

export function TestStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  isLoadingExisting = false,
  isGeneratingTestCases,
  testCasesError,
  testCasesResult,
  staleFromStep = null,
  onResolveStale,
  onGenerateTestCases,
  onGenerateUi,
  canGenerateUi = true,
  onHarnessTurnComplete,
}: TestStepProps) {
  const blockedByEarlierStep =
    staleFromStep === 'prd' || staleFromStep === 'tools' || staleFromStep === 'workflow'
  const leftover =
    testCasesResult?.harness?.leftover ??
    testCasesResult?.testCases.flatMap((item) =>
      caseFailedUnexpectedly(item)
        ? [{ index: item.index, title: item.title, error: item.error ?? null }]
        : []
    ) ??
    []
  const passedCount =
    testCasesResult?.harness?.passed ??
    (testCasesResult ? testCasesResult.testCases.length - leftover.length : 0)
  const failedCount = testCasesResult?.harness?.failed ?? leftover.length
  const generateUiEnabled = canGenerateUi && leftover.length === 0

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
      {blockedByEarlierStep && staleFromStep ? (
        <div className='flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
          <p className='text-[var(--text-primary)] text-small'>{staleStepMessage(staleFromStep)}</p>
          {onResolveStale ? (
            <Button variant='primary' className='shrink-0' onClick={onResolveStale}>
              {staleFromStep === 'workflow' ? 'Update workflow' : 'Go to that step'}
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className='flex items-start justify-between gap-4'>
        <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
          <span className='font-semibold'>Test</span>{' '}
          <span className='font-normal'>for {agentName || 'your agent'}</span>
        </h1>

        <Button
          variant='primary'
          disabled={!workflowId || isGeneratingTestCases}
          onClick={onGenerateTestCases}
          className='shrink-0 gap-1.5'
        >
          {isGeneratingTestCases ? (
            <>
              <Loader className='size-[14px] animate-spin' />
              Running Test Cases...
            </>
          ) : (
            <>
              <Sparkles className='size-[14px]' />
              {testCasesResult ? 'Regenerate Test Cases' : 'Run Test Cases'}
            </>
          )}
        </Button>
      </div>

      {isGeneratingTestCases && (
        <div className='flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
          <Loader className='size-4 animate-spin text-[var(--brand-blue)]' />
          <p className='font-medium text-[var(--text-primary)] text-small'>
            Running every PRD case and saving the test document...
          </p>
        </div>
      )}

      {testCasesError && (
        <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
          {testCasesError}
        </div>
      )}

      {testCasesResult ? (
        <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex flex-col gap-0.5'>
              <span className='font-medium text-[var(--text-primary)] text-small'>
                {passedCount} passed, {failedCount} failed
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

          {leftover.length > 0 ? (
            <div className='flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-3'>
              <span className='font-medium text-[var(--text-primary)] text-caption'>
                {testCasesResult.harness?.capReached
                  ? 'Leftover failures after the fix cap'
                  : 'Failed cases'}
              </span>
              {leftover.map((item) => (
                <p key={item.index} className='text-[var(--text-error)] text-caption'>
                  Test Case {item.index}: {item.title}
                  {item.error ? ` — ${item.error}` : ''}
                </p>
              ))}
            </div>
          ) : null}

          <pre className='max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--surface-5)]/50 p-3 font-mono text-[var(--text-primary)] text-caption'>
            {testCasesResult.docContent}
          </pre>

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
                    <span className='text-[var(--text-muted)] text-caption'>{tc.description}</span>
                  </div>
                  <span className='shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--text-secondary)] text-caption'>
                    {caseFailedUnexpectedly(tc) ? 'Failed' : 'Passed'}
                  </span>
                </div>

                <div className='flex flex-col gap-1'>
                  <span className='text-[var(--text-muted)] text-caption'>
                    Input: <code className='text-[var(--text-primary)]'>{tc.inputFilePath}</code>
                  </span>
                  <pre className='max-h-40 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                    {tc.inputPayload}
                  </pre>
                </div>

                <div className='flex flex-col gap-1'>
                  <span className='font-medium text-[var(--text-secondary)] text-caption'>
                    API response (HTTP {tc.statusCode})
                  </span>
                  <span className='text-[var(--text-muted)] text-caption'>
                    Saved: <code className='text-[var(--text-primary)]'>{tc.outputFilePath}</code>
                  </span>
                  <pre className='max-h-96 min-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                    {tc.outputBody.trim() ? tc.outputBody : '(empty response body)'}
                  </pre>
                </div>
              </div>
            ))}
          </div>

          {testCasesResult.testCases.length > 0 ? (
            <div className='flex justify-end border-[var(--border)] border-t pt-4'>
              <Button
                variant='primary'
                disabled={!generateUiEnabled}
                onClick={onGenerateUi}
                className='shrink-0 gap-1.5'
              >
                <Sparkles className='size-[14px]' />
                Generate UI
              </Button>
            </div>
          ) : null}
        </div>
      ) : !workflowId ? (
        <div className='flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-center'>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            Create a workflow before running test cases.
          </p>
        </div>
      ) : isLoadingExisting || isGeneratingTestCases ? (
        <div className='flex items-center justify-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-[var(--text-muted)] text-small'>
          <Loader className='size-4 animate-spin' />
          <span>{isLoadingExisting ? 'Loading saved test cases...' : 'Running test cases...'}</span>
        </div>
      ) : (
        <div className='flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-center'>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            No saved test cases yet.
          </p>
        </div>
      )}

      {workflowId ? (
        <HarnessChat
          workspaceId={workspaceId}
          agentId={agentId}
          disabled={isGeneratingTestCases}
          onTurnComplete={onHarnessTurnComplete}
        />
      ) : null}
    </div>
  )
}
