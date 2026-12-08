'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  pick,
  type Rec,
  records,
  text,
} from '../shared'

type TreeNode = {
  id: string
  name: string
  isDir: boolean
  meta: string
  children: TreeNode[]
}

function normalizeNodes(raw: unknown, prefix = 'n'): TreeNode[] {
  return records(raw).map((item: Rec, idx) => {
    const id = `${prefix}-${idx}`
    const name = pick(item, 'name', 'label', 'title') || 'unnamed'
    const rawChildren = Array.isArray(item.children) ? item.children : []
    const typeStr = text(item.type).toLowerCase()
    const isDir =
      typeStr === 'dir' ||
      typeStr === 'folder' ||
      typeStr === 'directory' ||
      rawChildren.length > 0 ||
      name.endsWith('/')
    const meta = pick(item, 'badge', 'size', 'meta', 'description')
    return {
      id,
      name,
      isDir,
      meta,
      children: rawChildren.length > 0 ? normalizeNodes(rawChildren, id) : [],
    }
  })
}

function TreeRow({
  node,
  depth,
  collapsed,
  selectedId,
  onToggle,
  onSelect,
}: {
  node: TreeNode
  depth: number
  collapsed: Set<string>
  selectedId: string | null
  onToggle: (id: string) => void
  onSelect: (id: string) => void
}) {
  const isCollapsed = collapsed.has(node.id)
  const isSelected = selectedId === node.id

  return (
    <li
      role='treeitem'
      aria-expanded={node.isDir ? !isCollapsed : undefined}
      aria-selected={isSelected}
    >
      <button
        type='button'
        onClick={() => {
          if (node.isDir) onToggle(node.id)
          else onSelect(node.id)
        }}
        className={cn(
          'flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-left font-mono text-[12.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
          isSelected
            ? 'bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'
            : 'text-[var(--aurora-text2)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {node.isDir ? (
          <>
            {isCollapsed ? (
              <ChevronRight className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
            ) : (
              <ChevronDown className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
            )}
            {isCollapsed ? (
              <Folder className='size-3.5 shrink-0 text-[var(--aurora-c2)]' />
            ) : (
              <FolderOpen className='size-3.5 shrink-0 text-[var(--aurora-c2)]' />
            )}
          </>
        ) : (
          <>
            <span className='inline-block size-3.5 shrink-0' aria-hidden />
            <FileText className='size-3.5 shrink-0 text-[var(--aurora-text3)]' />
          </>
        )}
        <span
          className={cn(
            'min-w-0 flex-1 truncate',
            node.isDir && 'font-semibold text-[var(--aurora-text)]'
          )}
        >
          {node.name}
        </span>
        {node.meta ? (
          <span className='shrink-0 text-[11px] text-[var(--aurora-text3)]'>{node.meta}</span>
        ) : null}
      </button>
      {node.isDir && !isCollapsed && node.children.length > 0 ? (
        <ul role='group'>
          {node.children.map((child) => (
            <TreeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              collapsed={collapsed}
              selectedId={selectedId}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

export default function FileTree({ props, emit }: AtomProps<'file_tree'>) {
  const title = pick(props, 'title', 'root', 'label')
  const rawNodes = Array.isArray(props.nodes)
    ? props.nodes
    : isRec(props.nodes)
      ? [props.nodes]
      : Array.isArray(props.items)
        ? props.items
        : Array.isArray(props.files)
          ? props.files
          : []
  const nodes = normalizeNodes(rawNodes)
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const handleToggle = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSelect = (id: string) => {
    setSelectedId(id)
    emit('select')
  }

  if (!nodes.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No files in tree.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined}>
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-2'>
        <ul aria-label={title || 'File tree'} className='flex flex-col gap-0.5'>
          {nodes.map((node) => (
            <TreeRow
              key={node.id}
              node={node}
              depth={0}
              collapsed={collapsed}
              selectedId={selectedId}
              onToggle={handleToggle}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      </div>
    </AtomCard>
  )
}
