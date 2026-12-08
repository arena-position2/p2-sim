'use client'

import { Keyboard } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, itemsOf, list, pick, text } from '../shared'

export default function ShortcutLegend({ props }: AtomProps<'shortcut_legend'>) {
  const title = text(props.title)
  const items = itemsOf(props, 'items', 'shortcuts')

  if (!items.length) {
    return (
      <AtomCard title={title || 'Keyboard Shortcuts'}>
        <EmptyNote>No keyboard shortcuts defined.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      actions={
        title ? <Keyboard aria-hidden className='size-4 text-[var(--aurora-text3)]' /> : undefined
      }
    >
      <ul className='grid grid-cols-1 gap-x-6 sm:grid-cols-2'>
        {items.map((item, idx) => {
          const keys = list(item.keys ?? item.key ?? item.combo)
            .map((k) => text(k))
            .filter(Boolean)
          const action =
            pick(item, 'action', 'description', 'label', 'title', 'name') || `Shortcut ${idx + 1}`

          return (
            <li
              key={idx}
              className='flex min-w-0 items-center justify-between gap-3 border-[var(--aurora-line)] border-b py-2.5 last:border-b-0'
            >
              <span className='min-w-0 truncate text-[13px] text-[var(--aurora-text2)]'>
                {action}
              </span>
              {keys.length ? (
                <span className='flex shrink-0 items-center gap-1'>
                  {keys.map((k, kIdx) => (
                    <span key={kIdx} className='inline-flex items-center gap-1'>
                      {kIdx > 0 ? (
                        <span aria-hidden className='text-[11px] text-[var(--aurora-text3)]'>
                          +
                        </span>
                      ) : null}
                      <kbd className='inline-flex min-w-[24px] items-center justify-center rounded-md border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono font-semibold text-[11px] text-[var(--aurora-text)] shadow-[0_1px_0_var(--aurora-line2)]'>
                        {k}
                      </kbd>
                    </span>
                  ))}
                </span>
              ) : null}
            </li>
          )
        })}
      </ul>
    </AtomCard>
  )
}
