'use client'

import { type AtomProps, color, pick, Rich, rec, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

function paneBackground(custom: unknown, fallback: string): string {
  const raw = text(custom).trim()
  if (!raw) return fallback
  const safe = color(raw, '')
  if (!safe) return fallback
  return `color-mix(in srgb, ${safe} 16%, var(--aurora-glass2))`
}

export default function SplitPane({ props, children }: AtomProps<'split_pane'>) {
  const raw = rec(props)
  const left = rec(props.left)
  const right = rec(props.right)

  const leftBg = paneBackground(left.bg ?? left.background ?? raw.left_bg, 'var(--aurora-glass2)')
  const rightBg = paneBackground(
    right.bg ?? right.background ?? raw.right_bg,
    'var(--aurora-panel)'
  )

  const leftHasBlocks = hasBlocks(left.blocks)
  const rightHasBlocks = hasBlocks(right.blocks)
  const leftText = pick(left, 'content', 'text', 'body')
  const rightText = pick(right, 'content', 'text', 'body')
  const leftTitle = pick(left, 'title', 'heading')
  const rightTitle = pick(right, 'title', 'heading')

  const hasLeft = leftHasBlocks || Boolean(leftText) || Boolean(leftTitle)
  const hasRight = rightHasBlocks || Boolean(rightText) || Boolean(rightTitle)

  if (!hasLeft && !hasRight && !children) return null

  return (
    <div className='flex min-w-0 flex-col gap-3'>
      {hasLeft || hasRight ? (
        <div className='grid min-w-0 grid-cols-1 overflow-hidden rounded-2xl border border-[var(--aurora-line)] sm:grid-cols-2'>
          <div className='flex min-w-0 flex-col gap-3 p-5' style={{ background: leftBg }}>
            {leftTitle ? (
              <h3 className='font-semibold text-[15px] text-[var(--aurora-text)]'>{leftTitle}</h3>
            ) : null}
            {leftHasBlocks ? <AtomBlocks blocks={left.blocks} /> : null}
            {leftText ? <Rich value={leftText} className='text-[var(--aurora-text2)]' /> : null}
          </div>
          <div
            className='flex min-w-0 flex-col gap-3 border-[var(--aurora-line)] border-t p-5 sm:border-t-0 sm:border-l'
            style={{ background: rightBg }}
          >
            {rightTitle ? (
              <h3 className='font-semibold text-[15px] text-[var(--aurora-text)]'>{rightTitle}</h3>
            ) : null}
            {rightHasBlocks ? <AtomBlocks blocks={right.blocks} /> : null}
            {rightText ? <Rich value={rightText} className='text-[var(--aurora-text2)]' /> : null}
          </div>
        </div>
      ) : null}
      {children}
    </div>
  )
}
