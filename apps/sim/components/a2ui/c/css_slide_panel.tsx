'use client'

import { useEffect, useState } from 'react'
import { PanelLeftOpen, PanelRightOpen, X } from 'lucide-react'
import { ActionLink, type AtomProps, AtomTitle, pick, Rich, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function CssSlidePanel({ props, emit, children }: AtomProps<'css_slide_panel'>) {
  const triggerText = pick(props, 'trigger_text', 'trigger', 'label') || 'Open panel'
  const panelContent = pick(props, 'panel_content', 'content', 'body', 'text')
  const sideRaw = text(props.slide_from_side, 'right').trim().toLowerCase()
  const fromLeft = sideRaw === 'left'
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const close = () => {
    setOpen(false)
    emit('press')
  }

  return (
    <div className='inline-block'>
      <ActionLink
        label={
          <span className='inline-flex items-center gap-1.5'>
            {fromLeft ? (
              <PanelLeftOpen aria-hidden className='size-3.5' />
            ) : (
              <PanelRightOpen aria-hidden className='size-3.5' />
            )}
            <span>{triggerText}</span>
          </span>
        }
        variant='secondary'
        onClick={() => {
          setOpen(true)
          emit('press')
        }}
      />

      {open ? (
        <div
          className={`fixed inset-0 z-50 flex bg-black/45 backdrop-blur-xs ${fromLeft ? 'justify-start' : 'justify-end'}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <aside
            role='dialog'
            aria-modal='true'
            aria-label={triggerText}
            className={`aurora-g flex h-full w-full max-w-[24rem] flex-col bg-[var(--aurora-panel)] p-5 shadow-[var(--aurora-shadow)] ${
              fromLeft
                ? 'border-[var(--aurora-line2)] border-r'
                : 'border-[var(--aurora-line2)] border-l'
            }`}
          >
            <div className='flex items-center justify-between gap-3 border-[var(--aurora-line)] border-b pb-3'>
              <AtomTitle as='h2'>{triggerText}</AtomTitle>
              <button
                type='button'
                onClick={close}
                aria-label='Close panel'
                className='inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              >
                <X aria-hidden className='size-4' />
              </button>
            </div>
            <div className='mt-4 flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto'>
              {panelContent ? <Rich value={panelContent} /> : null}
              {hasBlocks(props.blocks) ? <AtomBlocks blocks={props.blocks} /> : null}
              {children}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
