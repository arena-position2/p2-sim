'use client'

import { useState } from 'react'
import { Button, ChipModalField, Loader } from '@sim/emcn'
import { getErrorMessage } from '@sim/utils/errors'
import type { RequirementExample, RequirementInput } from '@/lib/agent-builder/requirements'
import {
  exampleRealValueIssues,
  MAX_TEST_FILE_BYTES,
  MAX_TEST_FILES,
  normalizeExampleInput,
  type RealValueSpec,
  readTestFileReferences,
  realValueInputs,
  realValueKind,
  sourcePairKeys,
  type TestFileReference,
} from '@/lib/agent-builder/test-inputs'
import {
  useGenerateAgentBuilderRequirementExamples,
  useSaveAgentBuilderRequirementExamples,
} from '@/hooks/queries/agent-builder'
import { useUploadWorkspaceFile } from '@/hooks/queries/workspace-files'

interface ClarifyExamplesFormProps {
  workspaceId: string
  agentId: string
  spec: RealValueSpec
  inputs: RequirementInput[]
  savedExamples?: RequirementExample[]
  proposedExamples?: RequirementExample[]
  /** Folder in workspace Files for files the user gives test cases, when Test already created it. */
  inputFolderId?: string | null
  disabled?: boolean
  onSaved: (recap: string, readyForPrd: boolean) => void
}

interface ExampleDraft {
  texts: Record<string, string>
  files: Record<string, TestFileReference[]>
  expectation: string
}

function emptyDraft(inputs: RequirementInput[]): ExampleDraft {
  const texts: Record<string, string> = {}
  for (const input of inputs) {
    if (input.type !== 'files') texts[input.key] = ''
  }
  return { texts, files: {}, expectation: '' }
}

function draftFromSaved(inputs: RequirementInput[], example: RequirementExample): ExampleDraft {
  const draft = emptyDraft(inputs)
  draft.expectation = example.expectation
  for (const input of inputs) {
    const value = example.input[input.key]
    if (input.type === 'files') {
      draft.files[input.key] = readTestFileReferences(value) ?? []
      continue
    }
    if (value === null || value === undefined) continue
    draft.texts[input.key] =
      input.type === 'object' || input.type === 'array'
        ? JSON.stringify(value, null, 2)
        : String(value)
  }
  return draft
}

function formInputs(spec: RealValueSpec, inputs: RequirementInput[]): RequirementInput[] {
  const human = new Set(realValueInputs(spec).map((field) => field.key))
  const pair = new Set(sourcePairKeys(spec))
  return inputs.filter((input) => input.required || human.has(input.key) || pair.has(input.key))
}

function draftsFromExamples(
  fields: RequirementInput[],
  examples: RequirementExample[] | undefined
): ExampleDraft[] {
  if (examples && examples.length > 0) {
    const drafts = examples.map((example) => draftFromSaved(fields, example))
    while (drafts.length < 2) drafts.push(emptyDraft(fields))
    return drafts.slice(0, 3)
  }
  return [emptyDraft(fields), emptyDraft(fields)]
}

function readDraft(
  spec: RealValueSpec,
  inputs: RequirementInput[],
  draft: ExampleDraft
): { example: RequirementExample } | { error: string } {
  const input: Record<string, unknown> = {}
  const pair = new Set(sourcePairKeys(spec))
  for (const field of inputs) {
    if (field.type === 'files') {
      const chosen = draft.files[field.key] ?? []
      if (chosen.length > 0) input[field.key] = chosen
      else if (field.required && realValueKind(field, spec) === 'files') {
        return { error: `${field.label} needs a file` }
      } else {
        input[field.key] = null
      }
      continue
    }
    const text = (draft.texts[field.key] ?? '').trim()
    if (!text) {
      if (field.required && !pair.has(field.key)) {
        return { error: `${field.label} is required` }
      }
      input[field.key] = field.required || pair.has(field.key) ? null : ''
      continue
    }
    if (field.type === 'number') {
      const number = Number(text)
      if (!Number.isFinite(number)) return { error: `${field.label} must be a number` }
      input[field.key] = number
      continue
    }
    if (field.type === 'boolean') {
      const lowered = text.toLowerCase()
      if (lowered === 'true' || lowered === 'yes') input[field.key] = true
      else if (lowered === 'false' || lowered === 'no') input[field.key] = false
      else return { error: `${field.label} must be yes or no` }
      continue
    }
    if (field.type === 'object' || field.type === 'array') {
      try {
        input[field.key] = JSON.parse(text) as unknown
      } catch {
        return { error: `${field.label} must be valid JSON` }
      }
      continue
    }
    input[field.key] = text
  }
  const normalized = normalizeExampleInput(spec, input)
  const issues = exampleRealValueIssues(spec, normalized)
  if (issues.length > 0) return { error: issues[0] ?? 'Example inputs are incomplete' }
  if (!draft.expectation.trim()) return { error: 'Describe what a good result looks like' }
  return { example: { input: normalized, expectation: draft.expectation.trim() } }
}

