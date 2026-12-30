'use client'

import { useEffect, useState } from 'react'
import { Button, ChipInput, ChipTextarea, cn, Loader } from '@sim/emcn'
import { Check, Download, Pencil, Sparkles } from '@sim/emcn/icons'
import { getErrorMessage } from '@sim/utils/errors'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import { testsBlockUi, uiBlockedReason } from '@/lib/agent-builder/test-gate'
import type {
  AgentBuilderLaterStage,
  AgentBuilderTestCase,
  AgentBuilderTestCasesResult,
} from '@/lib/api/contracts/agent-builder'
import { TestCaseEditModal } from '@/app/workspace/[workspaceId]/agent-builder/test-case-edit-modal'
import { useUpdateAgentBuilderTestCase } from '@/hooks/queries/agent-builder'

const TEST_GENERATION_STAGES = [
  'Reading the agent spec and workflow cURL request...',
  'Writing test examples, leaving text, links, and files for you...',
  'Checking links and running each example against the deployed API...',
  'Saving input and output JSON files...',
  'Repairing unexpected failures and running the examples again...',
  'Compiling & saving the Markdown test case document...',
] as const

interface TestStepProps {
  workspaceId: string
  agentId: string
  agentName: string
  workflowId: string | null
  /** True after a successful deploy sample; Generate Test Cases stays blocked until then. */
  deploySucceeded: boolean
  /** The saved spec; null for an agent built before the spec existed, whose cases are read-only. */
  spec: AgentSpec | null
  specRevision: number | null
  isLoadingExisting?: boolean
  isGeneratingTestCases: boolean
  testCasesError: string | null
  testCasesResult: AgentBuilderTestCasesResult | null
  staleFromStep?: AgentBuilderStaleStep | null
  onResolveStale?: () => void
  onGenerateTestCases: (options?: {
    confirmStageIds?: string[]
    stageInputs?: Record<string, Record<string, unknown>>
  }) => void
  onGenerateUi: () => void
}

const HIDDEN_CASE_FIELDS = new Set(['input', 'conversationId', 'files'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function innerInput(payload: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(payload)
    if (!isRecord(parsed) || !isRecord(parsed.input)) return {}
    return parsed.input
  } catch {
    return {}
  }
}

function fieldLabel(key: string): string {
  const label = key.replace(/[_-]+/g, ' ').trim()
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : key
}

function LegacyCaseForm({
  workspaceId,
  agentId,
  specRevision,
  testCase,
}: {
  workspaceId: string
  agentId: string
  specRevision: number
  testCase: AgentBuilderTestCase
}) {
  const updateTestCase = useUpdateAgentBuilderTestCase()
  const fields = innerInput(testCase.inputPayload)
  const missing = new Set(testCase.missingInputs ?? [])
  const keys = [
    ...(testCase.missingInputs ?? []),
    ...Object.keys(fields).filter(
      (key) => !missing.has(key) && !HIDDEN_CASE_FIELDS.has(key) && typeof fields[key] !== 'object'
    ),
  ]
  const [texts, setTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(keys.map((key) => [key, typeof fields[key] === 'string' ? fields[key] : '']))
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [general, setGeneral] = useState<string | null>(null)
  const exampleIndex = testCase.exampleIndex
  if (exampleIndex === undefined) return null

  const save = async () => {
    setErrors({})
    setGeneral(null)
    const input = { ...fields }
    for (const key of keys) input[key] = texts[key] ?? ''
    try {
      const response = await updateTestCase.mutateAsync({
        workspaceId,
        agentId,
        exampleIndex,
        input,
        expectation: testCase.description,
        expectedRevision: specRevision,
      })
      if (response.linkIssues.length > 0) {
        setErrors(
          Object.fromEntries(response.linkIssues.map((issue) => [issue.field, issue.message]))
        )
      }
    } catch (error) {
      setGeneral(getErrorMessage(error, 'Failed to run the test case'))
    }
  }

  return (
    <div className='flex flex-col gap-3'>
      <p className='text-[var(--text-muted)] text-caption'>
        Paste the article text or a link. Provide one of them, then run this case.
      </p>
      {keys.map((key) => {
        const long = key.includes('text') || key.includes('article_text')
        const value = texts[key] ?? ''
        const onChange = (next: string) => {
          setTexts((prev) => ({ ...prev, [key]: next }))
          if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }))
        }
        return (
          <div key={key} className='flex flex-col gap-1'>
            <span className='text-[var(--text-secondary)] text-caption'>{fieldLabel(key)}</span>
            {long ? (
              <ChipTextarea
                rows={4}
                value={value}
                onChange={(event) => onChange(event.target.value)}
              />
            ) : (
              <ChipInput
                value={value}
                placeholder={
                  key.includes('url') || key.includes('website') ? 'https://' : undefined
                }
                onChange={(event) => onChange(event.target.value)}
              />
            )}
            {errors[key] ? (
              <span className='text-[var(--text-error)] text-caption'>{errors[key]}</span>
            ) : null}
          </div>
        )
      })}
      {general ? <p className='text-[var(--text-error)] text-caption'>{general}</p> : null}
      <Button
        variant='primary'
        size='sm'
        className='self-start'
        disabled={updateTestCase.isPending}
        onClick={() => void save()}
      >
        {updateTestCase.isPending ? 'Checking and running...' : 'Run this case'}
      </Button>
    </div>
  )
}

