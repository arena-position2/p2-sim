'use client'

import { useMemo, useState } from 'react'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  list,
  optNum,
  pick,
  type Rec,
  text,
} from '../shared'

type TreeNode = {
  id: string
  label: string
  children: TreeNode[]
}

function parseNodes(raw: unknown, prefix = 'n'): TreeNode[] {
  return list(raw)
    .map((item, idx) => {
      const id = `${prefix}-${idx}`
      if (isRec(item)) {
        const label = pick(item, 'text', 'label', 'question', 'title', 'name') || `Node ${idx + 1}`
        const children = parseNodes(item.children ?? item.branches, id)
        return { id, label, children }
      }
      const label = text(item)
      return label ? { id, label, children: [] } : null
    })
    .filter((n): n is TreeNode => n !== null)
}

function collectStats(
  nodes: TreeNode[],
  depth = 1
): { count: number; maxDepth: number; maxLabel: number; branchIds: string[] } {
  let count = 0
  let maxDepth = 0
  let maxLabel = 0
  const branchIds: string[] = []
  for (const node of nodes) {
    count += 1
    maxDepth = Math.max(maxDepth, depth)
    maxLabel = Math.max(maxLabel, node.label.length)
    if (node.children.length) {
      branchIds.push(node.id)
      const sub = collectStats(node.children, depth + 1)
      count += sub.count
      maxDepth = Math.max(maxDepth, sub.maxDepth)
      maxLabel = Math.max(maxLabel, sub.maxLabel)
      branchIds.push(...sub.branchIds)
    }
  }
  return { count, maxDepth, maxLabel, branchIds }
}

type PositionedNode = {
  id: string
  label: string
  x: number
  y: number
  isLeaf: boolean
  parentX?: number
  parentY?: number
}

function layoutTidyTree(roots: TreeNode[]): {
  nodes: PositionedNode[]
  width: number
  height: number
} {
  const nodeW = 136
  const nodeH = 42
  const gapX = 18
  const gapY = 44
  let leafIndex = 0
  const placed: PositionedNode[] = []
  let maxY = 0

  function place(node: TreeNode, depth: number, parentX?: number, parentY?: number): number {
    const y = 20 + depth * (nodeH + gapY)
    maxY = Math.max(maxY, y + nodeH + 20)
    let x: number
    if (!node.children.length) {
      x = 20 + leafIndex * (nodeW + gapX) + nodeW / 2
      leafIndex += 1
    } else {
      const childXs = node.children.map((c) => place(c, depth + 1, undefined, y + nodeH))
      x = (childXs[0] + childXs[childXs.length - 1]) / 2
      for (const p of placed) {
        if (node.children.some((c) => c.id === p.id)) {
          p.parentX = x
        }
      }
    }
    placed.push({
      id: node.id,
      label: node.label,
      x,
      y,
      isLeaf: !node.children.length,
      parentX,
      parentY,
    })
    return x
  }

  for (const root of roots) place(root, 0)
  const width = Math.max(320, leafIndex * (nodeW + gapX) + 40)
  return { nodes: placed, width, height: Math.max(120, maxY) }
}

