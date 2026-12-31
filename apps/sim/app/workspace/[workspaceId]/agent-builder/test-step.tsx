'use client'

import { useState } from 'react'
import { Button, ChipInput, ChipTextarea, cn, Loader } from '@sim/emcn'
import { Download, Pencil, Sparkles } from '@sim/emcn/icons'
import { getErrorMessage } from '@sim/utils/errors'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import {
  failedLaterStages,
  skipsTestRepair,
  testsBlockUi,
  uiBlockedReason,
  unjudgedTestCases,
  waitingLaterStages,
  waitingTestCases,
} from '@/lib/agent-builder/test-gate'
import type {
  AgentBuilderLaterStage,
  AgentBuilderTestCase,
  AgentBuilderTestCasesResult,
} from '@/lib/api/contracts/agent-builder'
import { AgentHighlightsModal } from '@/app/workspace/[workspaceId]/agent-builder/agent-highlights-modal'
import {
  exampleInputSummary,
  specCoversTestCases,
} from '@/app/workspace/[workspaceId]/agent-builder/example-fields'
import { MissingCaseForm } from '@/app/workspace/[workspaceId]/agent-builder/missing-case-form'
import { TestCaseEditModal } from '@/app/workspace/[workspaceId]/agent-builder/test-case-edit-modal'
import { useUpdateAgentBuilderTestCase } from '@/hooks/queries/agent-builder'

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
  specRefreshing?: boolean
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
  onOpenWorkflow?: (workflowId: string) => void
}

const HIDDEN_CASE_FIELDS = new Set(['input', 'conversationId', 'files'])
const OUTPUT_EXCERPT_MAX = 280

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

function outputExcerpt(body: string): string {
  const trimmed = body.trim()
  if (!trimmed) return '(empty response body)'
  return trimmed.length > OUTPUT_EXCERPT_MAX ? `${trimmed.slice(0, OUTPUT_EXCERPT_MAX)}…` : trimmed
}

function caseFailed(tc: AgentBuilderTestCase): boolean {
  if (tc.status === 'needs-input') return false
  if (tc.verdict === 'fail') return true
  if (tc.verdict === 'pass' || tc.verdict === 'not-judged') return false
  return tc.statusCode < 200 || tc.statusCode >= 300
}

function stageFailed(stage: AgentBuilderLaterStage): boolean {
  if (stage.status === 'needs-input' || stage.status === 'needs-confirm') return false
  if (stage.verdict === 'fail') return true
  if (stage.verdict === 'pass' || stage.verdict === 'not-judged') return false
  return stage.statusCode < 200 || stage.statusCode >= 300
}

function caseNextStep(tc: AgentBuilderTestCase, spec: AgentSpec | null): string | null {
  if (tc.status === 'needs-input') {
    return 'Give the missing real value on this card, then run this case.'
  }
  if (tc.verdict === 'not-judged') return 'Grading did not finish. Run all again.'
  if (!caseFailed(tc)) return null
  if (tc.failureKind === 'expectation') {
    return 'The output did not meet the expectation. Edit the input or expectation if the case is wrong. If the case is right, run all again after a workflow or spec fix.'
  }
  if (tc.failureKind === 'http' || tc.failureKind === 'schema') {
    if (skipsTestRepair(spec)) {
      return 'Records skip automatic repair. Fix the agent, then run all again or open the workflow.'
    }
    return 'The run or output shape failed. If it is still failing, run all again or open the workflow.'
  }
  return 'Run all again, or open the workflow.'
}