function inputLabels(spec: AgentSpec | null, keys: string[]): string {
  const labelByKey = new Map((spec?.inputs ?? []).map((input) => [input.key, input.label]))
  return keys.map((key) => labelByKey.get(key) ?? key).join(', ')
}

function caseBadge(tc: AgentBuilderTestCase): { label: string; tone: 'pass' | 'fail' | 'muted' } {
  if (tc.status === 'needs-input') return { label: 'Needs your input', tone: 'muted' }
  if (tc.verdict === 'pass') return { label: 'Pass', tone: 'pass' }
  if (tc.verdict === 'fail') return { label: 'Fail', tone: 'fail' }
  if (tc.verdict === 'not-judged') return { label: 'Grading unfinished', tone: 'muted' }
  return { label: `HTTP ${tc.statusCode}`, tone: 'muted' }
}

function stageBadge(stage: AgentBuilderLaterStage): {
  label: string
  tone: 'pass' | 'fail' | 'muted'
} {
  if (stage.status === 'needs-input') return { label: 'Needs your input', tone: 'muted' }
  if (stage.status === 'needs-confirm') return { label: 'Needs confirmation', tone: 'muted' }
  if (stage.verdict === 'pass') return { label: 'Pass', tone: 'pass' }
  if (stage.verdict === 'fail') return { label: 'Fail', tone: 'fail' }
  return { label: `HTTP ${stage.statusCode}`, tone: 'muted' }
}

function LaterStageCard({
  spec,
  stage,
  disabled,
  onConfirm,
  onSubmitInputs,
}: {
  spec: AgentSpec
  stage: AgentBuilderLaterStage
  disabled: boolean
  onConfirm: () => void
  onSubmitInputs: (values: Record<string, unknown>) => void
}) {
  const stageSpec = spec.stages?.find((item) => item.id === stage.stageId)
  const missing = stage.missingInputs ?? []
  const [texts, setTexts] = useState<Record<string, string>>({})
  const badge = stageBadge(stage)
  return (
    <div className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 p-4'>
      <div className='flex items-start justify-between gap-2'>
        <span className='font-medium text-[var(--text-primary)] text-small'>{stage.title}</span>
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
      </div>
      {stage.reason || stage.heldReason ? (
        <p
          className={cn(
            'text-caption',
            stage.verdict === 'fail' ? 'text-[var(--text-error)]' : 'text-[var(--text-muted)]'
          )}
        >
          {stage.heldReason ?? stage.reason}
        </p>
      ) : null}
      {stage.status === 'needs-confirm' ? (
        <Button
          variant='primary'
          size='sm'
          className='self-start'
          disabled={disabled}
          onClick={onConfirm}
        >
          Confirm and run
        </Button>
      ) : null}
      {stage.status === 'needs-input' ? (
        <div className='flex flex-col gap-3'>
          {missing.map((key) => {
            const input = stageSpec?.inputs.find((item) => item.key === key)
            return (
              <div key={key} className='flex flex-col gap-1'>
                <span className='text-[var(--text-secondary)] text-caption'>
                  {input?.label ?? key}
                </span>
                <ChipInput
                  value={texts[key] ?? ''}
                  onChange={(event) => setTexts((prev) => ({ ...prev, [key]: event.target.value }))}
                />
              </div>
            )
          })}
          <Button
            variant='primary'
            size='sm'
            className='self-start'
            disabled={disabled}
            onClick={() =>
              onSubmitInputs(Object.fromEntries(missing.map((key) => [key, texts[key] ?? ''])))
            }
          >
            Run this stage
          </Button>
        </div>
      ) : stage.status === 'ran' ? (
        <>
          <pre className='max-h-40 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
            {stage.inputPayload}
          </pre>
          <pre className='max-h-96 min-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
            {stage.outputBody.trim() ? stage.outputBody : '(empty response body)'}
          </pre>
        </>
      ) : null}
    </div>
  )
}

