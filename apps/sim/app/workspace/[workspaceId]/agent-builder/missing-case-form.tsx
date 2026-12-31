'use client'

import { useState } from 'react'
import { Button, ChipModalField } from '@sim/emcn'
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

interface MissingCaseFormProps {
  workspaceId: string
  agentId: string
  spec: AgentSpec
  specRevision: number
  exampleIndex: number
  inputFolderId: string | null
  missingInputs: string[]
  disabled: boolean
  onPendingChange: (pending: boolean) => void
}

function visibleInputs(spec: AgentSpec, missingInputs: string[]): AgentSpecInput[] {
  const missing = new Set(missingInputs)
  return editableInputs(spec).filter((input) => missing.has(input.key))
}

/** Collects only the missing real values, then saves the full example and re-runs that case. */
export function MissingCaseForm({
  workspaceId,
  agentId,
  spec,
  specRevision,
  exampleIndex,
  inputFolderId,
  missingInputs,
  disabled,
  onPendingChange,
}: MissingCaseFormProps) {
  const updateTestCase = useUpdateAgentBuilderTestCase()
  const uploadFile = useUploadWorkspaceFile()
  const seeded = seedExampleDraft(spec, exampleIndex, missingInputs)
  const [texts, setTexts] = useState<Record<string, string>>(seeded.texts)
  const [files, setFiles] = useState<Record<string, TestFileReference[]>>(seeded.files)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [general, setGeneral] = useState<string | null>(null)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const inputs = visibleInputs(spec, missingInputs)
  const pair = new Set(sourcePairKeys(spec))
  const busy = disabled || updateTestCase.isPending || uploadingKey !== null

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
    const read = readValues(spec, editableInputs(spec), texts, files)
    const nextErrors: FieldErrors = 'errors' in read ? { ...read.errors } : {}
    if (!seeded.expectation.trim()) {
      setGeneral('Describe what a good result looks like')
      return
    }
    if (Object.values(nextErrors).some(Boolean) || !('values' in read)) {
      setErrors(nextErrors)
      const hidden = Object.entries(nextErrors).find(
        ([key, message]) => Boolean(message) && !missingInputs.includes(key)
      )
      if (hidden?.[1]) setGeneral(hidden[1])
      return
    }
    onPendingChange(true)
    try {
      const response = await updateTestCase.mutateAsync({
        workspaceId,
        agentId,
        exampleIndex,
        input: read.values,
        expectation: seeded.expectation.trim(),
        expectedRevision: specRevision,
      })
      if (response.linkIssues.length > 0) {
        setErrors(
          Object.fromEntries(response.linkIssues.map((issue) => [issue.field, issue.message]))
        )
      }
    } catch (error) {
      setGeneral(getErrorMessage(error, 'Failed to run the test case'))
    } finally {
      onPendingChange(false)
    }
  }

  return (
    <div className='flex flex-col gap-3'>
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
              disabled={busy}
            />
          )
        }
        if (input.type === 'object' || input.type === 'array' || kind === 'verbatim') {
          return (
            <ChipModalField
              key={input.key}
              type='textarea'
              title={input.label}
              required={input.required && !pair.has(input.key)}
              rows={kind === 'verbatim' ? 5 : 4}
              placeholder={kind === 'verbatim' ? 'Paste the text or a link' : undefined}
              value={texts[input.key] ?? ''}
              onChange={(value) => {
                setTexts((prev) => ({ ...prev, [input.key]: value }))
                clearError(input.key)
              }}
              error={errors[input.key]}
              disabled={busy}
            />
          )
        }
        return (
          <ChipModalField
            key={input.key}
            type='input'
            title={input.label}
            required={input.required && !pair.has(input.key)}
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
            disabled={busy}
          />
        )
      })}
      {general ? <p className='text-[var(--text-error)] text-caption'>{general}</p> : null}
      <Button
        variant='primary'
        size='sm'
        className='self-start'
        disabled={busy}
        onClick={() => void handleSave()}
      >
        {updateTestCase.isPending ? 'Checking links and running...' : 'Run this case'}
      </Button>
    </div>
  )
}
