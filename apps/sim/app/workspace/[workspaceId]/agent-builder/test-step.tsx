'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, ChipInput, ChipTextarea, Loader, Switch } from '@sim/emcn'
import { Check, Download, Sparkles } from '@sim/emcn/icons'
import { type AgentBuilderStaleStep, staleStepMessage } from '@/lib/agent-builder/stale-step'
import {
  caseFailedUnexpectedly,
  isUsableTestLink,
  readCaseInputFields,
} from '@/lib/agent-builder/test-cases'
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
    lockedInputs?: string[]
  }>
  startFields?: AgentBuilderStartField[]
}

export interface AgentBuilderStartField {
  name: string
  type: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'file[]'
  description: string
  required?: boolean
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

function parsePayload(text: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

function draftValue(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}

function caseFieldNames(
  tc: AgentBuilderTestCasesResult['testCases'][number],
  added: string[] = [],
  startFields: AgentBuilderStartField[] = []
): string[] {
  const names = Object.keys(readCaseInputFields(parsePayload(tc.inputPayload)))
  for (const field of startFields) {
    if (!names.includes(field.name)) names.push(field.name)
  }
  for (const item of tc.missingInputs ?? []) {
    const name = readMissingInput(item).name
    if (!names.includes(name)) names.push(name)
  }
  for (const name of added) {
    if (name && !names.includes(name)) names.push(name)
  }
  return names
}

function startField(
  startFields: AgentBuilderStartField[],
  name: string
): AgentBuilderStartField | undefined {
  return startFields.find((field) => field.name === name)
}

function fieldKind(
  tc: AgentBuilderTestCasesResult['testCases'][number],
  name: string,
  startFields: AgentBuilderStartField[] = []
): 'url' | 'files' | null {
  const field = startField(startFields, name)
  if (field?.type === 'file[]') return 'files'
  const missing = (tc.missingInputs ?? [])
    .map(readMissingInput)
    .find((entry) => entry.name === name)
  if (missing?.kind) return missing.kind
  if (field) {
    const named = `${field.name} ${field.description}`
    if (/\b(url|urls|link|links|href|website)\b/i.test(named)) return 'url'
    return null
  }
  if (/\b(file|files|attachment|document)\b/i.test(name)) return 'files'
  if (/\b(url|urls|link|links|href|website)\b/i.test(name)) return 'url'
  return null
}

function seedDrafts(
  result: AgentBuilderTestCasesResult,
  addedFields: Record<number, string[]> = {}
): Record<string, string> {
  const drafts: Record<string, string> = {}
  const startFields = result.startFields ?? []
  for (const tc of result.testCases) {
    const fields = readCaseInputFields(parsePayload(tc.inputPayload))
    for (const name of caseFieldNames(tc, addedFields[tc.index], startFields)) {
      drafts[`${tc.index}:${name}`] = draftValue(fields[name])
    }
  }
  return drafts
}

function testCasesResultKey(result: AgentBuilderTestCasesResult): string {
  return result.testCases
    .map((tc) =>
      [
        tc.index,
        tc.status ?? '',
        tc.statusCode,
        tc.inputPayload,
        (tc.lockedInputs ?? []).join(','),
      ].join(':')
    )
    .join('|')
}

function caseShowsInputs(
  tc: AgentBuilderTestCasesResult['testCases'][number],
  editing: boolean
): boolean {
  return tc.status === 'needs-input' || caseFailedUnexpectedly(tc) || editing
}

function currentFileLabel(value: string): string {
  if (!value) return ''
  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed)) {
      return parsed
        .flatMap((item) =>
          item && typeof item === 'object' && 'name' in item && typeof item.name === 'string'
            ? [item.name]
            : []
        )
        .join(', ')
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      'name' in parsed &&
      typeof parsed.name === 'string'
    ) {
      return parsed.name
    }
  } catch {
    return value
  }
  return value
}

