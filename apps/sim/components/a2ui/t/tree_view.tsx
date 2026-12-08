'use client'

import { type KeyboardEvent, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react'
import { AtomCard, type AtomProps, bool, EmptyNote, isRec, list, pick, rec, text } from '../shared'
import { AtomIcon } from '../shared/icon'

type TreeNode = {
  id: string
  label: string
  icon: string
  meta: string
  defaultExpanded: boolean
  children: TreeNode[]
}

type VisibleRow = {
  node: TreeNode
  depth: number
  parentId: string | null
}

function parseNodes(raw: unknown, prefix = 'n'): TreeNode[] {
  return list(raw).flatMap((item, index): TreeNode[] => {
    if (!isRec(item)) {
      const label = text(item)
      if (!label) return []
      return [
        {
          id: `${prefix}-${index}`,
          label,
          icon: '',
          meta: '',
          defaultExpanded: true,
          children: [],
        },
      ]
    }
    const label = pick(item, 'label', 'name', 'title')
    const children = parseNodes(item.children ?? item.nodes ?? item.items, `${prefix}-${index}`)
    if (!label && !children.length) return []
    return [
      {
        id: `${prefix}-${index}`,
        label: label || `Node ${index + 1}`,
        icon: text(item.icon),
        meta: text(item.meta ?? item.badge ?? item.info),
        defaultExpanded: bool(item.expanded, true),
        children,
      },
    ]
  })
}

function collectInitialExpanded(nodes: TreeNode[], target: Set<string>) {
  for (const node of nodes) {
    if (node.children.length > 0 && node.defaultExpanded) {
      target.add(node.id)
    }
    collectInitialExpanded(node.children, target)
  }
}

function collectAllBranchIds(nodes: TreeNode[], target: string[]) {
  for (const node of nodes) {
    if (node.children.length > 0) {
      target.push(node.id)
      collectAllBranchIds(node.children, target)
    }
  }
}

function flattenVisible(
  nodes: TreeNode[],
  expanded: Set<string>,
  depth = 0,
  parentId: string | null = null
): VisibleRow[] {
  const rows: VisibleRow[] = []
  for (const node of nodes) {
    rows.push({ node, depth, parentId })
    if (node.children.length > 0 && expanded.has(node.id)) {
      rows.push(...flattenVisible(node.children, expanded, depth + 1, node.id))
    }
  }
  return rows
}

export default function TreeView({ props, emit }: AtomProps<'tree_view'>) {
  const raw = rec(props)
  const title = text(props.title)
  const tree = useMemo(() => parseNodes(props.nodes ?? raw.items), [props.nodes, raw.items])

  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const initial = new Set<string>()
    collectInitialExpanded(tree, initial)
    return initial
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [focusedId, setFocusedId] = useState<string | null>(() => tree[0]?.id ?? null)
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const visibleRows = useMemo(() => flattenVisible(tree, expanded), [tree, expanded])
  const branchIds = useMemo(() => {
    const ids: string[] = []
    collectAllBranchIds(tree, ids)
    return ids
  }, [tree])

  if (!tree.length) {
    return <EmptyNote>No tree nodes provided.</EmptyNote>
  }

  const focusNode = (id: string) => {
    setFocusedId(id)
    rowRefs.current[id]?.focus()
  }

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSelect = (node: TreeNode) => {
    setSelectedId(node.id)
    setFocusedId(node.id)
    if (node.children.length > 0) {
      toggleExpand(node.id)
    }
    emit('change')
  }

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    row: VisibleRow,
    rowIndex: number
  ) => {
    const { node, parentId } = row
    const isBranch = node.children.length > 0
    const isOpen = expanded.has(node.id)

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault()
        const next = visibleRows[rowIndex + 1]
        if (next) focusNode(next.node.id)
        break
      }
      case 'ArrowUp': {
        event.preventDefault()
        const prev = visibleRows[rowIndex - 1]
        if (prev) focusNode(prev.node.id)
        break
      }
      case 'ArrowRight': {
        event.preventDefault()
        if (isBranch && !isOpen) {
          toggleExpand(node.id)
        } else if (isBranch && isOpen && node.children[0]) {
          focusNode(node.children[0].id)
        }
        break
      }
      case 'ArrowLeft': {
        event.preventDefault()
        if (isBranch && isOpen) {
          toggleExpand(node.id)
        } else if (parentId) {
          focusNode(parentId)
        }
        break
      }
      case 'Home': {
        event.preventDefault()
        if (visibleRows[0]) focusNode(visibleRows[0].node.id)
        break
      }
      case 'End': {
        event.preventDefault()
        const last = visibleRows[visibleRows.length - 1]
        if (last) focusNode(last.node.id)
        break
      }
      case 'Enter':
      case ' ': {
        event.preventDefault()
        handleSelect(node)
        break
      }
      default:
        break
    }
  }

  const allExpanded = branchIds.length > 0 && branchIds.every((id) => expanded.has(id))

  return (
    <AtomCard
      title={title || undefined}
      actions={
        branchIds.length > 0 ? (
          <button
            type='button'
            onClick={() => setExpanded(allExpanded ? new Set() : new Set(branchIds))}
            className='cursor-pointer rounded-lg px-2 py-1 font-medium text-[11px] text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        ) : undefined
      }
    >
      <div role='tree' aria-label={title || 'Tree view'} className='flex flex-col gap-0.5'>
        {visibleRows.map((row, index) => {
          const { node, depth } = row
          const isBranch = node.children.length > 0
          const isOpen = expanded.has(node.id)
          const isSelected = selectedId === node.id
          const isFocused = focusedId === node.id || (!focusedId && index === 0)

          return (
            <button
              key={node.id}
              ref={(el) => {
                rowRefs.current[node.id] = el
              }}
              type='button'
              role='treeitem'
              aria-level={depth + 1}
              aria-expanded={isBranch ? isOpen : undefined}
              aria-selected={isSelected}
              tabIndex={isFocused ? 0 : -1}
              onClick={() => handleSelect(node)}
              onFocus={() => setFocusedId(node.id)}
              onKeyDown={(event) => handleKeyDown(event, row, index)}
              className={`flex w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-lg py-1.5 pr-2.5 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                isSelected
                  ? 'bg-[var(--aurora-selected)] text-[var(--aurora-text)]'
                  : 'text-[var(--aurora-text)] hover:bg-[var(--aurora-glass2)]'
              }`}
              style={{ paddingLeft: `${8 + depth * 18}px` }}
            >
              <span
                aria-hidden
                className='inline-flex size-4 shrink-0 items-center justify-center text-[var(--aurora-text3)]'
              >
                {isBranch ? (
                  isOpen ? (
                    <ChevronDown className='size-3.5' />
                  ) : (
                    <ChevronRight className='size-3.5' />
                  )
                ) : null}
              </span>
              <span
                aria-hidden
                className='inline-flex size-4 shrink-0 items-center justify-center text-[var(--aurora-text2)]'
              >
                {node.icon ? (
                  <AtomIcon name={node.icon} size={14} />
                ) : isBranch ? (
                  isOpen ? (
                    <FolderOpen className='size-3.5 text-[var(--aurora-accent)]' />
                  ) : (
                    <Folder className='size-3.5 text-[var(--aurora-accent)]' />
                  )
                ) : (
                  <FileText className='size-3.5 text-[var(--aurora-text3)]' />
                )}
              </span>
              <span className='min-w-0 flex-1 truncate font-medium'>{node.label}</span>
              {node.meta ? (
                <span className='shrink-0 font-mono text-[11px] text-[var(--aurora-text3)]'>
                  {node.meta}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </AtomCard>
  )
}