function stageNextStep(stage: AgentBuilderLaterStage): string | null {
  if (stage.status === 'needs-input') {
    return 'Give the missing real value, then run this stage.'
  }
  if (stage.status === 'needs-confirm') {
    return 'Confirm this stage, then run it.'
  }
  if (stage.verdict === 'not-judged') return 'Grading did not finish. Run all again.'
  if (!stageFailed(stage)) return null
  return 'Run all again, or open the workflow.'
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

function CaseDetails({
  inputPayload,
  outputBody,
  inputFilePath,
  outputFilePath,
  statusCode,
}: {
  inputPayload: string
  outputBody: string
  inputFilePath: string
  outputFilePath: string
  statusCode: number
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className='flex flex-col gap-2'>
      <Button
        variant='outline'
        size='sm'
        className='self-start'
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? 'Hide details' : 'Details'}
      </Button>
      {open ? (
        <>
          {inputFilePath ? (
            <span className='text-[var(--text-muted)] text-caption'>
              Input: <code className='text-[var(--text-primary)]'>{inputFilePath}</code>
            </span>
          ) : null}
          <pre className='max-h-40 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
            {inputPayload}
          </pre>
          <span className='font-medium text-[var(--text-secondary)] text-caption'>
            API response (HTTP {statusCode})
          </span>
          {outputFilePath ? (
            <span className='text-[var(--text-muted)] text-caption'>
              Saved: <code className='text-[var(--text-primary)]'>{outputFilePath}</code>
            </span>
          ) : null}
          <pre className='max-h-96 min-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-[var(--text-primary)] text-caption'>
            {outputBody.trim() ? outputBody : '(empty response body)'}
          </pre>
        </>
      ) : null}
    </div>
  )
}

function LaterStageCard({
  spec,
  stage,
  disabled,
  fallbackWorkflowId,
  onConfirm,
  onSubmitInputs,
  onOpenWorkflow,
}: {
  spec: AgentSpec
  stage: AgentBuilderLaterStage
  disabled: boolean
  fallbackWorkflowId: string | null
  onConfirm: () => void
  onSubmitInputs: (values: Record<string, unknown>) => void
  onOpenWorkflow?: (workflowId: string) => void
}) {
  const stageSpec = spec.stages?.find((item) => item.id === stage.stageId)
  const missing = stage.missingInputs ?? []
  const [texts, setTexts] = useState<Record<string, string>>({})
  const badge = stageBadge(stage)
  const failed = stageFailed(stage)
  const nextStep = stageNextStep(stage)
  const openId = stage.workflowId ?? fallbackWorkflowId
  const inputSummary = exampleInputSummary(spec, innerInput(stage.inputPayload))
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
      {inputSummary ? (
        <p className='text-[var(--text-muted)] text-caption'>{inputSummary}</p>
      ) : null}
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
      {failed ? (
        <p className='whitespace-pre-wrap break-all text-[var(--text-primary)] text-caption'>
          {outputExcerpt(stage.outputBody)}
        </p>
      ) : null}
      {nextStep ? <p className='text-[var(--text-muted)] text-caption'>{nextStep}</p> : null}
      {failed && openId && onOpenWorkflow ? (
        <Button
          variant='outline'
          size='sm'
          className='self-start'
          disabled={disabled}
          onClick={() => onOpenWorkflow(openId)}
        >
          Open workflow
        </Button>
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
      ) : null}
      {stage.status === 'ran' || (!stage.status && stage.outputBody) ? (
        <CaseDetails
          inputPayload={stage.inputPayload}
          outputBody={stage.outputBody}
          inputFilePath={stage.inputFilePath}
          outputFilePath={stage.outputFilePath}
          statusCode={stage.statusCode}
        />
      ) : null}
    </div>
  )
}

function resultCounts(result: AgentBuilderTestCasesResult): string {
  const cases = result.testCases
  const stages = result.laterStages ?? []
  const pass = cases.filter((tc) => tc.verdict === 'pass').length
  const fail = cases.filter((tc) => caseFailed(tc)).length
  const waiting = waitingTestCases(cases).length
  const unjudged = unjudgedTestCases(cases).length
  const stageWaiting = waitingLaterStages(stages).filter(
    (stage) => stage.status === 'needs-input'
  ).length
  const stageConfirm = waitingLaterStages(stages).filter(
    (stage) => stage.status === 'needs-confirm'
  ).length
  const stageFail = failedLaterStages(stages).length
  const parts = [
    `${pass} pass`,
    `${fail} fail`,
    `${waiting} waiting`,
    `${unjudged} grading unfinished`,
  ]
  if (stages.length > 0) {
    parts.push(`${stageWaiting} stage waiting`)
    parts.push(`${stageConfirm} stage confirm`)
    parts.push(`${stageFail} stage fail`)
  }
  return parts.join(' · ')
}

