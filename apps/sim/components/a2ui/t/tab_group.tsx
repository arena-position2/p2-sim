'use client'

import { Children, useId } from 'react'
import {
  AtomCard,
  type AtomProps,
  bool,
  cnTab,
  EmptyNote,
  isRec,
  pick,
  Rich,
  rec,
  records,
  text,
  useAtomValue,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { AtomIcon } from '../shared/icon'

function optionValue(opt: Record<string, unknown>, index: number): string {
  return pick(opt, 'value', 'id', 'label', 'title') || String(index)
}

export default function TabGroup({ props, bindings, emit, children }: AtomProps<'tab_group'>) {
  const raw = rec(props)
  const options = records(props.options)
  const panels = isRec(props.panels) ? props.panels : {}
  const id = useId()

  const preselected = options.find((opt) => bool(opt.selected))
  const initial = preselected
    ? optionValue(preselected, options.indexOf(preselected))
    : options[0]
      ? optionValue(options[0], 0)
      : ''

  const [selected, setSelected] = useAtomValue<string>(
    typeof raw.value === 'string' ? raw.value : undefined,
    bindings?.value,
    initial
  )

  if (!options.length && !children) return null

  const activeIndex = Math.max(
    0,
    options.findIndex((opt, i) => optionValue(opt, i) === selected)
  )
  const currentOption = options[activeIndex]
  const currentKey = currentOption ? optionValue(currentOption, activeIndex) : selected
  const panelPayload = panels[currentKey]

  const hasPanelBlocks =
    hasBlocks(panelPayload) ||
    (isRec(panelPayload) && hasBlocks(panelPayload.blocks)) ||
    Boolean(currentOption && hasBlocks(currentOption.blocks))

  const panelText =
    (isRec(panelPayload) ? pick(panelPayload, 'content', 'body', 'text', 'description') : '') ||
    (currentOption ? pick(currentOption, 'content', 'body', 'text', 'description') : '')

  const renderPanel = hasPanelBlocks || Boolean(panelText)

  const handleSelect = (val: string) => {
    setSelected(val)
    emit('change')
  }

  const tablist = (
    <div
      role='tablist'
      aria-label={text(raw.title) || text(props.target) || 'Tab group'}
      className='flex flex-wrap items-center gap-1.5'
    >
      {options.map((opt, index) => {
        const val = optionValue(opt, index)
        const isActive = index === activeIndex
        const label = pick(opt, 'label', 'title', 'value') || `Option ${index + 1}`
        const icon = text(opt.icon)
        return (
          <button
            key={val}
            id={`${id}-tab-${index}`}
            type='button'
            role='tab'
            aria-selected={isActive}
            aria-controls={renderPanel ? `${id}-panel` : undefined}
            className={`${cnTab(isActive)} inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]`}
            onClick={() => handleSelect(val)}
          >
            {icon ? <AtomIcon name={icon} size={14} /> : null}
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )

  if (!renderPanel && !children) {
    return <div className='min-w-0'>{tablist}</div>
  }

  const childList = Children.toArray(children)
  const activeChild =
    childList.length > 0
      ? (childList[activeIndex] ?? <EmptyNote>No content for this tab yet.</EmptyNote>)
      : null

  if (!renderPanel && !text(raw.title) && childList.length > 0) {
    if (options.length <= 1) {
      return <div className='flex min-w-0 flex-col gap-5'>{activeChild}</div>
    }
    return (
      <div className='flex min-w-0 flex-col gap-5'>
        <div className='aurora-g !rounded-2xl flex min-w-0 items-center px-3 py-2'>{tablist}</div>
        <div
          role='tabpanel'
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${activeIndex}`}
          className='flex min-w-0 flex-col gap-5'
        >
          {activeChild}
        </div>
      </div>
    )
  }

  return (
    <AtomCard title={text(raw.title) || undefined} bodyClassName='flex flex-col gap-3'>
      {tablist}
      {renderPanel ? (
        <div
          role='tabpanel'
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${activeIndex}`}
          className='flex min-w-0 flex-col gap-3'
        >
          {hasBlocks(panelPayload) ? (
            <AtomBlocks blocks={panelPayload} />
          ) : isRec(panelPayload) && hasBlocks(panelPayload.blocks) ? (
            <AtomBlocks blocks={panelPayload.blocks} />
          ) : currentOption && hasBlocks(currentOption.blocks) ? (
            <AtomBlocks blocks={currentOption.blocks} />
          ) : (
            <Rich value={panelText} />
          )}
        </div>
      ) : null}
      {activeChild}
    </AtomCard>
  )
}
