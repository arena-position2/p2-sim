'use client'

import { Children } from 'react'
import { cn } from '@sim/emcn'
import { type AtomProps, clamp, length, num, pick, type Rec, Rich, records, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { ChildGrid, cssLength } from '../shared/layout'

const COLS_CLASS: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-2 lg:grid-cols-5',
  6: 'sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
}

const ALIGN_CLASS: Record<string, string> = {
  top: 'items-start',
  center: 'items-center',
  stretch: 'items-stretch',
}

export default function Columns({ props, children }: AtomProps<'columns'>) {
  const raw = props as Rec
  const items = records(props.items)
  const explicitCols = props.cols ?? raw.columns
  const parsedCols =
    explicitCols !== undefined && explicitCols !== null ? Math.round(num(explicitCols, 1)) : null
  const itemCols = clamp(parsedCols ?? Math.min(6, Math.max(2, items.length || 2)), 2, 6)
  const layoutName = text(raw.layout).trim().toLowerCase()
  const gridLayout = raw.layout !== undefined || raw.spans !== undefined || (parsedCols ?? 1) > 1
  const gap = length(props.gap, gridLayout ? '1rem' : '1.25rem')
  const align = ALIGN_CLASS[text(props.align, 'top').toLowerCase()] ?? 'items-start'
  const height = cssLength(raw.height)

  if (layoutName === 'panel') {
    const kids = Children.toArray(children)
    if (!kids.length) return null
    const headCount = clamp(Math.round(num(raw.pin_head, 0)), 0, kids.length)
    const footCount = clamp(Math.round(num(raw.pin_foot, 0)), 0, kids.length - headCount)
    const head = kids.slice(0, headCount)
    const foot = footCount > 0 ? kids.slice(kids.length - footCount) : []
    const body = kids.slice(headCount, kids.length - footCount)
    const inset = text(raw.pad).trim().toLowerCase() === 'inset'
    return (
      <div className='flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)]'>
        {head.length > 0 ? (
          <div className={inset ? 'flex shrink-0 flex-col gap-2.5 px-3.5 pt-3.5 pb-2' : 'shrink-0'}>
            {head}
          </div>
        ) : null}
        {body.length > 0 ? (
          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto has-[[data-panel-fill]]:overflow-hidden [&>*:has([data-panel-fill])]:flex [&>*:has([data-panel-fill])]:min-h-0 [&>*:has([data-panel-fill])]:flex-1 [&>*:has([data-panel-fill])]:shrink [&>*:has([data-panel-fill])]:flex-col [&>*]:shrink-0 [&>[data-panel-fill]]:shrink'>
            {body}
          </div>
        ) : null}
        {foot.length > 0 ? (
          <div className={inset ? 'shrink-0 px-3.5 pt-1 pb-3.5' : 'shrink-0'}>{foot}</div>
        ) : null}
      </div>
    )
  }

  if (!items.length && !children) return null

  return (
    <div className='flex min-w-0 flex-col gap-5'>
      {items.length ? (
        <div
          className={cn(
            'grid min-w-0 grid-cols-1',
            COLS_CLASS[itemCols] ?? 'sm:grid-cols-2',
            align
          )}
          style={{ gap }}
        >
          {items.map((item, index) => {
            const nested = item.blocks ?? item.content
            const title = pick(item, 'title', 'label', 'name')
            const body = pick(item, 'body', 'text', 'description')
            return (
              <div key={index} className='flex min-w-0 flex-col gap-3'>
                {hasBlocks(nested) ? (
                  <AtomBlocks blocks={nested} />
                ) : Array.isArray(nested) && nested.length ? (
                  <AtomBlocks blocks={nested} />
                ) : (
                  <>
                    {title ? (
                      <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
                        {title}
                      </div>
                    ) : null}
                    {body ? <Rich value={body} /> : null}
                  </>
                )}
              </div>
            )
          })}
        </div>
      ) : null}
      {children ? (
        <ChildGrid
          options={{
            cols: parsedCols ?? 1,
            layout: raw.layout,
            spans: raw.spans,
            rowHeight: raw.row_height,
            gap,
            align: height ? 'stretch' : props.align,
            justify: raw.justify,
            wrap: raw.wrap,
            height,
          }}
        >
          {children}
        </ChildGrid>
      ) : null}
    </div>
  )
}
