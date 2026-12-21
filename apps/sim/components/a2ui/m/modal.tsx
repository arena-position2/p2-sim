'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useStateStore } from '@json-render/react'
import { Loader2, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { type AtomProps, Muted, Rich, rec, text, useAtomValue } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { AtomIcon } from '../shared/icon'

const SIZE_CLASS: Record<string, string> = {
  sm: 'max-w-[24rem]',
  md: 'max-w-[32rem]',
  lg: 'max-w-2xl',
}

const DRAWER_SIZE: Record<string, string> = {
  sm: 'max-w-[24rem]',
  md: 'max-w-[28rem]',
  lg: 'max-w-[36rem]',
}

const POPOVER_SIZE: Record<string, string> = {
  sm: 'w-72',
  md: 'w-80',
  lg: 'w-96',
}

const POPOVER_GAP = 8
const POPOVER_MARGIN = 12

type PopoverBox = { top: number; left: number; maxHeight: number }

/** Aurora tokens live on the listing. A body portal cannot see them, so fields paint as the browser default. */
function popoverHost(from: HTMLElement | null): HTMLElement {
  const listing = from?.closest('[data-aurora-listing]')
  if (listing instanceof HTMLElement) return listing
  const found = document.querySelector('[data-aurora-listing]')
  return found instanceof HTMLElement ? found : document.body
}

function measurePopover(trigger: DOMRect, panel: HTMLElement): PopoverBox {
  const width = panel.offsetWidth
  const height = panel.offsetHeight
  const vw = window.innerWidth
  const vh = window.innerHeight
  const spaceBelow = vh - trigger.bottom - POPOVER_MARGIN
  const spaceAbove = trigger.top - POPOVER_MARGIN
  const openAbove = height + POPOVER_GAP > spaceBelow && spaceAbove > spaceBelow
  const room = openAbove ? spaceAbove - POPOVER_GAP : spaceBelow - POPOVER_GAP
  const maxHeight = Math.max(160, Math.min(room, Math.round(vh * 0.75)))
  const used = Math.min(height, maxHeight)
  let top = openAbove ? trigger.top - POPOVER_GAP - used : trigger.bottom + POPOVER_GAP
  top = Math.max(POPOVER_MARGIN, Math.min(top, vh - POPOVER_MARGIN - used))
  const spaceRight = vw - trigger.left - POPOVER_MARGIN
  const spaceLeft = trigger.right - POPOVER_MARGIN
  let left = spaceRight >= width || spaceRight >= spaceLeft ? trigger.left : trigger.right - width
  left = Math.max(POPOVER_MARGIN, Math.min(left, vw - POPOVER_MARGIN - width))
  return { top, left, maxHeight }
}

export default function Modal({ props, bindings, emit, children }: AtomProps<'modal'>) {
  const raw = rec(props)
  const title = text(props.title)
  const description = text(raw.description)
  const sizeKey = text(props.size, 'md').toLowerCase()
  const presentation = text(raw.presentation ?? raw.variant, 'modal').toLowerCase()
  const isDrawer = presentation === 'drawer' || presentation === 'sheet'
  const isPopover = presentation === 'popover' || presentation === 'popup'

  const triggerIcon = text(raw.trigger_icon ?? raw.icon)
  const triggerVariant = text(
    raw.trigger_variant,
    isPopover ? 'secondary' : 'primary'
  ).toLowerCase()
  const isIconOnly = triggerVariant === 'icon'
  const triggerLabel = text(props.trigger_label) || (title ? title : 'Open')
  const hasTrigger = raw.trigger !== false && raw.trigger_label !== ''
  const explicitClose = text(raw.close_label ?? raw.cancel_label)
  const closeLabel = explicitClose || 'Close'
  const confirmLabel = text(raw.confirm_label)
  // Element children are the body. The demo payload also stores blocks on
  // `children`, and merging that payload would paint the sample release notes
  // under every dialog that already has its own fields.
  const nestedBlocks = children ? undefined : (props.children ?? raw.blocks)
  const hasNested = hasBlocks(nestedBlocks)
  const showFooter = Boolean(confirmLabel || explicitClose || !children)

  const [open, setOpen] = useAtomValue<boolean>(
    typeof raw.open === 'boolean' ? raw.open : undefined,
    bindings?.open,
    false
  )
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState('')
  const store = useStateStore()
  const headingId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [popoverBox, setPopoverBox] = useState<PopoverBox | null>(null)

  useEffect(() => {
    if (!open || typeof window === 'undefined') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pending) {
        setOpen(false)
        emit('close')
      }
    }
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node
      const insideTrigger = containerRef.current?.contains(target)
      const insidePanel = panelRef.current?.contains(target)
      if (isPopover && !insideTrigger && !insidePanel) {
        setOpen(false)
        emit('close')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    if (isPopover) window.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (isPopover) window.removeEventListener('mousedown', onPointerDown)
    }
  }, [open, isPopover, pending, emit, setOpen])

  useLayoutEffect(() => {
    if (!open || !isPopover) return
    const place = () => {
      const trigger = containerRef.current?.getBoundingClientRect()
      const panel = panelRef.current
      if (!trigger || !panel) return
      const next = measurePopover(trigger, panel)
      setPopoverBox((prev) =>
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.maxHeight === next.maxHeight
          ? prev
          : next
      )
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, isPopover])

  const handleToggle = () => {
    const next = !open
    setOpen(next)
    emit(next ? 'open' : 'close')
  }

  const handleClose = () => {
    if (pending) return
    setFailure('')
    setOpen(false)
    emit('close')
  }

  /** Waits for the confirm actions; a run they fail keeps the dialog open with the error. */
  const handleConfirm = async () => {
    const runBefore = rec(store.getSnapshot()).run
    setFailure('')
    setPending(true)
    try {
      await emit('press')
    } finally {
      setPending(false)
    }
    const run = rec(store.getSnapshot()).run
    if (run !== runBefore && rec(run).status === 'error') {
      setFailure(text(rec(run).error, 'The action failed.'))
      return
    }
    setOpen(false)
    emit('close')
  }

  const triggerClass = isIconOnly
    ? 'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
    : triggerVariant === 'secondary' || triggerVariant === 'ghost'
      ? `${AURORA_UI.buttonSecondary} inline-flex w-fit max-w-full shrink-0 cursor-pointer items-center gap-2`
      : `${AURORA_UI.buttonPrimary} inline-flex w-fit max-w-full shrink-0 cursor-pointer items-center gap-2`

  const header = (
    <div className='flex items-start justify-between gap-3 border-[var(--aurora-line)] border-b px-5 py-3.5'>
      <div className='min-w-0'>
        {title ? (
          <h2
            id={headingId}
            className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'
          >
            {title}
          </h2>
        ) : null}
        {description ? <Muted className='mt-1'>{description}</Muted> : null}
      </div>
      <button
        type='button'
        onClick={handleClose}
        disabled={pending}
        aria-label='Close'
        className='inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-40'
      >
        <X className='size-4' />
      </button>
    </div>
  )

  const body = (
    <div className='flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto px-5 py-4'>
      {hasNested ? <AtomBlocks blocks={nestedBlocks} /> : null}
      {!hasNested && typeof nestedBlocks === 'string' ? <Rich value={nestedBlocks} /> : null}
      {children}
    </div>
  )

  const footer = showFooter ? (
    <div className='flex flex-col gap-2 border-[var(--aurora-line)] border-t px-5 py-3'>
      {failure ? (
        <p role='alert' className='text-[12.5px] text-[var(--aurora-bad-text)] leading-snug'>
          {failure}
        </p>
      ) : null}
      <div className='flex items-center justify-end gap-2'>
        <button
          type='button'
          onClick={handleClose}
          disabled={pending}
          className={`${AURORA_UI.buttonSecondary} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {closeLabel}
        </button>
        {confirmLabel ? (
          <button
            type='button'
            onClick={handleConfirm}
            disabled={pending}
            aria-busy={pending || undefined}
            className={`${AURORA_UI.buttonPrimary} inline-flex cursor-pointer items-center gap-2 disabled:cursor-wait disabled:opacity-70`}
          >
            {pending ? <Loader2 aria-hidden className='size-3.5 animate-spin' /> : null}
            {pending ? `${confirmLabel}…` : confirmLabel}
          </button>
        ) : null}
      </div>
    </div>
  ) : null

  if (!hasTrigger && !open) return null

  return (
    <div ref={containerRef} className={hasTrigger ? 'relative inline-flex min-w-0' : 'contents'}>
      {hasTrigger ? (
        <button
          type='button'
          onClick={handleToggle}
          aria-expanded={open}
          aria-label={isIconOnly ? triggerLabel : undefined}
          title={isIconOnly ? triggerLabel : undefined}
          className={triggerClass}
        >
          {triggerIcon ? <AtomIcon name={triggerIcon} size={15} /> : null}
          {!isIconOnly ? <span>{triggerLabel}</span> : null}
        </button>
      ) : null}

      {open && isPopover && typeof document !== 'undefined'
        ? createPortal(
            <div className='aurora-overlay pointer-events-none'>
              <div
                ref={panelRef}
                role='dialog'
                aria-labelledby={title ? headingId : undefined}
                aria-label={title ? undefined : triggerLabel}
                className={`pointer-events-auto fixed z-50 flex ${POPOVER_SIZE[sizeKey] ?? POPOVER_SIZE.md} max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[var(--aurora-text)] shadow-2xl`}
                style={{
                  top: popoverBox?.top ?? 0,
                  left: popoverBox?.left ?? 0,
                  maxHeight: popoverBox?.maxHeight,
                  visibility: popoverBox ? 'visible' : 'hidden',
                  background: 'var(--aurora-panel)',
                  color: 'var(--aurora-text)',
                  backdropFilter: 'none',
                  WebkitBackdropFilter: 'none',
                }}
              >
                {header}
                {body}
                {footer}
              </div>
            </div>,
            popoverHost(containerRef.current)
          )
        : null}

      {open && isDrawer ? (
        <div
          className='fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs'
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose()
          }}
        >
          <div
            role='dialog'
            aria-modal='true'
            aria-labelledby={title ? headingId : undefined}
            aria-label={title ? undefined : triggerLabel}
            className={`aurora-g relative flex h-full w-full ${DRAWER_SIZE[sizeKey] ?? DRAWER_SIZE.md} flex-col overflow-hidden border-[var(--aurora-line)] border-l bg-[var(--aurora-panel)] shadow-2xl`}
          >
            {header}
            {body}
            {footer}
          </div>
        </div>
      ) : null}

      {open && !isPopover && !isDrawer ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs'
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose()
          }}
        >
          <div
            role='dialog'
            aria-modal='true'
            aria-labelledby={title ? headingId : undefined}
            aria-label={title ? undefined : triggerLabel}
            className={`aurora-g relative flex max-h-[85vh] w-full ${SIZE_CLASS[sizeKey] ?? SIZE_CLASS.md} !rounded-2xl flex-col overflow-hidden border border-[var(--aurora-line)] bg-[var(--aurora-panel)] shadow-2xl`}
          >
            {header}
            {body}
            {footer}
          </div>
        </div>
      ) : null}
    </div>
  )
}
