'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { Check, Download, Pencil, Sparkles } from '@sim/emcn/icons'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import type {
  AgentBuilderTestCase,
  AgentBuilderTestCasesResult,
} from '@/lib/api/contracts/agent-builder'
import { TestCaseEditModal } from '@/app/workspace/[workspaceId]/agent-builder/test-case-edit-modal'

const TEST_GENERATION_STAGES = [
  'Reading the agent spec and workflow cURL request...',
  'Writing test examples, leaving links and files for you...',
  'Checking links and running each example against the deployed API...',
  'Saving input and output JSON files...',
  'Compiling & saving the Markdown test case document...',
] as const

interface TestStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  workflowId: string | null
  /** The saved spec; null for an agent built before the spec existed, whose cases are read-only. */
  spec: AgentSpec | null
  specRevision: number | null
  isLoadingExisting?: boolean
  isGeneratingTestCases: boolean
  testCasesError: string | null
  testCasesResult: AgentBuilderTestCasesResult | null
  staleFromStep?: AgentBuilderStaleStep | null
  onResolveStale?: () => void
  onGenerateTestCases: () => void
  onGenerateUi: () => void
}

function inputLabels(spec: AgentSpec | null, keys: string[]): string {
  const labelByKey = new Map((spec?.inputs ?? []).map((input) => [input.key, input.label]))
  return keys.map((key) => labelByKey.get(key) ?? key).join(', ')
}

function caseBadge(tc: AgentBuilderTestCase): { label: string; tone: 'pass' | 'fail' | 'muted' } {
  if (tc.status === 'needs-input') return { label: 'Needs your input', tone: 'muted' }
  if (tc.verdict === 'pass') return { label: 'Pass', tone: 'pass' }
  if (tc.verdict === 'fail') return { label: 'Fail', tone: 'fail' }
  return { label: `HTTP ${tc.statusCode}`, tone: 'muted' }
}

