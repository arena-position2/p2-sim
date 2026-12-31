'use client'

import { useState } from 'react'
import {
  ChipModal,
  ChipModalBody,
  ChipModalError,
  ChipModalField,
  ChipModalFooter,
  ChipModalHeader,
} from '@sim/emcn'
import { getErrorMessage } from '@sim/utils/errors'
import type { AgentSpec, AgentSpecInput } from '@/lib/agent-builder/spec'
import {
  MAX_TEST_FILE_BYTES,
  MAX_TEST_FILES,
  realValueKind,
  sourcePairKeys,
  type TestFileReference,
} from '@/lib/agent-builder/test-inputs'
import {
  BOOLEAN_OPTIONS,
  editableInputs,
  type FieldErrors,
  readValues,
  seedExampleDraft,
} from '@/app/workspace/[workspaceId]/agent-builder/example-fields'
import { useUpdateAgentBuilderTestCase } from '@/hooks/queries/agent-builder'
import { useUploadWorkspaceFile } from '@/hooks/queries/workspace-files'

interface TestCaseEditModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  agentId: string
  spec: AgentSpec
  specRevision: number
  exampleIndex: number
  /** Folder in workspace Files for files the user gives test cases. */
  inputFolderId: string | null
  /** Inputs the last run could not fill; their fields are marked as needed. */
  missingInputs: string[]
  laterStages?: Array<{
    stageId: string
    title: string
    status?: 'ran' | 'needs-input' | 'needs-confirm'
    missingInputs?: string[]
  }>
  stageInputs?: Record<string, Record<string, unknown>>
}