/** Collects example runs when chat is a poor way to enter files, long text, or many fields. */
export function ClarifyExamplesForm({
  workspaceId,
  agentId,
  spec,
  inputs,
  savedExamples,
  proposedExamples,
  inputFolderId = null,
  disabled = false,
  onSaved,
}: ClarifyExamplesFormProps) {
  const saveExamples = useSaveAgentBuilderRequirementExamples()
  const generateExamples = useGenerateAgentBuilderRequirementExamples()
  const uploadFile = useUploadWorkspaceFile()
  const fields = formInputs(spec, inputs)
  const pair = sourcePairKeys(spec)
  const [drafts, setDrafts] = useState<ExampleDraft[]>(() =>
    draftsFromExamples(fields, savedExamples ?? proposedExamples)
  )
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)

  const busy =
    disabled || saveExamples.isPending || generateExamples.isPending || uploading !== null

  const updateDraft = (index: number, patch: Partial<ExampleDraft>) => {
    setDrafts((prev) =>
      prev.map((draft, draftIndex) => (draftIndex === index ? { ...draft, ...patch } : draft))
    )
    setError(null)
  }

  const handleFiles = async (index: number, key: string, picked: File[]) => {
    const tooLarge = picked.find((file) => file.size > MAX_TEST_FILE_BYTES)
    if (tooLarge) {
      setError(`"${tooLarge.name}" is larger than 10 MB`)
      return
    }
    setUploading(`${index}:${key}`)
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
      setDrafts((prev) =>
        prev.map((draft, draftIndex) =>
          draftIndex === index ? { ...draft, files: { ...draft.files, [key]: uploaded } } : draft
        )
      )
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, 'Upload failed'))
    } finally {
      setUploading(null)
    }
  }

  const handleGenerate = async () => {
    try {
      const result = await generateExamples.mutateAsync({ workspaceId, agentId })
      setDrafts(draftsFromExamples(fields, result.examples))
      setError(null)
    } catch (generateError) {
      setError(getErrorMessage(generateError, 'Could not propose example inputs'))
    }
  }

  const handleSave = async () => {
    const examples: RequirementExample[] = []
    for (const [index, draft] of drafts.entries()) {
      const read = readDraft(spec, fields, draft)
      if ('error' in read) {
        setError(`Example ${index + 1}: ${read.error}`)
        return
      }
      examples.push(read.example)
    }
    try {
      const saved = await saveExamples.mutateAsync({ workspaceId, agentId, examples })
      setError(null)
      onSaved(saved.recap, saved.readyForPrd)
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save the example inputs'))
    }
  }

  return (
    <div className='flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] px-5 py-4'>
      <p className='font-medium text-[var(--text-primary)] text-small'>Example runs</p>
      {drafts.map((draft, index) => (
        <div
          key={index}
          className='flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3'
        >
          <div className='flex items-center justify-between gap-3'>
            <p className='font-medium text-[var(--text-primary)] text-small'>Example {index + 1}</p>
            {drafts.length > 2 ? (
              <Button
                variant='outline'
                disabled={busy}
                onClick={() =>
                  setDrafts((prev) => prev.filter((_, draftIndex) => draftIndex !== index))
                }
              >
                Remove
              </Button>
            ) : null}
          </div>
          {fields.map((field) => {
            const kind = realValueKind(field, spec)
            const inPair = pair.includes(field.key)
            if (field.type === 'files') {
              const chosen = draft.files[field.key] ?? []
              return (
                <ChipModalField
                  key={field.key}
                  type='file'
                  title={field.label}
                  required={field.required}
                  multiple
                  loading={uploading === `${index}:${field.key}`}
                  label={
                    uploading === `${index}:${field.key}`
                      ? 'Uploading...'
                      : chosen.length > 0
                        ? chosen.map((file) => file.name).join(', ')
                        : undefined
                  }
                  onChange={(picked) => void handleFiles(index, field.key, picked)}
                  disabled={busy}
                />
              )
            }
            if (kind === 'verbatim' || field.type === 'object' || field.type === 'array') {
              return (
                <ChipModalField
                  key={field.key}
                  type='textarea'
                  title={field.label}
                  required={field.required && !inPair}
                  rows={kind === 'verbatim' ? 5 : 3}
                  placeholder={
                    inPair ? 'Paste the text or leave empty if you give a link' : undefined
                  }
                  value={draft.texts[field.key] ?? ''}
                  onChange={(value) =>
                    updateDraft(index, {
                      texts: { ...draft.texts, [field.key]: value },
                    })
                  }
                  disabled={busy}
                />
              )
            }
            return (
              <ChipModalField
                key={field.key}
                type='input'
                title={field.label}
                required={field.required && !inPair}
                inputType={kind === 'url' ? 'url' : 'text'}
                placeholder={
                  inPair
                    ? 'https:// or leave empty if you paste the text'
                    : kind === 'url'
                      ? 'https://'
                      : kind === 'identifier'
                        ? 'The real name or keyword'
                        : undefined
                }
                value={draft.texts[field.key] ?? ''}
                onChange={(value) =>
                  updateDraft(index, {
                    texts: { ...draft.texts, [field.key]: value },
                  })
                }
                disabled={busy}
              />
            )
          })}
          <ChipModalField
            type='textarea'
            title='Expected result'
            required
            rows={2}
            value={draft.expectation}
            onChange={(value) => updateDraft(index, { expectation: value })}
            disabled={busy}
          />
        </div>
      ))}
      <div className='flex flex-wrap items-center gap-2'>
        <Button variant='outline' disabled={busy} onClick={() => void handleGenerate()}>
          {generateExamples.isPending ? <Loader className='size-[14px] animate-spin' /> : null}
          Generate inputs
        </Button>
        {drafts.length < 3 ? (
          <Button
            variant='outline'
            disabled={busy}
            onClick={() => setDrafts((prev) => [...prev, emptyDraft(fields)])}
          >
            Add another example
          </Button>
        ) : null}
      </div>
      {error ? <p className='text-[var(--text-error)] text-caption'>{error}</p> : null}
      <Button
        variant='primary'
        disabled={busy}
        onClick={() => void handleSave()}
        className='gap-1.5 self-start'
      >
        {saveExamples.isPending ? <Loader className='size-[14px] animate-spin' /> : null}
        Save examples
      </Button>
    </div>
  )
}