async function uploadTestFiles(workspaceId: string, files: File[]) {
  const uploaded = []
  for (const file of files) {
    const next = await uploadWorkspaceFileSession({ workspaceId, file })
    uploaded.push({
      id: next.id,
      name: next.name,
      size: next.size,
      type: next.type,
      url: `/api/files/serve/${encodeURIComponent(next.key)}?context=workspace`,
      key: next.key,
      context: 'workspace',
    })
  }
  return uploaded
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
  const autoStartedForWorkflowRef = useRef<string | null>(null)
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
        <TestCasesResultPanel
          key={testCasesResultKey(testCasesResult)}
          workspaceId={workspaceId}
          busy={busy}
          isFillingTestCases={isFillingTestCases}
          testCasesResult={testCasesResult}
          onFillTestCases={onFillTestCases}
          onGenerateUi={onGenerateUi}
          onDownload={downloadFile}
        />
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

function TestCasesResultPanel({
  workspaceId,
  busy,
  isFillingTestCases,
  testCasesResult,
  onFillTestCases,
  onGenerateUi,
  onDownload,
}: {
  workspaceId: string
  busy: boolean
  isFillingTestCases: boolean
  testCasesResult: AgentBuilderTestCasesResult
  onFillTestCases?: (fills: Array<{ index: number; values: Record<string, unknown> }>) => void
  onGenerateUi: () => void
  onDownload: (content: string, fileName: string, mimeType: string) => void
}) {
  const [drafts, setDrafts] = useState(() => seedDrafts(testCasesResult))
  const [pickedFiles, setPickedFiles] = useState<Record<string, File[]>>({})
  const [editingIndexes, setEditingIndexes] = useState<number[]>([])
  const [addedFields, setAddedFields] = useState<Record<number, string[]>>({})
  const [newFieldNames, setNewFieldNames] = useState<Record<number, string>>({})
  const [fillError, setFillError] = useState<string | null>(null)
  const waitingCases = testCasesResult.testCases.filter((tc) => tc.status === 'needs-input')
  const startFields = testCasesResult.startFields ?? []
  const seededDrafts = seedDrafts(testCasesResult, addedFields)
  const dirtyCases = testCasesResult.testCases.filter((tc) =>
    caseFieldNames(tc, addedFields[tc.index], startFields).some((name) => {
      const draftKey = `${tc.index}:${name}`
      return (
        (drafts[draftKey] ?? '') !== (seededDrafts[draftKey] ?? '') ||
        Boolean(pickedFiles[draftKey]?.length)
      )
    })
  )
  const canGenerateUi = waitingCases.length === 0 && dirtyCases.length === 0

  const collectCaseValues = async (
    tc: AgentBuilderTestCasesResult['testCases'][number]
  ): Promise<Record<string, unknown> | null> => {
    const values: Record<string, unknown> = {}
    const required = new Set((tc.missingInputs ?? []).map((item) => readMissingInput(item).name))
    const showInputs = caseShowsInputs(tc, editingIndexes.includes(tc.index))
    if (!showInputs) return values
    for (const name of caseFieldNames(tc, addedFields[tc.index], startFields)) {
      const kind = fieldKind(tc, name, startFields)
      const type = startField(startFields, name)?.type ?? 'string'
      const draftKey = `${tc.index}:${name}`
      const typed = drafts[draftKey]?.trim() ?? ''
      const files = pickedFiles[draftKey] ?? []
      if (files.length > 0) {
        values[name] = await uploadTestFiles(workspaceId, files)
        continue
      }
      if (required.has(name) && !typed && type !== 'boolean') {
        setFillError(`Enter ${name} for test case ${tc.index}.`)
        return null
      }
      if (kind === 'url' && typed && !isUsableTestLink(typed)) {
        setFillError(`Enter a real http or https link for ${name} on test case ${tc.index}.`)
        return null
      }
      if ((type === 'object' || type === 'array' || type === 'file[]') && typed) {
        try {
          JSON.parse(typed)
        } catch {
          setFillError(`Enter valid JSON for ${name} on test case ${tc.index}.`)
          return null
        }
      }
      if (typed !== (seededDrafts[draftKey] ?? '') || required.has(name)) {
        if (type === 'boolean') values[name] = typed === 'true'
        else if (type === 'number' && typed) {
          const parsed = Number(typed)
          values[name] = Number.isFinite(parsed) ? parsed : typed
        } else if ((type === 'object' || type === 'array' || type === 'file[]') && typed) {
          values[name] = JSON.parse(typed) as unknown
        } else values[name] = typed
      }
    }
    return values
  }

  const runCases = async (cases: AgentBuilderTestCasesResult['testCases']) => {
    if (!onFillTestCases || cases.length === 0) return
    setFillError(null)
    const fills: Array<{ index: number; values: Record<string, unknown> }> = []
    try {
      for (const tc of cases) {
        const values = await collectCaseValues(tc)
        if (!values) return
        fills.push({ index: tc.index, values })
      }
      onFillTestCases(fills)
    } catch (error) {
      setFillError(error instanceof Error ? error.message : 'Could not save the test inputs.')
    }
  }

  const addField = (index: number) => {
    const name = newFieldNames[index]?.trim() ?? ''
    if (!name) return
    setAddedFields((current) => {
      const existing = current[index] ?? []
      if (existing.includes(name)) return current
      return { ...current, [index]: [...existing, name] }
    })
    setDrafts((current) => ({ ...current, [`${index}:${name}`]: current[`${index}:${name}`] ?? '' }))
    setNewFieldNames((current) => ({ ...current, [index]: '' }))
    setEditingIndexes((current) => (current.includes(index) ? current : [...current, index]))
  }

  return (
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
            onDownload(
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
                {tc.status === 'needs-input'
                  ? 'Needs input'
                  : caseFailedUnexpectedly(tc)
                    ? 'Failed'
                    : `HTTP ${tc.statusCode}`}
              </span>
            </div>

            {caseShowsInputs(tc, editingIndexes.includes(tc.index)) ? (
              <div className='flex flex-col gap-2'>
                {caseFieldNames(tc, addedFields[tc.index], startFields).map((name) => {
                  const kind = fieldKind(tc, name, startFields)
                  const type = startField(startFields, name)?.type ?? 'string'
                  const draftKey = `${tc.index}:${name}`
                  return (
                    <div
                      key={name}
                      className='flex flex-col gap-1 font-medium text-[var(--text-primary)] text-caption'
                    >
                      <span>{name}</span>
                      {kind === 'files' ? (
                        <>
                          {currentFileLabel(drafts[draftKey] ?? '') ? (
                            <span className='font-normal text-[var(--text-muted)]'>
                              {currentFileLabel(drafts[draftKey] ?? '')}
                            </span>
                          ) : null}
                          <input
                            type='file'
                            multiple
                            disabled={busy}
                            className='text-[var(--text-primary)] text-caption'
                            onChange={(event) => {
                              const files = Array.from(event.target.files ?? [])
                              setPickedFiles((current) => {
                                if (files.length === 0) {
                                  const next = { ...current }
                                  delete next[draftKey]
                                  return next
                                }
                                return { ...current, [draftKey]: files }
                              })
                            }}
                          />
                        </>
                      ) : type === 'boolean' ? (
                        <Switch
                          checked={(drafts[draftKey] ?? '') === 'true'}
                          disabled={busy}
                          onCheckedChange={(checked) =>
                            setDrafts((current) => ({
                              ...current,
                              [draftKey]: checked ? 'true' : 'false',
                            }))
                          }
                        />
                      ) : type === 'object' || type === 'array' ? (
                        <ChipTextarea
                          rows={4}
                          value={drafts[draftKey] ?? ''}
                          disabled={busy}
                          placeholder={type === 'array' ? '[]' : '{}'}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [draftKey]: event.target.value,
                            }))
                          }
                        />
                      ) : (
                        <ChipInput
                          type={type === 'number' ? 'number' : 'text'}
                          value={drafts[draftKey] ?? ''}
                          disabled={busy}
                          onChange={(event) =>
                            setDrafts((current) => ({
                              ...current,
                              [draftKey]: event.target.value,
                            }))
                          }
                        />
                      )}
                    </div>
                  )
                })}
                <div className='flex items-center gap-2'>
                  <ChipInput
                    value={newFieldNames[tc.index] ?? ''}
                    disabled={busy}
                    placeholder='Field name'
                    onChange={(event) =>
                      setNewFieldNames((current) => ({
                        ...current,
                        [tc.index]: event.target.value,
                      }))
                    }
                    className='min-w-0 flex-1'
                  />
                  <Button
                    variant='outline'
                    size='sm'
                    disabled={busy}
                    onClick={() => addField(tc.index)}
                    className='shrink-0'
                  >
                    Add input
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant='outline'
                size='sm'
                disabled={busy}
                onClick={() =>
                  setEditingIndexes((current) =>
                    current.includes(tc.index) ? current : [...current, tc.index]
                  )
                }
                className='self-start'
              >
                Edit inputs
              </Button>
            )}

            <Button
              variant='outline'
              size='sm'
              disabled={busy}
              onClick={() => void runCases([tc])}
              className='self-start'
            >
              Run
            </Button>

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
            ? 'Enter the missing values, then run that case.'
            : dirtyCases.length > 0
              ? 'Run the edited cases.'
              : 'Test cases and I/O files are saved. Ready to generate the UI for your agent.'}
        </p>
        {canGenerateUi ? (
          <Button variant='primary' onClick={onGenerateUi} className='shrink-0 gap-1.5'>
            <Sparkles className='size-[14px]' />
            Generate UI
          </Button>
        ) : (
          <Button
            variant='primary'
            disabled={busy}
            onClick={() =>
              void runCases(
                testCasesResult.testCases.filter(
                  (tc) =>
                    tc.status === 'needs-input' ||
                    dirtyCases.some((dirty) => dirty.index === tc.index)
                )
              )
            }
            className='shrink-0'
          >
            {isFillingTestCases ? 'Running Test Cases...' : 'Run Test Cases'}
          </Button>
        )}
      </div>
    </div>
  )
}