function OutlineNode({
  node,
  expanded,
  onToggle,
  onSelect,
}: {
  node: TreeNode
  expanded: Set<string>
  onToggle: (id: string) => void
  onSelect: () => void
}) {
  if (!node.children.length) {
    return (
      <li>
        <button
          type='button'
          onClick={onSelect}
          className='my-1 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] px-3 py-2 text-left font-medium text-[13px] text-[var(--aurora-done)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <CheckCircle2 className='size-4 shrink-0' />
          <span className='min-w-0 break-words'>{node.label}</span>
        </button>
      </li>
    )
  }

  const isOpen = expanded.has(node.id)
  return (
    <li className='my-1'>
      <button
        type='button'
        aria-expanded={isOpen}
        onClick={() => onToggle(node.id)}
        className='flex w-full cursor-pointer items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-left font-semibold text-[13px] text-[var(--aurora-text)] transition-colors hover:border-[var(--aurora-line2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        <ChevronRight
          className={`size-4 shrink-0 text-[var(--aurora-text3)] transition-transform ${isOpen ? 'rotate-90' : ''}`}
        />
        <span className='min-w-0 break-words'>{node.label}</span>
      </button>
      {isOpen ? (
        <ul className='mt-1 ml-3.5 border-[var(--aurora-line2)] border-l pl-3.5'>
          {node.children.map((child) => (
            <OutlineNode
              key={child.id}
              node={child}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

function SrTreeList({ nodes }: { nodes: TreeNode[] }) {
  return (
    <ul className='sr-only'>
      {nodes.map((node) => (
        <li key={node.id}>
          {node.label}
          {node.children.length ? <SrTreeList nodes={node.children} /> : null}
        </li>
      ))}
    </ul>
  )
}

export default function DecisionTree({ props, emit }: AtomProps<'decision_tree'>) {
  const raw = props as Rec
  const title = text(props.title)
  const layout = text(props.layout, 'outline').toLowerCase()
  const version = optNum(props.version)

  const nodes = useMemo(() => parseNodes(props.nodes ?? raw.tree), [props.nodes, raw.tree])
  const stats = useMemo(() => collectStats(nodes), [nodes])

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(nodes.map((n) => n.id)))

  if (!nodes.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No decision nodes provided.</EmptyNote>
      </AtomCard>
    )
  }

  const wantsTree = layout === 'tree'
  const canRenderTree =
    wantsTree && stats.count <= 31 && stats.maxDepth <= 6 && stats.maxLabel <= 32
  const notes: string[] = []
  if (wantsTree && !canRenderTree) {
    notes.push('Tree exceeds visual layout bounds; showing interactive outline.')
  }
  if (version && version > 1) {
    notes.push(`Rendered using decision_tree v1 layout (requested v${Math.floor(version)}).`)
  }

  const toggleNode = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    emit('select')
  }

  const allOpen = stats.branchIds.length > 0 && stats.branchIds.every((id) => expanded.has(id))

  const actions =
    !canRenderTree && stats.branchIds.length > 0 ? (
      <button
        type='button'
        onClick={() => {
          setExpanded(allOpen ? new Set() : new Set(stats.branchIds))
          emit('change')
        }}
        className='cursor-pointer rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-semibold text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
      >
        {allOpen ? 'Collapse all' : 'Expand all'}
      </button>
    ) : undefined

  if (canRenderTree) {
    const diagram = layoutTidyTree(nodes)
    const nodeW = 136
    const nodeH = 42
    return (
      <AtomCard
        title={title || undefined}
        footer={
          notes.length ? (
            <p className='text-[12px] text-[var(--aurora-text3)]'>{notes.join(' ')}</p>
          ) : undefined
        }
      >
        <div className='overflow-x-auto'>
          <svg
            viewBox={`0 0 ${diagram.width} ${diagram.height}`}
            className='mx-auto block h-auto w-full min-w-[300px] max-w-full'
            role='img'
            aria-label={title || 'Decision tree'}
          >
            {diagram.nodes.map((n) => {
              if (n.parentX === undefined || n.parentY === undefined) return null
              const midY = (n.parentY + n.y) / 2
              return (
                <path
                  key={`edge-${n.id}`}
                  d={`M${n.parentX},${n.parentY} C${n.parentX},${midY} ${n.x},${midY} ${n.x},${n.y}`}
                  fill='none'
                  stroke='var(--aurora-line2)'
                  strokeWidth={1.5}
                />
              )
            })}
            {diagram.nodes.map((n) => (
              <g key={n.id} transform={`translate(${n.x - nodeW / 2}, ${n.y})`}>
                <rect
                  width={nodeW}
                  height={nodeH}
                  rx={10}
                  fill={n.isLeaf ? 'var(--aurora-done-bg)' : 'var(--aurora-glass2)'}
                  stroke={n.isLeaf ? 'var(--aurora-done)' : 'var(--aurora-line2)'}
                  strokeWidth={1.25}
                />
                <text
                  x={nodeW / 2}
                  y={nodeH / 2 + 4}
                  textAnchor='middle'
                  fontSize={11}
                  fontWeight={n.isLeaf ? 600 : 700}
                  fill={n.isLeaf ? 'var(--aurora-done)' : 'var(--aurora-text)'}
                >
                  {n.label.length > 20 ? `${n.label.slice(0, 19)}…` : n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <SrTreeList nodes={nodes} />
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      actions={actions}
      footer={
        notes.length ? (
          <p className='text-[12px] text-[var(--aurora-text3)]'>{notes.join(' ')}</p>
        ) : undefined
      }
    >
      <ul className='space-y-0.5'>
        {nodes.map((node) => (
          <OutlineNode
            key={node.id}
            node={node}
            expanded={expanded}
            onToggle={toggleNode}
            onSelect={() => emit('select')}
          />
        ))}
      </ul>
    </AtomCard>
  )
}