export function TestStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  spec,
  specRevision,
  isLoadingExisting = false,
  isGeneratingTestCases,
  testCasesError,
  testCasesResult,
  staleFromStep = null,
  onResolveStale,
  onGenerateTestCases,
  onGenerateUi,
}: TestStepProps) {
  const [stageIndex, setStageIndex] = useState(0)
  const [editing, setEditing] = useState<{ exampleIndex: number; missing: string[] } | null>(null)
  const autoStartedForWorkflowRef = useRef<string | null>(null)
  const canEdit = spec !== null && specRevision !== null
  const waiting = testCasesResult?.testCases.filter((tc) => tc.status === 'needs-input').length ?? 0

  useEffect(() => {
    if (!isGeneratingTestCases) {
      setStageIndex(0)
      return
    }
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev < TEST_GENERATION_STAGES.length - 1 ? prev + 1 : prev))
    }, 3500)
    return () => window.clearInterval(timer)
  }, [isGeneratingTestCases])

  const blockedByEarlierStep =
    staleFromStep === 'prd' || staleFromStep === 'tools' || staleFromStep === 'workflow'
  useEffect(() => {
    if (blockedByEarlierStep) return
    if (!workflowId || isLoadingExisting || isGeneratingTestCases || testCasesResult) return
    if (autoStartedForWorkflowRef.current === workflowId) return
    autoStartedForWorkflowRef.current = workflowId
    onGenerateTestCases()
  }, [
    blockedByEarlierStep,
    workflowId,
    isLoadingExisting,
    isGeneratingTestCases,
    testCasesResult,
    onGenerateTestCases,
  ])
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
        <div>
          <h1 className='text-2xl text-[var(--text-primary)] tracking-tight'>
            <span className='font-semibold'>Test</span>{' '}
            <span className='font-normal'>for {agentName || 'your agent'}</span>
          </h1>
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>
            Run your agent's examples (up to 6) against the deployed API and save the test case
            document and input/output files. Cases that need a real link or file wait for you.
          </p>
        </div>

        <Button
          variant='primary'
          disabled={!workflowId || isGeneratingTestCases}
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
              {testCasesResult ? 'Run All Again' : 'Generate Test Cases'}
            </>
          )}
        </Button>
      </div>

      {isGeneratingTestCases && (
        <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
          <div className='flex items-center gap-3'>
            <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
              <Loader className='size-4 animate-spin' />
            </div>
            <div className='flex flex-col gap-0.5'>
              <p className='font-medium text-[var(--text-primary)] text-small'>
                {TEST_GENERATION_STAGES[stageIndex]}
              </p>
              <p className='text-[var(--text-muted)] text-caption'>
                Running live API requests and saving inputs, outputs, and the test case document to
                workspace Files.
              </p>
            </div>
          </div>

          <div className='flex flex-col gap-1.5 pl-11'>
            {TEST_GENERATION_STAGES.map((label, idx) => (
              <div
                key={label}
                className='flex items-center gap-2 text-[var(--text-muted)] text-caption'
              >
                {idx < stageIndex ? (
                  <Check className='size-3.5 shrink-0 text-[var(--brand-blue)]' />
                ) : idx === stageIndex ? (
                  <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
                ) : (
                  <span className='size-3.5 shrink-0 rounded-full border border-[var(--border)]' />
                )}
                <span className={idx <= stageIndex ? 'text-[var(--text-primary)]' : undefined}>
                  {label}
                </span>
              </div>
            ))}
          </div>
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
            {testCasesResult.testCases.map((tc) => {
              const badge = caseBadge(tc)
              const exampleIndex = tc.exampleIndex
              const editable = canEdit && exampleIndex !== undefined
              const needsInput = tc.status === 'needs-input'
              return (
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
                      {tc.source === 'generated' && !needsInput ? (
                        <span className='text-[var(--text-muted)] text-caption'>
                          Generated, check the input.
                        </span>
                      ) : null}
                    </div>
                    <div className='flex shrink-0 items-center gap-2'>
                      <span
                        className={cn(
                          'rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-caption',
                          badge.tone === 'pass' && 'text-[var(--brand-blue)]',
                          badge.tone === 'fail' && 'text-[var(--text-error)]',
                          badge.tone === 'muted' && 'text-[var(--text-secondary)]'
                        )}
                      >
                        {badge.label}
                      </span>
                      {editable && !needsInput ? (
                        <Button
                          variant='outline'
                          size='sm'
                          className='gap-1.5'
                          disabled={isGeneratingTestCases}
                          onClick={() => setEditing({ exampleIndex, missing: [] })}
                        >
                          <Pencil className='size-[14px]' />
                          Edit
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {needsInput ? (
                    <div className='flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3'>
                      <p className='text-[var(--text-primary)] text-small'>
                        This case needs a real value for{' '}
                        <strong>{inputLabels(spec, tc.missingInputs ?? [])}</strong> before it can
                        run.
                      </p>
                      {tc.heldReason ? (
                        <p className='text-[var(--text-error)] text-caption'>{tc.heldReason}</p>
                      ) : null}
                      {editable ? (
                        <Button
                          variant='primary'
                          size='sm'
                          className='self-start'
                          disabled={isGeneratingTestCases}
                          onClick={() =>
                            setEditing({ exampleIndex, missing: tc.missingInputs ?? [] })
                          }
                        >
                          Add input and run
                        </Button>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      {tc.verdict && tc.reason ? (
                        <p
                          className={cn(
                            'text-caption',
                            tc.verdict === 'fail'
                              ? 'text-[var(--text-error)]'
                              : 'text-[var(--text-muted)]'
                          )}
                        >
                          {tc.reason}
                        </p>
                      ) : null}

                      <div className='flex flex-col gap-1'>
                        <span className='text-[var(--text-muted)] text-caption'>
                          Input:{' '}
                          <code className='text-[var(--text-primary)]'>{tc.inputFilePath}</code>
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
                          Saved:{' '}
                          <code className='text-[var(--text-primary)]'>{tc.outputFilePath}</code>
                        </span>
                        <pre className='max-h-96 min-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                          {tc.outputBody.trim() ? tc.outputBody : '(empty response body)'}
                        </pre>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>

          <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
            <p className='text-[var(--text-muted)] text-caption'>
              {waiting > 0
                ? `${waiting} test ${waiting === 1 ? 'case still needs' : 'cases still need'} a real link or file. You can generate the UI now or add them first.`
                : 'Test cases and I/O files are saved. Ready to generate the UI for your agent.'}
            </p>
            <Button variant='primary' onClick={onGenerateUi} className='shrink-0 gap-1.5'>
              <Sparkles className='size-[14px]' />
              Generate UI
            </Button>
          </div>
        </div>
      ) : !workflowId ? (
        <div className='flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-center'>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            Create and deploy a workflow before generating test cases.
          </p>
        </div>
      ) : isLoadingExisting || !testCasesError ? (
        <div className='flex items-center justify-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-[var(--text-muted)] text-small'>
          <Loader className='size-4 animate-spin' />
          <span>
            {isLoadingExisting ? 'Loading saved test cases...' : 'Starting test case generation...'}
          </span>
        </div>
      ) : null}

      {editing && spec && specRevision !== null ? (
        <TestCaseEditModal
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          workspaceId={workspaceId}
          agentId={agentId}
          spec={spec}
          specRevision={specRevision}
          exampleIndex={editing.exampleIndex}
          inputFolderId={testCasesResult?.inputFolderId ?? null}
          missingInputs={editing.missing}
        />
      ) : null}
    </div>
  )
}
