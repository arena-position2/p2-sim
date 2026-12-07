'use client'

import { useMemo, useState } from 'react'
import { cn } from '@sim/emcn'
import { CornerDownLeft, Search } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  pick,
  type Rec,
  records,
  text,
  useAtomValue,
} from '../shared'
import { AtomIcon } from '../shared/icon'

type CommandItem = {
  id: string
  label: string
  description: string
  shortcut: string
  category: string
  icon: string
}

export default function CommandPalette({ props, bindings, emit }: AtomProps<'command_palette'>) {
  const raw = props as Rec
  const placeholder = text(raw.placeholder, 'Search commands…')
  const title = text(raw.title)

  const commands = useMemo<CommandItem[]>(
    () =>
      records(props.commands)
        .map((cmd, idx) => ({
          id: pick(cmd, 'id') || `cmd-${idx}`,
          label: pick(cmd, 'label', 'name', 'text', 'title'),
          description: pick(cmd, 'description', 'subtitle', 'hint'),
          shortcut: pick(cmd, 'shortcut', 'key', 'keys'),
          category: pick(cmd, 'category', 'group') || 'General',
          icon: pick(cmd, 'icon'),
        }))
        .filter((c) => c.label),
    [props.commands]
  )

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [lastExecuted, setLastExecuted] = useState<string>('')
  const [, setValue] = useAtomValue<string>(text(raw.value) || undefined, bindings?.value, '')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.shortcut.toLowerCase().includes(q)
    )
  }, [commands, query])

  const groups = useMemo(() => {
    const order: string[] = []
    const map = new Map<string, Array<CommandItem & { flatIndex: number }>>()
    filtered.forEach((item, flatIndex) => {
      if (!map.has(item.category)) {
        map.set(item.category, [])
        order.push(item.category)
      }
      map.get(item.category)?.push({ ...item, flatIndex })
    })
    return order.map((category) => ({ category, items: map.get(category) ?? [] }))
  }, [filtered])

  const execute = (cmd: CommandItem) => {
    setLastExecuted(cmd.label)
    setValue(cmd.id)
    emit('press')
  }

  if (!commands.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No commands configured.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      bodyClassName='flex flex-col gap-0 overflow-hidden rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-panel)]'
    >
      <div className='flex items-center gap-2.5 border-[var(--aurora-line)] border-b px-3.5 py-2.5'>
        <Search className='size-4 shrink-0 text-[var(--aurora-text3)]' aria-hidden />
        <input
          type='search'
          value={query}
          placeholder={placeholder}
          aria-label='Search commands'
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIndex((prev) => Math.max(0, prev - 1))
            } else if (e.key === 'Enter' && filtered[activeIndex]) {
              e.preventDefault()
              execute(filtered[activeIndex])
            }
          }}
          className='min-w-0 flex-1 bg-transparent text-[14px] text-[var(--aurora-text)] outline-none placeholder:text-[var(--aurora-text3)]'
        />
        <kbd className='hidden rounded border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--aurora-text3)] sm:inline-block'>
          ESC
        </kbd>
      </div>

      <div className='max-h-72 overflow-y-auto' role='listbox' aria-label='Commands'>
        {groups.length ? (
          groups.map(({ category, items }) => (
            <div key={category}>
              <div className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-bold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.07em]'>
                {category}
              </div>
              {items.map((cmd) => {
                const isActive = cmd.flatIndex === activeIndex
                return (
                  <button
                    key={cmd.id}
                    type='button'
                    role='option'
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(cmd.flatIndex)}
                    onClick={() => execute(cmd)}
                    className={cn(
                      'flex w-full items-center gap-2.5 border-[var(--aurora-line)]/50 border-b px-3.5 py-2.5 text-left transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-inset',
                      isActive ? 'bg-[var(--aurora-selected)]' : 'hover:bg-[var(--aurora-glass2)]'
                    )}
                  >
                    {cmd.icon ? (
                      <AtomIcon name={cmd.icon} size={15} className='text-[var(--aurora-text2)]' />
                    ) : null}
                    <span className='shrink-0 font-medium text-[13px] text-[var(--aurora-text)]'>
                      {cmd.label}
                    </span>
                    {cmd.description ? (
                      <span className='min-w-0 flex-1 truncate text-[12px] text-[var(--aurora-text3)]'>
                        {cmd.description}
                      </span>
                    ) : (
                      <span className='flex-1' />
                    )}
                    {cmd.shortcut ? (
                      <kbd className='shrink-0 rounded border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--aurora-text2)]'>
                        {cmd.shortcut}
                      </kbd>
                    ) : isActive ? (
                      <CornerDownLeft
                        className='size-3.5 shrink-0 text-[var(--aurora-text3)]'
                        aria-hidden
                      />
                    ) : null}
                  </button>
                )
              })}
            </div>
          ))
        ) : (
          <div className='px-4 py-6 text-center text-[13px] text-[var(--aurora-text3)]'>
            No commands match &ldquo;{query}&rdquo;
          </div>
        )}
      </div>

      {lastExecuted ? (
        <div className='flex items-center justify-between border-[var(--aurora-line)] border-t bg-[var(--aurora-glass2)] px-3.5 py-2 text-[12px] text-[var(--aurora-text2)]'>
          <span>
            Ran <span className='font-semibold text-[var(--aurora-text)]'>{lastExecuted}</span>
          </span>
          <button
            type='button'
            onClick={() => setLastExecuted('')}
            className='text-[11px] text-[var(--aurora-text3)] hover:text-[var(--aurora-text)]'
          >
            Clear
          </button>
        </div>
      ) : null}
    </AtomCard>
  )
}
