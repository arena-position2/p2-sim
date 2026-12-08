'use client'

import { type DragEvent, type KeyboardEvent, useState } from 'react'
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  itemsOf,
  optNum,
  Pill,
  pick,
  rec,
  text,
  useAtomValue,
} from '../shared'

type SortableItem = {
  id: string
  label: string
  order: number
  group: string
  note: string
}

function parseItems(rawItems: Record<string, unknown>[]): SortableItem[] {
  const seen = new Set<string>()
  const parsed = rawItems.map((item, index) => {
    const baseId = text(item.id) || `item-${index}`
    let id = baseId
    let suffix = 1
    while (seen.has(id)) {
      id = `${baseId}-${suffix}`
      suffix += 1
    }
    seen.add(id)
    const label = pick(item, 'label', 'title', 'name', 'text') || id
    const order = optNum(item.order) ?? index
    return {
      id,
      label,
      order,
      group: text(item.group),
      note: pick(item, 'note', 'meta', 'subtitle'),
    }
  })
  return parsed.sort((a, b) => a.order - b.order)
}

export default function SortableList({ props, emit, bindings }: AtomProps<'sortable_list'>) {
  const raw = rec(props)
  const parsed = parseItems(itemsOf(raw, 'items'))
  const defaultIds = parsed.map((item) => item.id)
  const label = pick(raw, 'label', 'title')
  const emptyMessage = text(props.emptyMessage, 'Nothing to reorder.')

  const boundProp = Array.isArray(raw.value)
    ? raw.value.map((v) => text(v)).filter(Boolean)
    : undefined
  const [orderIds, setOrderIds] = useAtomValue<string[]>(
    boundProp,
    bindings?.value ?? bindings?.items,
    defaultIds
  )
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  if (!parsed.length) {
    return (
      <AtomCard eyebrow={label || undefined}>
        <EmptyNote>{emptyMessage}</EmptyNote>
      </AtomCard>
    )
  }

  const byId = new Map(parsed.map((item) => [item.id, item]))
  const orderedIds = [
    ...orderIds.filter((id) => byId.has(id)),
    ...defaultIds.filter((id) => !orderIds.includes(id)),
  ]
  const orderedItems = orderedIds
    .map((id) => byId.get(id))
    .filter((item): item is SortableItem => Boolean(item))

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= orderedIds.length)
      return
    const next = [...orderedIds]
    const [moved] = next.splice(fromIndex, 1)
    if (!moved) return
    next.splice(toIndex, 0, moved)
    setOrderIds(next)
    emit('change')
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === 'ArrowUp' && (event.altKey || event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      moveItem(index, index - 1)
    } else if (event.key === 'ArrowDown' && (event.altKey || event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      moveItem(index, index + 1)
    }
  }

  const handleDragStart = (id: string, event: DragEvent<HTMLLIElement>) => {
    setDraggedId(id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (id: string, event: DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    if (overId !== id) setOverId(id)
  }

  const handleDrop = (targetId: string, event: DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    const sourceId = draggedId ?? event.dataTransfer.getData('text/plain')
    setDraggedId(null)
    setOverId(null)
    if (!sourceId || sourceId === targetId) return
    const fromIndex = orderedIds.indexOf(sourceId)
    const toIndex = orderedIds.indexOf(targetId)
    moveItem(fromIndex, toIndex)
  }

  return (
    <AtomCard eyebrow={label || undefined}>
      <ol className='flex flex-col gap-1.5' aria-label={label || 'Sortable list'}>
        {orderedItems.map((item, index) => {
          const isDragging = draggedId === item.id
          const isOver = overId === item.id && draggedId !== item.id
          return (
            <li
              key={item.id}
              draggable
              onKeyDown={(event) => handleKeyDown(index, event)}
              onDragStart={(event) => handleDragStart(item.id, event)}
              onDragOver={(event) => handleDragOver(item.id, event)}
              onDragLeave={() => {
                if (overId === item.id) setOverId(null)
              }}
              onDrop={(event) => handleDrop(item.id, event)}
              onDragEnd={() => {
                setDraggedId(null)
                setOverId(null)
              }}
              className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                isOver
                  ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                  : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
              } ${isDragging ? 'opacity-50' : 'cursor-grab active:cursor-grabbing'}`}
            >
              <GripVertical aria-hidden className='size-4 shrink-0 text-[var(--aurora-text3)]' />
              <span className='min-w-0 flex-1 truncate font-medium text-[var(--aurora-text)]'>
                {item.label}
              </span>
              {item.group ? <Pill tone='neutral'>{item.group}</Pill> : null}
              {item.note ? (
                <span className='shrink-0 text-[12px] text-[var(--aurora-text3)]'>{item.note}</span>
              ) : null}
              <div className='flex shrink-0 items-center gap-0.5'>
                <button
                  type='button'
                  aria-label={`Move ${item.label} up`}
                  disabled={index === 0}
                  onClick={() => moveItem(index, index - 1)}
                  className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line)] hover:bg-[var(--aurora-inset)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <ChevronUp className='size-4' />
                </button>
                <button
                  type='button'
                  aria-label={`Move ${item.label} down`}
                  disabled={index === orderedItems.length - 1}
                  onClick={() => moveItem(index, index + 1)}
                  className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line)] hover:bg-[var(--aurora-inset)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <ChevronDown className='size-4' />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
