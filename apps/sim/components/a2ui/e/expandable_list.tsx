'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  pick,
  type Rec,
  rec,
  records,
} from '../shared'

const MAX_DEPTH = 12

function collectBranchPaths(nodes: Rec[], prefix = '', depth = 0): string[] {
  if (depth >= MAX_DEPTH) return []
  const paths: string[] = []
  nodes.forEach((node, index) => {
    const path = prefix ? `${prefix}.${index}` : `${index}`
    const children = Array.isArray(node.children) ? records(node.children) : []
    if (children.length > 0) {
      paths.push(path)
      paths.push(...collectBranchPaths(children, path, depth + 1))
    }
  })
  return paths
}

export default function ExpandableList({ props, emit }: AtomProps<'expandable_list'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading')
  const items = itemsOf(raw, 'items')
  const allBranches = collectBranchPaths(items)
  const [openPaths, setOpenPaths] = useState<Set<string>>(() => new Set())

  const toggle = (path: string) => {
    setOpenPaths((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
    emit('change')
  }

  const allExpanded = allBranches.length > 0 && allBranches.every((p) => openPaths.has(p))

  const renderNodes = (nodes: Rec[], prefix = '', depth = 0) => {
    if (depth >= MAX_DEPTH || nodes.length === 0) return null
    return (
      <ul
        className={
          depth > 0
            ? 'mt-1 ml-3 space-y-1 border-[var(--aurora-line2)] border-l border-dashed pl-3'
            : 'space-y-1'
        }
      >
        {nodes.map((node, index) => {
          const path = prefix ? `${prefix}.${index}` : `${index}`
          const label = pick(node, 'text', 'label', 'title', 'name') || `Item ${index + 1}`
          const children = Array.isArray(node.children) ? records(node.children) : []
          const hasChildren = children.length > 0 && depth + 1 < MAX_DEPTH
          const isOpen = openPaths.has(path)

          return (
            <li key={path} className='min-w-0'>
              {hasChildren ? (
                <>
                  <button
                    type='button'
                    aria-expanded={isOpen}
                    onClick={() => toggle(path)}
                    className='flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left font-medium text-[14px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-glass2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                  >
                    <ChevronRight
                      className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
                    />
                    <span className='min-w-0 flex-1 break-words'>{label}</span>
                    <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>
                      {children.length}
                    </span>
                  </button>
                  {isOpen ? renderNodes(children, path, depth + 1) : null}
                </>
              ) : (
                <div className='flex items-start gap-2.5 px-2 py-1.5 text-[14px] text-[var(--aurora-text2)]'>
                  <span
                    aria-hidden
                    className='mt-2 size-1.5 shrink-0 rounded-full bg-[var(--aurora-text3)]'
                  />
                  <span className='min-w-0 break-words'>{label}</span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      actions={
        allBranches.length > 0 ? (
          <button
            type='button'
            onClick={() => {
              setOpenPaths(allExpanded ? new Set() : new Set(allBranches))
              emit('change')
            }}
            className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        ) : undefined
      }
    >
      {items.length === 0 ? <EmptyNote>No items to display.</EmptyNote> : renderNodes(items)}
    </AtomCard>
  )
}
