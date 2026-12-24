'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, ChipInput, Loader } from '@sim/emcn'
import { Check, Download, Sparkles } from '@sim/emcn/icons'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { isUsableTestLink } from '@/lib/agent-builder/test-cases'
import { uploadWorkspaceFileSession } from '@/lib/uploads/client/session-upload'

const TEST_GENERATION_STAGES = [
  'Reading Agent PRD & workflow cURL request...',
  'Designing one test case per PRD operation...',
  'Running each scenario against the deployed workflow API...',
  'Saving input and output JSON files...',
  'Compiling & saving the Markdown test case document...',
] as const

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
    status?: 'ran' | 'needs-input'
    missingInputs?: Array<string | { name: string; kind: 'url' | 'files' }>
  }>
}

function readMissingInput(item: string | { name: string; kind: 'url' | 'files' }): {
  name: string
  kind: 'url' | 'files' | null
} {
  if (typeof item === 'string') {
    return {
      name: item,
      kind: /\b(file|files|attachment|document)\b/i.test(item) ? 'files' : null,
    }
  }
  return item
}

interface TestStepProps {
  workspaceId: string
  agentName: string
  workflowId: string | null
  isLoadingExisting?: boolean
  isGeneratingTestCases: boolean
  isFillingTestCases?: boolean
  testCasesError: string | null
  testCasesResult: AgentBuilderTestCasesResult | null
  staleFromStep?: AgentBuilderStaleStep | null
  onResolveStale?: () => void
  onGenerateTestCases: () => void
  onFillTestCases?: (fills: Array<{ index: number; values: Record<string, unknown> }>) => void
  onGenerateUi: () => void
}

export function TestStep({
  workspaceId,
  agentName,
  workflowId,
  isLoadingExisting = false,
  isGeneratingTestCases,
  isFillingTestCases = false,
  testCasesError,
  testCasesResult,
  staleFromStep = null,
  onResolveStale,
  onGenerateTestCases,
  onFillTestCases,
  onGenerateUi,
}: TestStepProps) {
  const [stageIndex, setStageIndex] = useState(0)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [fillError, setFillError] = useState<string | null>(null)
  const autoStartedForWorkflowRef = useRef<string | null>(null)
  const waitingCases = testCasesResult?.testCases.filter((tc) => tc.status === 'needs-input') ?? []
  const busy = isGeneratingTestCases || isFillingTestCases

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

  const fillWaitingCases = async () => {
    if (!onFillTestCases || waitingCases.length === 0) return
    setFillError(null)
    const fills: Array<{ index: number; values: Record<string, unknown> }> = []
    try {
      for (const tc of waitingCases) {
        const values: Record<string, unknown> = {}
        for (const item of tc.missingInputs ?? []) {
          const field = readMissingInput(item)
          const draftKey = `${tc.index}:${field.name}`
          const typed = drafts[draftKey]?.trim() ?? ''
          const fileInput = document.getElementById(`test-case-${tc.index}-${field.name}`)
          const file = fileInput instanceof HTMLInputElement ? (fileInput.files?.[0] ?? null) : null
          if (file) {
            const uploaded = await uploadWorkspaceFileSession({ workspaceId, file })
            values[field.name] = [
              {
                id: uploaded.id,
                name: uploaded.name,
                size: uploaded.size,
                type: uploaded.type,
                url: `/api/files/serve/${encodeURIComponent(uploaded.key)}?context=workspace`,
                key: uploaded.key,
                context: 'workspace',
              },
            ]
            continue
          }
          if (!typed) {
            setFillError(`Enter ${field.name} for test case ${tc.index}.`)
            return
          }
          const expectsLink =
            field.kind === 'url' || /\b(url|urls|link|links|href|website)\b/i.test(field.name)
          if (expectsLink && !isUsableTestLink(typed)) {
            setFillError(
              `Enter a real http or https link for ${field.name} on test case ${tc.index}.`
            )
            return
          }
          values[field.name] = typed
        }
        fills.push({ index: tc.index, values })
      }
      onFillTestCases(fills)
    } catch (error) {
      setFillError(error instanceof Error ? error.message : 'Could not save the test inputs.')
    }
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
            Design one test case per operation in your PRD (up to 6), run them against the deployed
            API, and save the test case document and input/output files.
          </p>
        </div>

        <Button
          variant='primary'
          disabled={!workflowId || busy}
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
              {testCasesResult ? 'Regenerate Test Cases' : 'Generate Test Cases'}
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
                    {tc.status === 'needs-input' ? 'Needs input' : `HTTP ${tc.statusCode}`}
                  </span>
                </div>

                {tc.status === 'needs-input' ? (
                  <div className='flex flex-col gap-2'>
                    {(tc.missingInputs ?? []).map((item) => {
                      const field = readMissingInput(item)
                      return (
                        <div
                          key={field.name}
                          className='flex flex-col gap-1 font-medium text-[var(--text-primary)] text-caption'
                        >
                          <span>{field.name}</span>
                          {field.kind === 'files' ? (
                            <input
                              id={`test-case-${tc.index}-${field.name}`}
                              type='file'
                              className='text-[var(--text-primary)] text-caption'
                            />
                          ) : (
                            <ChipInput
                              value={drafts[`${tc.index}:${field.name}`] ?? ''}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [`${tc.index}:${field.name}`]: event.target.value,
                                }))
                              }
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : null}

                <div className='flex flex-col gap-1'>
                  <span className='text-[var(--text-muted)] text-caption'>
                    Input: <code className='text-[var(--text-primary)]'>{tc.inputFilePath}</code>
                  </span>
                  <pre className='max-h-40 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
                    {tc.inputPayload}
                  </pre>
                </div>

                {tc.status === 'needs-input' ? null : (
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
                )}
              </div>
            ))}
          </div>

          {fillError ? <p className='text-[var(--text-error)] text-small'>{fillError}</p> : null}

          <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
            <p className='text-[var(--text-muted)] text-caption'>
              {waitingCases.length > 0
                ? 'Fill the missing test inputs, then run those cases.'
                : 'Test cases and I/O files are saved. Ready to generate the UI for your agent.'}
            </p>
            {waitingCases.length > 0 ? (
              <Button
                variant='primary'
                disabled={busy}
                onClick={() => void fillWaitingCases()}
                className='shrink-0'
              >
                {isFillingTestCases ? 'Running Test Cases...' : 'Run Test Cases'}
              </Button>
            ) : (
              <Button variant='primary' onClick={onGenerateUi} className='shrink-0 gap-1.5'>
                <Sparkles className='size-[14px]' />
                Generate UI
              </Button>
            )}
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
    </div>
  )
}
