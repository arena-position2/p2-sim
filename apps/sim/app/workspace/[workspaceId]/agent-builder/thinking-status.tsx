'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn, Loader } from '@sim/emcn'
import { ChevronDown, ChevronRight } from '@sim/emcn/icons'

export type ThinkingStatusVariant = 'clarify' | 'prd' | 'workflow' | 'ui' | 'deploy'

const STATUS_MESSAGES: Record<ThinkingStatusVariant, readonly string[]> = {
  clarify: [
    'Understanding your agent goal...',
    'Looking for gaps in the brief...',
    'Drafting clarifying questions...',
    'Still working through the details...',
  ],
  prd: [
    'Synthesizing your answers...',
    'Structuring the Agent PRD...',
    'Filling in requirements and constraints...',
    'Still writing the document...',
  ],
  workflow: [
    'Reading your PRD and conversation...',
    'Designing the workflow graph...',
    'Wiring blocks and connections...',
    'Still building on the canvas...',
  ],
  ui: [
    'Reading your PRD and API docs...',
    'Composing the interactive layout...',
    'Wiring actions to your agent API...',
    'Still generating the UI...',
  ],
  deploy: [
    'Creating a workspace API key...',
    'Thinking through deploy settings...',
    'Deploying the workflow version...',
    'Running a live API request...',
    'Checking the response payload...',
    'Saving the response to Files...',
  ],
}

const ROTATE_MS = 3500
const FADE_MS = 180

interface ThinkingStatusProps {
  variant: ThinkingStatusVariant
  thinking?: string
  isStreaming?: boolean
  className?: string
}

function renderThinkingInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <span key={idx} className='font-medium text-[var(--text-secondary)]'>
          {part.slice(2, -2)}
        </span>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className='rounded bg-[var(--surface-5)] px-1 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]'
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function ThinkingBody({ text }: { text: string }) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <div className='flex flex-col gap-1.5 border-[var(--border)] border-l-2 pl-3 text-[var(--text-muted)] text-caption leading-relaxed'>
      {lines.map((line, idx) => {
        const standaloneBold = line.match(/^\*\*([^*]+)\*\*$/)
        if (standaloneBold) {
          return (
            <p
              key={idx}
              className='mt-1 font-medium text-[var(--text-secondary)] text-caption first:mt-0'
            >
              {standaloneBold[1]}
            </p>
          )
        }
        return <p key={idx}>{renderThinkingInline(line)}</p>
      })}
    </div>
  )
}

export function ThinkingStatus({
  variant,
  thinking = '',
  isStreaming = false,
  className,
}: ThinkingStatusProps) {
  const messages = STATUS_MESSAGES[variant]
  const hasThinking = thinking.trim().length > 0
  const [messageIndex, setMessageIndex] = useState(0)
  const [fadeIn, setFadeIn] = useState(true)
  const [expanded, setExpanded] = useState(isStreaming)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isStreaming) {
      setMessageIndex(0)
      setFadeIn(true)
      setExpanded(true)
    }
  }, [isStreaming])

  useEffect(() => {
    if (!isStreaming) return

    let fadeTimeout: number | undefined
    const tick = window.setInterval(() => {
      setFadeIn(false)
      fadeTimeout = window.setTimeout(() => {
        setMessageIndex((index) => (index + 1) % messages.length)
        setFadeIn(true)
      }, FADE_MS)
    }, ROTATE_MS)

    return () => {
      window.clearInterval(tick)
      if (fadeTimeout !== undefined) {
        window.clearTimeout(fadeTimeout)
      }
    }
  }, [isStreaming, messages.length])

  useEffect(() => {
    if (isStreaming && expanded && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight
    }
  }, [thinking, isStreaming, expanded])

  if (!isStreaming && !hasThinking) {
    return null
  }

  const statusLabel = isStreaming ? messages[messageIndex] : 'Thought process'
  const headerContent = (
    <>
      {isStreaming ? (
        <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
      ) : (
        <span className='size-1.5 shrink-0 rounded-full bg-[var(--text-muted)]/60' />
      )}
      <span
        className={cn(
          'min-w-0 flex-1 font-medium text-[var(--text-secondary)] transition-opacity duration-200',
          isStreaming && (fadeIn ? 'opacity-100' : 'opacity-0')
        )}
      >
        {statusLabel}
      </span>
      {hasThinking && (
        <span className='flex shrink-0 items-center gap-1 text-[11px] text-[var(--text-muted)]'>
          <span>{expanded ? 'Hide' : 'Details'}</span>
          {expanded ? <ChevronDown className='size-3' /> : <ChevronRight className='size-3' />}
        </span>
      )}
    </>
  )

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-[var(--border)]/80 bg-[var(--surface-5)]/50',
        className
      )}
    >
      {hasThinking ? (
        <button
          type='button'
          onClick={() => setExpanded((prev) => !prev)}
          className='flex w-full items-center gap-2 px-3 py-2 text-left text-caption transition-colors hover:bg-[var(--surface-5)]'
          aria-expanded={expanded}
        >
          {headerContent}
        </button>
      ) : (
        <div className='flex w-full items-center gap-2 px-3 py-2 text-left text-caption'>
          {headerContent}
        </div>
      )}

      {hasThinking && expanded && (
        <div
          ref={contentRef}
          className='max-h-40 overflow-y-auto border-[var(--border)]/60 border-t px-3.5 py-2.5'
        >
          <ThinkingBody text={thinking} />
        </div>
      )}
    </div>
  )
}
