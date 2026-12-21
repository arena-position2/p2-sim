'use client'

import { useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import { Check, Download, FileText, Pencil, Sparkles, X } from '@sim/emcn/icons'
import { getErrorMessage } from '@sim/utils/errors'
import type { AgentSpec } from '@/lib/agent-builder/spec'
import { SpecEditor } from '@/app/workspace/[workspaceId]/agent-builder/spec-editor'
import { ThinkingStatus } from '@/app/workspace/[workspaceId]/agent-builder/thinking-status'

interface PrdPreviewPanelProps {
  fileName: string | null
  prdPath: string | null
  content: string | null
  streamingThinking?: string
  streamingContent?: string
  status?: string
  isLoading: boolean
  isGenerating: boolean
  isSaving?: boolean
  /** Markdown editing; omitted when the PRD is rendered from a spec. */
  onSave?: (nextContent: string) => Promise<void>
  error?: string | null
  /** When set, Edit opens the spec editor and the PRD shown is rendered from this spec. */
  spec?: AgentSpec | null
  specRevision?: number
  isSavingSpec?: boolean
  onSaveSpec?: (next: AgentSpec) => Promise<void>
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className='font-semibold text-[var(--text-primary)]'>
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className='rounded bg-[var(--surface-5)] px-1.5 py-0.5 font-mono text-[var(--text-primary)] text-caption'
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function isTableSeparatorRow(line: string): boolean {
  const cells = parseTableRow(line)
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function renderMarkdownDocument(markdown: string) {
  const lines = markdown.split('\n')
  const nodes: React.ReactNode[] = []

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (!trimmed) {
      nodes.push(<div key={i} className='h-2' />)
      continue
    }
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparatorRow(lines[i + 1])) {
      const headers = parseTableRow(trimmed)
      const rows: string[][] = []
      const startIndex = i
      i += 2
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim().length > 0) {
        rows.push(parseTableRow(lines[i]))
        i++
      }
      i--
      nodes.push(
        <div
          key={`table-${startIndex}`}
          className='my-2 overflow-x-auto rounded-lg border border-[var(--border)]'
        >
          <table className='w-full border-collapse text-left text-caption'>
            <thead className='bg-[var(--surface-5)]'>
              <tr>
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    className='border-[var(--border)] border-b px-3 py-2 font-semibold text-[var(--text-primary)]'
                  >
                    {renderInlineMarkdown(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className='border-[var(--border)] border-t first:border-t-0'>
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className='px-3 py-2 align-top text-[var(--text-body)] leading-relaxed'
                    >
                      {renderInlineMarkdown(row[cIdx] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }
    if (trimmed.startsWith('### ')) {
      nodes.push(
        <h3 key={i} className='mt-4 mb-1.5 font-semibold text-[var(--text-primary)] text-small'>
          {renderInlineMarkdown(trimmed.slice(4))}
        </h3>
      )
      continue
    }
    if (trimmed.startsWith('## ')) {
      nodes.push(
        <h2
          key={i}
          className='mt-5 mb-2 border-[var(--border)] border-b pb-1.5 font-semibold text-[var(--text-primary)] text-base'
        >
          {renderInlineMarkdown(trimmed.slice(3))}
        </h2>
      )
      continue
    }
    if (trimmed.startsWith('# ')) {
      nodes.push(
        <h1
          key={i}
          className='mb-3 font-semibold text-[var(--text-primary)] text-xl tracking-tight'
        >
          {renderInlineMarkdown(trimmed.slice(2))}
        </h1>
      )
      continue
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      nodes.push(
        <div
          key={i}
          className='flex items-start gap-2 pl-2 text-[var(--text-body)] text-small leading-relaxed'
        >
          <span className='mt-2 size-1 shrink-0 rounded-full bg-[var(--text-muted)]' />
          <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
        </div>
      )
      continue
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const match = /^(\d+\.)\s+(.*)$/.exec(trimmed)
      if (match) {
        nodes.push(
          <div
            key={i}
            className='flex items-start gap-2 pl-2 text-[var(--text-body)] text-small leading-relaxed'
          >
            <span className='shrink-0 font-medium text-[var(--text-muted)]'>{match[1]}</span>
            <span>{renderInlineMarkdown(match[2])}</span>
          </div>
        )
        continue
      }
    }
    nodes.push(
      <p key={i} className='text-[var(--text-body)] text-small leading-relaxed'>
        {renderInlineMarkdown(trimmed)}
      </p>
    )
  }

  return nodes
}

export function PrdPreviewPanel({
  fileName,
  prdPath,
  content,
  streamingThinking = '',
  streamingContent = '',
  status,
  isLoading,
  isGenerating,
  isSaving = false,
  onSave,
  error,
  spec = null,
  specRevision = 0,
  isSavingSpec = false,
  onSaveSpec,
}: PrdPreviewPanelProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isEditingSpec, setIsEditingSpec] = useState(false)
  const [draftContent, setDraftContent] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)
  const canEditSpec = Boolean(spec && onSaveSpec)

  const handleSaveSpec = async (next: AgentSpec) => {
    if (!onSaveSpec) return
    setSaveError(null)
    try {
      await onSaveSpec(next)
      setIsEditingSpec(false)
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save the spec'))
    }
  }

  const handleStartEdit = () => {
    if (canEditSpec) {
      setSaveError(null)
      setIsEditingSpec(true)
      return
    }
    if (!content) return
    setDraftContent(content)
    setSaveError(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setSaveError(null)
  }

  const handleSaveEdit = async () => {
    if (!onSave || !draftContent.trim() || isSaving) return
    setSaveError(null)
    try {
      await onSave(draftContent)
      setIsEditing(false)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save PRD')
    }
  }

  const handleDownload = () => {
    if (!content) return
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName ?? 'agent-prd.md'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <aside className='flex h-full flex-col border-[var(--border)] border-l bg-[var(--bg)]'>
      <div className='flex items-center justify-between gap-3 border-[var(--border)] border-b px-5 py-3'>
        <div className='flex min-w-0 items-center gap-2'>
          <FileText className='size-[14px] shrink-0 text-[var(--text-icon)]' />
          <div className='flex min-w-0 flex-col'>
            <span className='truncate font-medium text-[var(--text-primary)] text-small'>
              {fileName ?? 'Agent PRD (.md)'}
            </span>
            {prdPath && (
              <span className='truncate text-[var(--text-muted)] text-caption'>
                Files / {prdPath}
              </span>
            )}
          </div>
        </div>
        <div className='flex shrink-0 items-center gap-2'>
          {status && (
            <span
              className={cn(
                'shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-5)] px-2.5 py-0.5 font-medium text-[var(--text-secondary)] text-caption'
              )}
            >
              {status}
            </span>
          )}
          {content && !isGenerating && isEditing ? (
            <>
              <Button
                variant='outline'
                size='sm'
                onClick={handleCancelEdit}
                disabled={isSaving}
                className='gap-1.5'
              >
                <X className='size-[14px]' />
                Cancel
              </Button>
              <Button
                variant='primary'
                size='sm'
                onClick={() => void handleSaveEdit()}
                disabled={isSaving || !draftContent.trim()}
                className='gap-1.5'
              >
                {isSaving ? (
                  <>
                    <Loader className='size-[14px] animate-spin' />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className='size-[14px]' />
                    Save
                  </>
                )}
              </Button>
            </>
          ) : content && !isGenerating && !isEditingSpec ? (
            <>
              {(onSave || canEditSpec) && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleStartEdit}
                  className='gap-1.5'
                  aria-label={canEditSpec ? 'Edit spec' : 'Edit PRD'}
                >
                  <Pencil className='size-[14px]' />
                  {canEditSpec ? 'Edit spec' : 'Edit'}
                </Button>
              )}
              <Button
                variant='outline'
                size='sm'
                onClick={handleDownload}
                className='gap-1.5'
                aria-label='Download PRD'
              >
                <Download className='size-[14px]' />
                Download
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className='flex-1 overflow-y-auto px-6 py-5'>
        {isGenerating ? (
          <div className='flex flex-col gap-5 py-2'>
            <div className='flex items-center gap-3'>
              <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-5)] text-[var(--brand-blue)]'>
                <Sparkles className='size-4' />
              </div>
              <div className='flex flex-col gap-0.5'>
                <p className='font-medium text-[var(--text-primary)] text-small'>
                  {streamingContent
                    ? 'Writing your Agent PRD...'
                    : streamingThinking
                      ? 'Thinking through your Agent PRD...'
                      : 'Generating your Agent PRD...'}
                </p>
                <p className='text-[var(--text-muted)] text-caption'>
                  Synthesizing your answers and saving the Markdown file to workspace Files.
                </p>
              </div>
            </div>

            <ThinkingStatus variant='prd' thinking={streamingThinking} isStreaming={isGenerating} />

            {streamingContent ? (
              <article className='flex flex-col gap-0.5'>
                {renderMarkdownDocument(streamingContent)}
                <span className='mt-1 inline-block h-4 w-1.5 animate-pulse bg-[var(--text-muted)]' />
              </article>
            ) : (
              <div className='flex flex-col gap-2.5 pt-2'>
                <div className='h-5 w-2/3 animate-pulse rounded bg-[var(--surface-5)]' />
                <div className='h-3.5 w-full animate-pulse rounded bg-[var(--surface-5)]' />
                <div className='h-3.5 w-5/6 animate-pulse rounded bg-[var(--surface-5)]' />
                <div className='mt-3 h-4 w-1/2 animate-pulse rounded bg-[var(--surface-5)]' />
                <div className='h-3.5 w-full animate-pulse rounded bg-[var(--surface-5)]' />
                <div className='h-3.5 w-4/5 animate-pulse rounded bg-[var(--surface-5)]' />
              </div>
            )}
          </div>
        ) : isLoading ? (
          <div className='flex items-center gap-2.5 py-10 text-[var(--text-muted)] text-small'>
            <Loader className='size-4 animate-spin' />
            <span>Loading PRD...</span>
          </div>
        ) : error ? (
          <div className='rounded-lg border border-[var(--border)] bg-[var(--surface-5)] p-4 text-[var(--text-error)] text-small'>
            {error}
          </div>
        ) : spec && isEditingSpec ? (
          <SpecEditor
            key={specRevision}
            spec={spec}
            isSaving={isSavingSpec}
            saveError={saveError}
            onSave={(next) => void handleSaveSpec(next)}
            onCancel={() => {
              setIsEditingSpec(false)
              setSaveError(null)
            }}
          />
        ) : content && isEditing ? (
          <div className='flex h-full flex-col gap-2.5'>
            {saveError && <p className='text-[var(--text-error)] text-caption'>{saveError}</p>}
            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 's') {
                  e.preventDefault()
                  void handleSaveEdit()
                }
              }}
              aria-label='Edit Agent PRD Markdown'
              className='min-h-[420px] w-full flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/40 p-4 font-mono text-[var(--text-primary)] text-caption leading-relaxed focus:border-[var(--text-muted)] focus:outline-none'
            />
          </div>
        ) : content ? (
          <article className='flex flex-col gap-0.5'>{renderMarkdownDocument(content)}</article>
        ) : (
          <div className='flex flex-col items-center justify-center gap-2 py-16 text-center'>
            <Sparkles className='size-5 text-[var(--text-muted)]' />
            <p className='font-medium text-[var(--text-primary)] text-small'>
              No PRD generated yet
            </p>
            <p className='max-w-xs text-[var(--text-muted)] text-caption'>
              Click Generate PRD once clarification is complete to create and preview your Markdown
              PRD here.
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
