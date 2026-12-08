'use client'

import { useState } from 'react'
import { cn } from '@sim/emcn'
import {
  AtomCard,
  type AtomProps,
  bool,
  color,
  EmptyNote,
  isRec,
  itemsOf,
  list,
  pick,
  type Rec,
  seriesColor,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

type FilterChip = {
  key: string
  label: string
  accent: string
}

function normKey(v: unknown): string {
  return text(v).trim().toLowerCase()
}

export default function FilterableList({ props, emit }: AtomProps<'filterable_list'>) {
  const title = pick(props, 'title', 'heading')
  const items = itemsOf(props, 'items', 'rows', 'data')
  const rawField = text(props.filter_field).trim()
  const filterField = /^[A-Za-z_]{1,32}$/.test(rawField) ? rawField : 'status'
  const showCounts = bool(props.show_counts, true)
  const emptyText = text(props.empty_text, 'Nothing matches this filter.')
  const colorsMap: Rec = isRec(props.colors) ? props.colors : {}

  const chips: FilterChip[] = []
  const seen = new Set<string>()

  if (Array.isArray(props.filters)) {
    for (const raw of list(props.filters)) {
      const isObj = isRec(raw)
      const val = isObj ? raw.value : raw
      const k = normKey(val)
      if (!k || seen.has(k)) continue
      seen.add(k)
      const label = (isObj ? text(raw.label) : '') || text(val).trim()
      const explicitColor = isObj ? text(raw.color) : ''
      const mappedColor = text(colorsMap[label] ?? colorsMap[k])
      chips.push({
        key: k,
        label,
        accent: color(explicitColor || mappedColor, seriesColor(chips.length)),
      })
    }
  } else {
    for (const item of items) {
      const fv = item[filterField]
      const k = normKey(fv)
      if (!k || seen.has(k)) continue
      seen.add(k)
      const label = text(fv).trim()
      const mappedColor = text(colorsMap[label] ?? colorsMap[k])
      chips.push({
        key: k,
        label,
        accent: color(mappedColor, seriesColor(chips.length)),
      })
    }
  }

  const colorByKey = new Map(chips.map((c) => [c.key, c.accent]))
  const counts = new Map<string, number>()
  for (const item of items) {
    const k = normKey(item[filterField])
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1)
  }

  const [selectedKey, setSelectedKey] = useState<string>('')

  const visibleItems = selectedKey
    ? items.filter((item) => normKey(item[filterField]) === selectedKey)
    : items

  const selectFilter = (key: string) => {
    setSelectedKey(key)
    emit('change')
  }

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>{emptyText}</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-1.5' role='group' aria-label='Filter items'>
        <button
          type='button'
          aria-pressed={selectedKey === ''}
          onClick={() => selectFilter('')}
          className={cn(
            'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]',
            selectedKey === ''
              ? 'border-transparent bg-[var(--aurora-text)] text-[var(--aurora-panel)]'
              : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
          )}
        >
          <span>All</span>
          {showCounts ? <span className='opacity-75'>{items.length}</span> : null}
        </button>

        {chips.map((chip) => {
          const active = selectedKey === chip.key
          return (
            <button
              key={chip.key}
              type='button'
              aria-pressed={active}
              onClick={() => selectFilter(chip.key)}
              className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-semibold text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={
                active
                  ? { background: chip.accent, borderColor: chip.accent, color: '#fff' }
                  : {
                      background: `color-mix(in srgb, ${chip.accent} 10%, transparent)`,
                      borderColor: `color-mix(in srgb, ${chip.accent} 35%, transparent)`,
                      color: chip.accent,
                    }
              }
            >
              <span>{chip.label}</span>
              {showCounts ? <span className='opacity-80'>{counts.get(chip.key) ?? 0}</span> : null}
            </button>
          )
        })}
      </div>

      <div aria-live='polite' className='text-[12px] text-[var(--aurora-text3)]'>
        Showing {visibleItems.length} of {items.length}
      </div>

      {visibleItems.length > 0 ? (
        <ul className='flex flex-col gap-2'>
          {visibleItems.map((item, idx) => {
            const itemTitle = pick(item, 'title', 'name', 'label') || `Item ${idx + 1}`
            const detail = pick(item, 'detail', 'subtitle', 'description')
            const meta = text(item.meta)
            const icon = text(item.icon)
            const fv = text(item[filterField]).trim()
            const k = normKey(fv)
            const badgeColor = colorByKey.get(k) ?? 'var(--aurora-text3)'

            return (
              <li
                key={idx}
                className='flex min-w-0 items-center gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5'
              >
                {icon ? (
                  <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-inset)] text-[var(--aurora-text2)]'>
                    <AtomIcon name={icon} size={16} />
                  </span>
                ) : null}
                <div className='min-w-0 flex-1'>
                  <div className='truncate font-semibold text-[13.5px] text-[var(--aurora-text)]'>
                    {itemTitle}
                  </div>
                  {detail ? (
                    <div className='mt-0.5 text-[12.5px] text-[var(--aurora-text2)]'>{detail}</div>
                  ) : null}
                </div>
                {meta ? (
                  <span className='shrink-0 text-[12px] text-[var(--aurora-text3)]'>{meta}</span>
                ) : null}
                {fv ? (
                  <span
                    className='shrink-0 rounded-full px-2.5 py-0.5 font-semibold text-[11px] text-white'
                    style={{ background: badgeColor }}
                  >
                    {fv}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyNote>{emptyText}</EmptyNote>
      )}
    </AtomCard>
  )
}
