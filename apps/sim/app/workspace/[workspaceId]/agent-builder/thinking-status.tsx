'use client'

import { useEffect, useRef, useState } from 'react'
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
      ) : expanded ? (
        <ChevronDown className='size-3.5 shrink-0' />
      ) : (
        <ChevronRight className='size-3.5 shrink-0' />
      )}
      <span
        className={cn(
          'min-w-0 flex-1 font-medium transition-opacity duration-200',
          isStreaming && (fadeIn ? 'opacity-100' : 'opacity-0')
        )}
      >
        {statusLabel}
      </span>
    </>
  )

  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border)] bg-[var(--surface-5)]/60',
        className
      )}
    >
      {hasThinking ? (
        <button
          type='button'
          onClick={() => setExpanded((prev) => !prev)}
          className='flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--text-muted)] text-caption transition-colors hover:text-[var(--text-primary)]'
          aria-expanded={expanded}
        >
          {headerContent}
        </button>
      ) : (
        <div className='flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--text-muted)] text-caption'>
          {headerContent}
        </div>
      )}

      {hasThinking && expanded && (
        <div
          ref={contentRef}
          className='max-h-60 overflow-y-auto whitespace-pre-wrap border-[var(--border)] border-t px-3 py-2.5 text-[var(--text-muted)] text-caption leading-relaxed'
        >
          {thinking}
          {isStreaming && (
            <span className='ml-0.5 inline-block h-3 w-1 animate-pulse bg-[var(--text-muted)] align-middle' />
          )}
        </div>
      )}
    </div>
  )
}
