'use client'

import { useId, useState } from 'react'
import { AtomCard, type AtomProps, cnTab, pick, Rich, records, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'

export default function Tabs({ props, emit }: AtomProps<'tabs'>) {
  const tabs = records(props.tabs)
  const [active, setActive] = useState(0)
  const id = useId()
  if (!tabs.length) return null
  const current = tabs[Math.min(active, tabs.length - 1)]
  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div role='tablist' className='flex flex-wrap gap-1.5'>
        {tabs.map((tab, index) => (
          <button
            key={index}
            type='button'
            role='tab'
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel`}
            className={cnTab(index === active)}
            onClick={() => {
              setActive(index)
              emit('change')
            }}
          >
            {pick(tab, 'label', 'title', 'name') || `Tab ${index + 1}`}
          </button>
        ))}
      </div>
      <div
        role='tabpanel'
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className='flex min-w-0 flex-col gap-3'
      >
        {hasBlocks(current.blocks) ? (
          <AtomBlocks blocks={current.blocks} />
        ) : text(current.code) ? (
          <pre className='overflow-x-auto rounded-xl bg-[var(--aurora-inset)] p-3 font-mono text-[12px] text-[var(--aurora-text)]'>
            {text(current.code)}
          </pre>
        ) : (
          <Rich value={pick(current, 'content', 'body', 'text')} />
        )}
      </div>
    </AtomCard>
  )
}
