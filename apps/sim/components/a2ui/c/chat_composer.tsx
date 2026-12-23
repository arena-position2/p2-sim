'use client'

import { type DragEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { ArrowUp, Paperclip, Square, X } from 'lucide-react'
import { type AtomProps, bool, isRec, list, text, useAtomValue } from '../shared'

interface AttachmentItem {
  name: string
  size?: number
  type?: string
  mime?: string
  data?: string
}

const MAX_FILE_BYTES = 10 * 1024 * 1024

function readAttachment(file: File): Promise<AttachmentItem> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      resolve({
        name: file.name,
        size: file.size,
        type: 'file',
        mime: file.type || 'application/octet-stream',
        data: typeof reader.result === 'string' ? reader.result : '',
      })
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'))
    reader.readAsDataURL(file)
  })
}

function normalizeAttachments(raw: unknown): AttachmentItem[] {
  return list(raw)
    .map((item): AttachmentItem | null => {
      if (isRec(item)) {
        const name = text(item.name)
        if (!name) return null
        return {
          name,
          size: typeof item.size === 'number' ? item.size : undefined,
          type: typeof item.type === 'string' ? item.type : undefined,
          mime: typeof item.mime === 'string' ? item.mime : undefined,
          data: typeof item.data === 'string' ? item.data : undefined,
        }
      }
      const name = text(item)
      return name ? { name } : null
    })
    .filter((item): item is AttachmentItem => item !== null)
}

function formatSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ChatComposer({ props, emit, bindings, on }: AtomProps<'chat_composer'>) {
  const [draft, setDraft] = useAtomValue<string>(props.value ?? undefined, bindings?.value, '')
  const [boundAttachments, setBoundAttachments] = useAtomValue<unknown[]>(
    Array.isArray(props.attachments) ? props.attachments : undefined,
    bindings?.attachments,
    []
  )
  const [localFiles, setLocalFiles] = useState<AttachmentItem[]>([])
  const [dragging, setDragging] = useState(false)
  const [attachError, setAttachError] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const streaming = text(props.status) === 'streaming' || text(props.status) === 'running'
  const disabled = bool(props.disabled)
  const model = text(props.model)
  const showAttach = Boolean(on?.('attach').bound) || props.attach === true

  const attachments = bindings?.attachments
    ? normalizeAttachments(boundAttachments)
    : localFiles.length > 0
      ? localFiles
      : normalizeAttachments(props.attachments)

  const canSend = !disabled && !streaming && (draft.trim().length > 0 || attachments.length > 0)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 44), 176)}px`
  }, [draft])

  const addFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    void (async () => {
      const next: AttachmentItem[] = []
      const rejected: string[] = []
      for (const file of Array.from(files)) {
        if (file.size > MAX_FILE_BYTES) {
          rejected.push(file.name)
          continue
        }
        next.push(await readAttachment(file))
      }
      setAttachError(
        rejected.length > 0
          ? `${rejected.join(', ')} ${rejected.length === 1 ? 'is' : 'are'} larger than 10 MB.`
          : ''
      )
      if (next.length === 0) return
      if (bindings?.attachments) {
        setBoundAttachments([...normalizeAttachments(boundAttachments), ...next])
      } else {
        setLocalFiles((prev) => [...prev, ...next])
      }
      emit('attach')
    })()
  }

  const removeAttachment = (index: number) => {
    if (bindings?.attachments) {
      const current = normalizeAttachments(boundAttachments)
      setBoundAttachments(current.filter((_, i) => i !== index))
    } else {
      setLocalFiles((prev) => prev.filter((_, i) => i !== index))
    }
  }

  const send = () => {
    if (!canSend) return
    emit('send')
    if (!bindings?.attachments && localFiles.length > 0) setLocalFiles([])
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!showAttach || disabled) return
    event.preventDefault()
    if (!dragging) setDragging(true)
  }

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setDragging(false)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!showAttach || disabled) return
    addFiles(event.dataTransfer.files)
  }

  const actionButton = streaming ? (
    <button
      type='button'
      aria-label='Stop generating'
      onClick={() => emit('stop')}
      className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-accent-tint)]'
    >
      <Square aria-hidden className='size-3.5 fill-current' />
    </button>
  ) : (
    <button
      type='button'
      aria-label='Send message'
      disabled={!canSend}
      onClick={send}
      className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--aurora-accent)] text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40'
    >
      <ArrowUp aria-hidden className='size-4' />
    </button>
  )

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`mx-auto flex w-full max-w-3xl flex-col gap-2.5 rounded-3xl border bg-[var(--aurora-card)] px-4 pt-3.5 pb-3 shadow-sm transition-colors focus-within:border-[var(--aurora-accent)]/60 focus-within:ring-2 focus-within:ring-[var(--aurora-accent)]/20 ${
        dragging
          ? 'border-[var(--aurora-accent)] bg-[var(--aurora-accent-tint)]/30'
          : 'border-[var(--aurora-line)]'
      }`}
    >
      {attachError ? (
        <p role='alert' className='px-1 text-[12px] text-[var(--aurora-bad-text)]'>
          {attachError}
        </p>
      ) : null}

      {attachments.length > 0 ? (
        <div className='flex flex-wrap gap-2'>
          {attachments.map((item, index) => {
            const sizeLabel = formatSize(item.size)
            return (
              <span
                key={`${item.name}-${index}`}
                className='inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] py-1 pr-1.5 pl-2.5 text-[12px] text-[var(--aurora-text2)]'
              >
                <Paperclip aria-hidden className='size-3 shrink-0 text-[var(--aurora-text3)]' />
                <span className='max-w-[200px] truncate font-medium text-[var(--aurora-text)]'>
                  {item.name}
                </span>
                {sizeLabel ? (
                  <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>
                    {sizeLabel}
                  </span>
                ) : null}
                <button
                  type='button'
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeAttachment(index)}
                  className='inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-line)] hover:text-[var(--aurora-text)]'
                >
                  <X aria-hidden className='size-3' />
                </button>
              </span>
            )
          })}
        </div>
      ) : null}

      <textarea
        ref={textareaRef}
        rows={1}
        value={draft}
        placeholder={text(props.placeholder, 'Message…')}
        disabled={disabled}
        aria-label={text(props.placeholder, 'Message')}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        style={{
          background: 'transparent',
          border: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          padding: '6px 4px',
        }}
        className='max-h-44 min-h-[44px] w-full resize-none bg-transparent text-[14px] text-[var(--aurora-text)] leading-relaxed placeholder:text-[var(--aurora-text3)] focus:outline-none focus-visible:outline-none disabled:opacity-60'
      />

      <div className='flex items-center justify-between gap-2 pt-0.5'>
        <div className='flex min-w-0 items-center gap-2'>
          {showAttach ? (
            <>
              <input
                ref={fileInputRef}
                type='file'
                multiple
                className='hidden'
                onChange={(event) => {
                  addFiles(event.target.files)
                  event.target.value = ''
                }}
              />
              <button
                type='button'
                aria-label='Attach file'
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className='inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-40'
              >
                <Paperclip aria-hidden className='size-4' />
              </button>
            </>
          ) : null}
          {model ? (
            <span className='truncate text-[12px] text-[var(--aurora-text3)]'>{model}</span>
          ) : null}
        </div>
        {actionButton}
      </div>
    </div>
  )
}
