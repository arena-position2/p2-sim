'use client'

import { useState } from 'react'
import {
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Tooltip as UiTooltip,
} from '@/components/app-builder/ui/tooltip'
import { type AtomProps, pick, rec } from '../shared'

export default function Tooltip({ props }: AtomProps<'tooltip'>) {
  const raw = rec(props)
  const trigger = pick(raw, 'trigger_text', 'target', 'trigger', 'label')
  const content = pick(raw, 'tooltip_content', 'text', 'content', 'body')

  const [open, setOpen] = useState(false)

  if (!trigger && !content) return null

  return (
    <TooltipProvider delayDuration={150}>
      <UiTooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <button
            type='button'
            onClick={() => setOpen((prev) => !prev)}
            className='inline-flex cursor-help items-center border-[var(--aurora-accent)] border-b border-dashed bg-transparent p-0 font-medium text-[14px] text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {trigger || 'Info'}
          </button>
        </TooltipTrigger>
        {content ? (
          <TooltipContent className='max-w-[20rem] border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[12px] text-[var(--aurora-text)] leading-relaxed shadow-[var(--aurora-shadow)]'>
            {content}
          </TooltipContent>
        ) : null}
      </UiTooltip>
    </TooltipProvider>
  )
}