/** Edits one test example. Saving re-runs only that case; a link that does not answer is shown on its field. */
export function TestCaseEditModal({
  open,
  onOpenChange,
  workspaceId,
  agentId,
  spec,
  specRevision,
  exampleIndex,
  inputFolderId,
  missingInputs,
  laterStages = [],
  stageInputs = {},
}: TestCaseEditModalProps) {
  const updateTestCase = useUpdateAgentBuilderTestCase()
  const uploadFile = useUploadWorkspaceFile()
  const inputs = editableInputs(spec)

  const [texts, setTexts] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<Record<string, TestFileReference[]>>({})
  const [expectation, setExpectation] = useState('')
  const [stageTexts, setStageTexts] = useState<Record<string, Record<string, string>>>({})
  const [errors, setErrors] = useState<FieldErrors>({})
  const [general, setGeneral] = useState<string | null>(null)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [prevOpen, setPrevOpen] = useState(false)

  if (open && !prevOpen) {
    const seeded = seedExampleDraft(spec, exampleIndex, missingInputs)
    setTexts(seeded.texts)
    setFiles(seeded.files)
    setExpectation(seeded.expectation)
    const nextStageTexts: Record<string, Record<string, string>> = {}
    for (const stage of laterStages) {
      if (stage.status !== 'needs-input') continue
      nextStageTexts[stage.stageId] = Object.fromEntries(
        (stage.missingInputs ?? []).map((key) => [
          key,
          typeof stageInputs[stage.stageId]?.[key] === 'string'
            ? String(stageInputs[stage.stageId]?.[key])
            : '',
        ])
      )
    }
    setStageTexts(nextStageTexts)
    setErrors({})
    setGeneral(null)
  }
  if (open !== prevOpen) setPrevOpen(open)

  const saving = updateTestCase.isPending
  const busy = saving || uploadingKey !== null

  const clearError = (key: string) => {
    if (errors[key] || general) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
      setGeneral(null)
    }
  }

  const handleFiles = async (key: string, picked: File[]) => {
    clearError(key)
    const tooLarge = picked.find((file) => file.size > MAX_TEST_FILE_BYTES)
    if (tooLarge) {
      setErrors((prev) => ({ ...prev, [key]: `"${tooLarge.name}" is larger than 10 MB` }))
      return
    }
    setUploadingKey(key)
    try {
      const uploaded: TestFileReference[] = []
      for (const file of picked.slice(0, MAX_TEST_FILES)) {
        const result = await uploadFile.mutateAsync({
          workspaceId,
          file,
          folderId: inputFolderId,
          skipToast: true,
        })
        uploaded.push({
          fileId: result.file.id,
          name: result.file.name,
          mimeType: result.file.type,
        })
      }
      setFiles((prev) => ({ ...prev, [key]: uploaded }))
    } catch (error) {
      setErrors((prev) => ({ ...prev, [key]: getErrorMessage(error, 'Upload failed') }))
    } finally {
      setUploadingKey(null)
    }
  }

  const handleSave = async () => {
    const read = readValues(spec, inputs, texts, files)
    const nextErrors: FieldErrors = 'errors' in read ? { ...read.errors } : {}
    if (!expectation.trim()) nextErrors.expectation = 'Describe what a good result looks like'
    if (Object.values(nextErrors).some(Boolean) || !('values' in read)) {
      setErrors(nextErrors)
      return
    }
    try {
      const nextStageInputs = Object.fromEntries(
        Object.entries(stageTexts).map(([stageId, values]) => [
          stageId,
          Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])),
        ])
      )
      const response = await updateTestCase.mutateAsync({
        workspaceId,
        agentId,
        exampleIndex,
        input: read.values,
        expectation: expectation.trim(),
        expectedRevision: specRevision,
        ...(Object.keys(nextStageInputs).length > 0 ? { stageInputs: nextStageInputs } : {}),
      })
      if (response.linkIssues.length > 0) {
        setErrors(
          Object.fromEntries(response.linkIssues.map((issue) => [issue.field, issue.message]))
        )
        return
      }
      onOpenChange(false)
    } catch (error) {
      setGeneral(getErrorMessage(error, 'Failed to save the test case'))
    }
  }

  const neededHint = (input: AgentSpecInput) =>
    missingInputs.includes(input.key) ? 'Needed to run this case' : input.description

  return (
    <ChipModal
      open={open}
      onOpenChange={onOpenChange}
      srTitle={`Edit example ${exampleIndex + 1}`}
      size='lg'
      dismissDisabled={busy}
    >
      <ChipModalHeader onClose={() => onOpenChange(false)}>
        Edit example {exampleIndex + 1}
      </ChipModalHeader>
      <ChipModalBody>
        {inputs.map((input) => {
          const kind = realValueKind(input, spec)
          if (input.type === 'files') {
            const chosen = files[input.key] ?? []
            return (
              <ChipModalField
                key={input.key}
                type='file'
                title={input.label}
                required={input.required}
                multiple
                loading={uploadingKey === input.key}
                label={
                  uploadingKey === input.key
                    ? 'Uploading...'
                    : chosen.length > 0
                      ? `${chosen.map((file) => file.name).join(', ')} — click or drop to replace`
                      : undefined
                }
                description='Up to 5 files, 10 MB each. Saved to workspace Files.'
                onChange={(picked) => void handleFiles(input.key, picked)}
                error={errors[input.key]}
                hint={neededHint(input)}
                disabled={busy}
              />
            )
          }
          if (input.type === 'boolean') {
            return (
              <ChipModalField
                key={input.key}
                type='dropdown'
                title={input.label}
                required={input.required}
                value={texts[input.key] || undefined}
                options={BOOLEAN_OPTIONS}
                onChange={(value) => {
                  setTexts((prev) => ({ ...prev, [input.key]: value }))
                  clearError(input.key)
                }}
                error={errors[input.key]}
                hint={neededHint(input)}
                disabled={busy}
              />
            )
          }
          if (input.type === 'object' || input.type === 'array') {
            return (
              <ChipModalField
                key={input.key}
                type='textarea'
                title={input.label}
                required={input.required}
                mono
                rows={4}
                value={texts[input.key] ?? ''}
                onChange={(value) => {
                  setTexts((prev) => ({ ...prev, [input.key]: value }))
                  clearError(input.key)
                }}
                error={errors[input.key]}
                hint={neededHint(input)}
                disabled={busy}
              />
            )
          }
          if (kind === 'verbatim') {
            return (
              <ChipModalField
                key={input.key}
                type='textarea'
                title={input.label}
                required={input.required && !sourcePairKeys(spec).includes(input.key)}
                rows={5}
                placeholder='Paste the text or a link'
                value={texts[input.key] ?? ''}
                onChange={(value) => {
                  setTexts((prev) => ({ ...prev, [input.key]: value }))
                  clearError(input.key)
                }}
                error={errors[input.key]}
                hint={neededHint(input) ?? 'The test runs this text, or opens the link.'}
                disabled={busy}
              />
            )
          }
          return (
            <ChipModalField
              key={input.key}
              type='input'
              title={input.label}
              required={input.required && !sourcePairKeys(spec).includes(input.key)}
              inputType={kind === 'url' ? 'url' : 'text'}
              inputMode={input.type === 'number' ? 'decimal' : undefined}
              placeholder={kind === 'url' ? 'https://' : undefined}
              value={texts[input.key] ?? ''}
              onChange={(value) => {
                setTexts((prev) => ({ ...prev, [input.key]: value }))
                clearError(input.key)
              }}
              submitOnEnter={false}
              error={errors[input.key]}
              hint={neededHint(input)}
              disabled={busy}
            />
          )
        })}
        {laterStages
          .filter((stage) => stage.status === 'needs-input')
          .flatMap((stage) =>
            (stage.missingInputs ?? []).map((key) => {
              const input = spec.stages
                ?.find((item) => item.id === stage.stageId)
                ?.inputs.find((item) => item.key === key)
              return (
                <ChipModalField
                  key={`${stage.stageId}:${key}`}
                  type='input'
                  title={`${stage.title}: ${input?.label ?? key}`}
                  required
                  value={stageTexts[stage.stageId]?.[key] ?? ''}
                  onChange={(value) => {
                    setStageTexts((prev) => ({
                      ...prev,
                      [stage.stageId]: { ...(prev[stage.stageId] ?? {}), [key]: value },
                    }))
                    clearError(`${stage.stageId}:${key}`)
                  }}
                  submitOnEnter={false}
                  error={errors[`${stage.stageId}:${key}`]}
                  disabled={busy}
                />
              )
            })
          )}
        <ChipModalField
          type='textarea'
          title='Expected result'
          required
          rows={3}
          value={expectation}
          onChange={(value) => {
            setExpectation(value)
            clearError('expectation')
          }}
          error={errors.expectation}
          hint='The run passes when its output meets this.'
          disabled={busy}
        />
        <ChipModalError>{general}</ChipModalError>
      </ChipModalBody>
      <ChipModalFooter
        onCancel={() => onOpenChange(false)}
        primaryAction={{
          label: saving ? 'Checking links and running...' : 'Save and run',
          onClick: () => void handleSave(),
          disabled: busy,
        }}
      />
    </ChipModal>
  )
}