export function TestStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  deploySucceeded,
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
  const [legacyOpen, setLegacyOpen] = useState<number | null>(null)
  const [runInFlight, setRunInFlight] = useState(false)
  const canEdit = spec !== null && specRevision !== null
  const waiting = testCasesResult?.testCases.filter((tc) => tc.status === 'needs-input').length ?? 0

  if (isGeneratingTestCases && !runInFlight) setRunInFlight(true)
  if (!isGeneratingTestCases && runInFlight) {
    setRunInFlight(false)
    const firstWaiting = testCasesResult?.testCases.find(
      (testCase) => testCase.status === 'needs-input' && testCase.exampleIndex !== undefined
    )
    if (canEdit && firstWaiting?.exampleIndex !== undefined) {
      setEditing({
        exampleIndex: firstWaiting.exampleIndex,
        missing: firstWaiting.missingInputs ?? [],
      })
    }
  }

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
  const uiBlocked = testsBlockUi({ spec, staleFromStep, testCasesResult })
  const uiBlockedCopy = uiBlockedReason({ spec, staleFromStep, testCasesResult })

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
            document and input/output files. Cases that need real text, a link, or a file wait for
            you.
          </p>
        </div>

        <Button
          variant='primary'
          disabled={
            !workflowId || !deploySucceeded || blockedByEarlierStep || isGeneratingTestCases
          }
          onClick={() => onGenerateTestCases()}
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
                      {editable ? (
                        <>
                          <p className='text-[var(--text-primary)] text-small'>
                            This case needs a real value for{' '}
                            <strong>{inputLabels(spec, tc.missingInputs ?? [])}</strong> before it
                            can run.
                          </p>
                          {tc.heldReason ? (
                            <p className='text-[var(--text-error)] text-caption'>{tc.heldReason}</p>
                          ) : null}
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
                        </>
                      ) : exampleIndex !== undefined ? (
                        <LegacyCaseForm
                          key={tc.inputPayload}
                          workspaceId={workspaceId}
                          agentId={agentId}
                          specRevision={specRevision ?? 0}
                          testCase={tc}
                        />
                      ) : (
                        <p className='text-[var(--text-primary)] text-small'>
                          This case needs a real value before it can run. Run all again to fill it
                          in.
                        </p>
                      )}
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
                      {!canEdit && exampleIndex !== undefined ? (
                        legacyOpen === exampleIndex ? (
                          <LegacyCaseForm
                            key={tc.inputPayload}
                            workspaceId={workspaceId}
                            agentId={agentId}
                            specRevision={specRevision ?? 0}
                            testCase={tc}
                          />
                        ) : (
                          <Button
                            variant='outline'
                            size='sm'
                            className='self-start'
                            disabled={isGeneratingTestCases}
                            onClick={() => setLegacyOpen(exampleIndex)}
                          >
                            Change input and run
                          </Button>
                        )
                      ) : null}
                    </>
                  )}
                </div>
              )
            })}
          </div>

          {spec && (testCasesResult.laterStages?.length ?? 0) > 0 ? (
            <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
              {testCasesResult.laterStages?.map((stage) => (
                <LaterStageCard
                  key={stage.stageId}
                  spec={spec}
                  stage={stage}
                  disabled={isGeneratingTestCases}
                  onConfirm={() => onGenerateTestCases({ confirmStageIds: [stage.stageId] })}
                  onSubmitInputs={(values) =>
                    onGenerateTestCases({ stageInputs: { [stage.stageId]: values } })
                  }
                />
              ))}
            </div>
          ) : null}

          <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
            <p className='text-[var(--text-muted)] text-caption'>
              {waiting > 0
                ? `${waiting} test ${waiting === 1 ? 'case still needs' : 'cases still need'} real text, a link, or a file.`
                : (uiBlockedCopy ??
                  'Test cases and I/O files are saved. Ready to generate the UI for your agent.')}
              {testCasesResult?.repair?.attempted && testCasesResult.repair.leftoverFailures > 0
                ? ` Repair stopped with ${testCasesResult.repair.leftoverFailures} failing ${
                    testCasesResult.repair.leftoverFailures === 1 ? 'case' : 'cases'
                  }.`
                : ''}
              {testCasesResult?.repair?.skippedReason
                ? ` ${testCasesResult.repair.skippedReason}`
                : ''}
              {testCasesResult?.repair?.abortedReason
                ? ` ${testCasesResult.repair.abortedReason}`
                : ''}
            </p>
            <Button
              variant='primary'
              disabled={uiBlocked || isGeneratingTestCases}
              onClick={onGenerateUi}
              className='shrink-0 gap-1.5'
            >
              <Sparkles className='size-[14px]' />
              Generate UI
            </Button>
          </div>
        </div>
      ) : !workflowId || !deploySucceeded ? (
        <div className='flex flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-center'>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            Create and deploy a workflow before generating test cases.
          </p>
        </div>
      ) : isLoadingExisting ? (
        <div className='flex items-center justify-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 px-6 py-16 text-[var(--text-muted)] text-small'>
          <Loader className='size-4 animate-spin' />
          <span>Loading saved test cases...</span>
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
          laterStages={testCasesResult?.laterStages}
          stageInputs={testCasesResult?.stageInputs}
        />
      ) : null}
    </div>
  )
}
