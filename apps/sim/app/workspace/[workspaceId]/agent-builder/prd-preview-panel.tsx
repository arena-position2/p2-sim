'use client'

import { useState } from 'react'
import { Button, cn, Loader } from '@sim/emcn'
import {
  Check,
  ChevronDown,
  ChevronRight,
  DocumentAttachment,
  Download,
  Pencil,
  Sparkles,
  X,
} from '@sim/emcn/icons'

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
  onSave?: (nextContent: string) => Promise<void>
  error?: string | null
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

function renderMarkdownDocument(markdown: string) {
  const lines = markdown.split('\n')

  return lines.map((line, index) => {
    const trimmed = line.trim()
    if (!trimmed) {
      return <div key={index} className='h-2' />
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={index} className='mt-4 mb-1.5 font-semibold text-[var(--text-primary)] text-small'>
          {renderInlineMarkdown(trimmed.slice(4))}
        </h3>
      )
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2
          key={index}
          className='mt-5 mb-2 border-[var(--border)] border-b pb-1.5 font-semibold text-[var(--text-primary)] text-base'
        >
          {renderInlineMarkdown(trimmed.slice(3))}
        </h2>
      )
    }
    if (trimmed.startsWith('# ')) {
      return (
        <h1
          key={index}
          className='mb-3 font-semibold text-[var(--text-primary)] text-xl tracking-tight'
        >
          {renderInlineMarkdown(trimmed.slice(2))}
        </h1>
      )
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div
          key={index}
          className='flex items-start gap-2 pl-2 text-[var(--text-body)] text-small leading-relaxed'
        >
          <span className='mt-2 size-1 shrink-0 rounded-full bg-[var(--text-muted)]' />
          <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
        </div>
      )
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const match = /^(\d+\.)\s+(.*)$/.exec(trimmed)
      if (match) {
        return (
          <div
            key={index}
            className='flex items-start gap-2 pl-2 text-[var(--text-body)] text-small leading-relaxed'
          >
            <span className='shrink-0 font-medium text-[var(--text-muted)]'>{match[1]}</span>
            <span>{renderInlineMarkdown(match[2])}</span>
          </div>
        )
      }
    }
    return (
      <p key={index} className='text-[var(--text-body)] text-small leading-relaxed'>
        {renderInlineMarkdown(trimmed)}
      </p>
    )
  })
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
}: PrdPreviewPanelProps) {
  const [thinkingExpanded, setThinkingExpanded] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [draftContent, setDraftContent] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)

  const handleStartEdit = () => {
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
          <DocumentAttachment className='size-[14px] shrink-0 text-[var(--text-icon)]' />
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
          ) : content && !isGenerating ? (
            <>
              {onSave && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleStartEdit}
                  className='gap-1.5'
                  aria-label='Edit PRD'
                >
                  <Pencil className='size-[14px]' />
                  Edit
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
                <Loader className='size-4 animate-spin' />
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

            {streamingThinking && (
              <div className='rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/60'>
                <button
                  type='button'
                  onClick={() => setThinkingExpanded((prev) => !prev)}
                  className='flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--text-muted)] text-caption transition-colors hover:text-[var(--text-primary)]'
                >
                  {!streamingContent ? (
                    <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
                  ) : thinkingExpanded ? (
                    <ChevronDown className='size-3.5 shrink-0' />
                  ) : (
                    <ChevronRight className='size-3.5 shrink-0' />
                  )}
                  <span className='font-medium'>
                    {streamingContent ? 'Thought process' : 'Thinking...'}
                  </span>
                </button>
                {thinkingExpanded && (
                  <div className='max-h-56 overflow-y-auto whitespace-pre-wrap border-[var(--border)] border-t px-3 py-2.5 text-[var(--text-muted)] text-caption leading-relaxed'>
                    {streamingThinking}
                  </div>
                )}
              </div>
            )}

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