export function TestStep({
  workspaceId,
  agentId,
  agentName,
  workflowId,
  deploySucceeded,
  spec,
  specRevision,
  specRefreshing = false,
  isLoadingExisting = false,
  isGeneratingTestCases,
  testCasesError,
  testCasesResult,
  staleFromStep = null,
  onResolveStale,
  onGenerateTestCases,
  onGenerateUi,
  onOpenWorkflow,
}: TestStepProps) {
  const [editing, setEditing] = useState<{ exampleIndex: number; missing: string[] } | null>(null)
  const [legacyOpen, setLegacyOpen] = useState<number | null>(null)
  const [highlightsOpen, setHighlightsOpen] = useState(false)
  const [caseSavePending, setCaseSavePending] = useState(false)
  const canEdit = spec !== null && specRevision !== null
  const specCovers = specCoversTestCases(
    spec,
    (testCasesResult?.testCases ?? []).map((tc) => tc.exampleIndex)
  )
  const specReady = specCovers && specRevision !== null && !specRefreshing
  const suiteBusy =
    isGeneratingTestCases || caseSavePending || Boolean(editing) || specRefreshing || !specCovers
  const waiting = testCasesResult?.testCases.filter((tc) => tc.status === 'needs-input').length ?? 0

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
          <p className='mt-1.5 text-[var(--text-muted)] text-sm'>Up to 6 cases run.</p>
        </div>

        <Button
          variant='primary'
          disabled={
            !workflowId ||
            !deploySucceeded ||
            blockedByEarlierStep ||
            isGeneratingTestCases ||
            caseSavePending
          }
          onClick={() => onGenerateTestCases()}
          className='shrink-0 gap-1.5'
        >
          {isGeneratingTestCases ? (
            <>
              <Loader className='size-[14px] animate-spin' />
              Running...
            </>
          ) : (
            <>
              <Sparkles className='size-[14px]' />
              {testCasesResult ? 'Run all again' : 'Run tests'}
            </>
          )}
        </Button>
      </div>

      {isGeneratingTestCases && (
        <div className='flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-5'>
          <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--brand-blue)]'>
            <Loader className='size-4 animate-spin' />
          </div>
          <p className='font-medium text-[var(--text-primary)] text-small'>
            Running the test suite against the deployed API.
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
                Test Case Document ({testCasesResult.testCases.length} sample cases)
              </span>
              <span className='text-[var(--text-muted)] text-caption'>
                Saved to:{' '}
                <strong className='text-[var(--text-primary)]'>
                  Files / {testCasesResult.docFilePath}
                </strong>
              </span>
              <span className='text-[var(--text-muted)] text-caption'>
                {resultCounts(testCasesResult)}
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
              const failed = caseFailed(tc)
              const nextStep = caseNextStep(tc, spec)
              const payloadInput = innerInput(tc.inputPayload)
              const specInput =
                spec && exampleIndex !== undefined ? spec.examples[exampleIndex]?.input : undefined
              const inputSummary = exampleInputSummary(spec, {
                ...(specInput ?? {}),
                ...payloadInput,
              })
              const title = spec ? `Example ${tc.index}` : tc.title
              return (
                <div
                  key={tc.index}
                  className='flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 p-4'
                >
                  <div className='flex items-start justify-between gap-2'>
                    <div className='flex flex-col gap-0.5'>
                      <span className='font-medium text-[var(--text-primary)] text-small'>
                        {spec ? title : `Test Case ${tc.index}: ${tc.title}`}
                      </span>
                      <span className='text-[var(--text-muted)] text-caption'>
                        {tc.description}
                      </span>
                      {inputSummary ? (
                        <span className='text-[var(--text-muted)] text-caption'>
                          {inputSummary}
                        </span>
                      ) : null}
                      {tc.source === 'generated' ? (
                        <span className='text-[var(--text-muted)] text-caption'>
                          Additional generated check. This case still has to pass.
                        </span>
                      ) : spec ? (
                        <span className='text-[var(--text-muted)] text-caption'>
                          Saved example.
                        </span>
                      ) : null}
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
                      {editable ? (
                        <Button
                          variant='outline'
                          size='sm'
                          className='gap-1.5'
                          disabled={suiteBusy}
                          onClick={() =>
                            setEditing({
                              exampleIndex,
                              missing: needsInput ? (tc.missingInputs ?? []) : [],
                            })
                          }
                        >
                          <Pencil className='size-[14px]' />
                          Edit
                        </Button>
                      ) : null}
                    </div>
                  </div>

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
                  {failed ? (
                    <p className='whitespace-pre-wrap break-all text-[var(--text-primary)] text-caption'>
                      {outputExcerpt(tc.outputBody)}
                    </p>
                  ) : null}
                  {nextStep && (needsInput || failed || tc.verdict === 'not-judged') ? (
                    <p className='text-[var(--text-muted)] text-caption'>{nextStep}</p>
                  ) : null}
                  {failed && workflowId && onOpenWorkflow && tc.failureKind !== 'expectation' ? (
                    <Button
                      variant='outline'
                      size='sm'
                      className='self-start'
                      disabled={isGeneratingTestCases}
                      onClick={() => onOpenWorkflow(workflowId)}
                    >
                      Open workflow
                    </Button>
                  ) : null}

                  {needsInput ? (
                    <div className='flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3'>
                      {editable && spec && specRevision !== null && exampleIndex !== undefined ? (
                        <>
                          <p className='text-[var(--text-primary)] text-small'>
                            This case needs a real value for{' '}
                            <strong>{inputLabels(spec, tc.missingInputs ?? [])}</strong> before it
                            can run.
                          </p>
                          {tc.heldReason ? (
                            <p className='text-[var(--text-error)] text-caption'>{tc.heldReason}</p>
                          ) : null}
                          {specCovers ? (
                            <MissingCaseForm
                              key={`${exampleIndex}-${specRevision}-${tc.inputPayload}`}
                              workspaceId={workspaceId}
                              agentId={agentId}
                              spec={spec}
                              specRevision={specRevision}
                              exampleIndex={exampleIndex}
                              inputFolderId={testCasesResult.inputFolderId ?? null}
                              missingInputs={tc.missingInputs ?? []}
                              disabled={suiteBusy || !specReady}
                              onPendingChange={setCaseSavePending}
                            />
                          ) : (
                            <p className='text-[var(--text-muted)] text-caption'>
                              Refreshing the saved examples before this case can run.
                            </p>
                          )}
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
                      <CaseDetails
                        inputPayload={tc.inputPayload}
                        outputBody={tc.outputBody}
                        inputFilePath={tc.inputFilePath}
                        outputFilePath={tc.outputFilePath}
                        statusCode={tc.statusCode}
                      />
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
                  disabled={isGeneratingTestCases || caseSavePending}
                  fallbackWorkflowId={workflowId}
                  onConfirm={() => onGenerateTestCases({ confirmStageIds: [stage.stageId] })}
                  onSubmitInputs={(values) =>
                    onGenerateTestCases({ stageInputs: { [stage.stageId]: values } })
                  }
                  onOpenWorkflow={onOpenWorkflow}
                />
              ))}
            </div>
          ) : null}

          <div className='flex items-center justify-between gap-4 border-[var(--border)] border-t pt-4'>
            <p className='text-[var(--text-muted)] text-caption'>
              {waiting > 0
                ? `${waiting} test ${waiting === 1 ? 'case still needs' : 'cases still need'} real text, a link, or a file.`
                : spec?.class === 'records'
                  ? 'Test cases and I/O files are saved.'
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
            <div className='flex shrink-0 items-center gap-2'>
              {spec ? (
                <Button
                  variant='outline'
                  disabled={isGeneratingTestCases || caseSavePending}
                  onClick={() => setHighlightsOpen(true)}
                >
                  Review agent
                </Button>
              ) : null}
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
      ) : spec && spec.examples.length > 0 ? (
        <div className='flex flex-col gap-3'>
          {spec.examples.map((example, index) => {
            const summary = exampleInputSummary(spec, example.input)
            return (
              <div
                key={index}
                className='flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/50 p-4'
              >
                <span className='font-medium text-[var(--text-primary)] text-small'>
                  Example {index + 1}
                </span>
                <span className='text-[var(--text-muted)] text-caption'>{example.expectation}</span>
                {summary ? (
                  <span className='text-[var(--text-muted)] text-caption'>{summary}</span>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}

      {highlightsOpen && spec && testCasesResult ? (
        <AgentHighlightsModal
          open
          onOpenChange={setHighlightsOpen}
          spec={spec}
          testCasesResult={testCasesResult}
        />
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
