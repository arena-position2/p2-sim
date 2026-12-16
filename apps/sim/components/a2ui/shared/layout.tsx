'use client'

import { Children, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@sim/emcn'
import { clamp, isRec, num, text } from './coerce'

/** One child's footprint in the grid: columns and rows it spans. */
type Span = { col: number; row: number }

export type ChildGridOptions = {
  /** Equal columns, 1–12. Ignored when template gives the column count. */
  cols?: unknown
  /** "equal" (default), "row" (flex toolbar/button row), "bento", "sidebar-left", "sidebar-right", a ratio such as "2:1" or "1:2:1", or fr/px/rem/% tracks. */
  layout?: unknown
  /** Per-child spans in child order: a number (column span) or {col, row}. */
  spans?: unknown
  /** Height of one grid row, e.g. "180px"; bento defaults to "minmax(160px, auto)". */
  rowHeight?: unknown
  gap?: string
  align?: unknown
  /** Flex justify for layout: "row": "start" | "center" | "end" | "between" | "around". */
  justify?: unknown
  /** Whether a flex row wraps on small screens (default true). */
  wrap?: unknown
  /** Shared height for a split whose panes must match, e.g. min(760px, calc(100dvh - 6.5rem)). */
  height?: unknown
}

const ALIGN_CLASS: Record<string, string> = {
  top: 'items-start',
  start: 'items-start',
  center: 'items-center',
  bottom: 'items-end',
  end: 'items-end',
  stretch: 'items-stretch',
}

const JUSTIFY_CLASS: Record<string, string> = {
  start: 'justify-start',
  left: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  right: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
}

const PRESET_TEMPLATES: Record<string, string[]> = {
  'master-detail': ['minmax(260px, 340px)', 'minmax(0, 1fr)'],
  'sidebar-left': ['minmax(320px, 1fr)', 'minmax(0, 2.2fr)'],
  'sidebar-right': ['minmax(0, 2.2fr)', 'minmax(320px, 1fr)'],
  'split-left': ['minmax(0, 1fr)', 'minmax(0, 2fr)'],
  'split-right': ['minmax(0, 2fr)', 'minmax(0, 1fr)'],
  'holy-grail': ['minmax(240px, 1fr)', 'minmax(0, 2.5fr)', 'minmax(240px, 1fr)'],
  chat: ['minmax(260px, 340px)', 'minmax(0, 1fr)'],
}

const TRACK = /^\d+(\.\d+)?(fr|px|rem|em|%)$/

/** Bento footprints for one cycle of children: a 2×2 feature tile, then singles and a wide tile. */
const BENTO_PATTERN: Record<number, Span[]> = {
  2: [
    { col: 2, row: 1 },
    { col: 1, row: 2 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
  ],
  3: [
    { col: 2, row: 2 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
    { col: 2, row: 1 },
  ],
  4: [
    { col: 2, row: 2 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
    { col: 2, row: 1 },
    { col: 1, row: 1 },
    { col: 1, row: 1 },
  ],
}

/** Column tracks for a layout value, or null when it is not a template (equal or bento columns). */
function templateTracks(layout: string): string[] | null {
  const preset = PRESET_TEMPLATES[layout]
  if (preset) return preset
  if (/^\d+(\.\d+)?(:\d+(\.\d+)?)+$/.test(layout))
    return layout.split(':').map((part) => `${part}fr`)
  const tracks = layout.split(/\s+/).filter(Boolean)
  if (tracks.length > 1 && tracks.length <= 12 && tracks.every((track) => TRACK.test(track)))
    return tracks
  return null
}

function spanOf(value: unknown): Span | null {
  if (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) {
    const col = Math.round(num(value, 1))
    return { col, row: 1 }
  }
  if (isRec(value)) {
    return {
      col: Math.round(num(value.col ?? value.cols ?? value.span, 1)),
      row: Math.round(num(value.row ?? value.rows, 1)),
    }
  }
  return null
}

/**
 * Lays json-render children out in a responsive CSS grid: equal columns, ratio templates, sidebars, or a bento
 * pattern, with optional per-child column and row spans. Collapses to one column below the breakpoint, where
 * spans are ignored so nothing overflows on a phone.
 */
/**
 * Equal columns from the grid's own width. Viewport `sm:`/`lg:` stay at one column inside a
 * narrow preview, and a repeat renders as one React child whose cards must be the grid items.
 */
export function equalColumnClass(cols: number): string {
  if (cols >= 6) return 'grid-cols-1 @[32rem]:grid-cols-2 @[48rem]:grid-cols-3 @[72rem]:grid-cols-6'
  if (cols >= 5) return 'grid-cols-1 @[32rem]:grid-cols-2 @[48rem]:grid-cols-3 @[64rem]:grid-cols-5'
  if (cols >= 4) return 'grid-cols-1 @[32rem]:grid-cols-2 @[48rem]:grid-cols-3 @[64rem]:grid-cols-4'
  if (cols >= 3) return 'grid-cols-1 @[34rem]:grid-cols-2 @[52rem]:grid-cols-3'
  return 'grid-cols-1 @[34rem]:grid-cols-2'
}

/** A CSS length the layout may apply as a height. Rejects anything that is not a size expression. */
export function cssLength(value: unknown): string {
  const raw = text(value).trim()
  if (!raw || raw.length > 96) return ''
  if (!/^[\d\s.+*/,()a-z%-]+$/i.test(raw)) return ''
  return raw
}

export function ChildGrid({
  children,
  options,
}: {
  children: ReactNode
  options: ChildGridOptions
}) {
  const items = Children.toArray(children)
  const layout = text(options.layout, 'equal').trim().toLowerCase()
  const gap = options.gap ?? '1rem'
  const height = cssLength(options.height)

  if (layout === 'row' || layout === 'flex' || layout === 'toolbar') {
    const justify = JUSTIFY_CLASS[text(options.justify, 'start').toLowerCase()] ?? 'justify-start'
    const rowAlign = ALIGN_CLASS[text(options.align, 'center').toLowerCase()] ?? 'items-center'
    const wrap = options.wrap === false ? 'flex-nowrap' : 'flex-wrap'
    return (
      <div className={cn('flex min-w-0 flex-row', wrap, rowAlign, justify)} style={{ gap }}>
        {items}
      </div>
    )
  }

  const bento = layout === 'bento'
  const tracks = templateTracks(layout)
  const cols = tracks ? tracks.length : clamp(Math.round(num(options.cols, bento ? 3 : 1)), 1, 12)
  const explicitSpans = Array.isArray(options.spans) ? options.spans : []
  const rowHeight = text(options.rowHeight).trim()
  const safeRowHeight = /^[\w\s.,%()-]+$/.test(rowHeight) ? rowHeight : ''
  const autoRows = safeRowHeight || (bento ? 'minmax(160px, auto)' : '')
  const isSidebar =
    layout === 'master-detail' ||
    layout === 'chat' ||
    layout === 'sidebar-left' ||
    layout === 'sidebar-right' ||
    layout === 'holy-grail'
  const stretch =
    Boolean(height) ||
    (!isSidebar &&
      (text(options.align).trim() === '' || text(options.align).toLowerCase() === 'stretch'))
  const alignKey = text(options.align, stretch ? 'stretch' : 'top').toLowerCase()
  const align = ALIGN_CLASS[alignKey] ?? (stretch ? 'items-stretch' : 'items-start')

  if (cols === 1 && !explicitSpans.length) {
    return (
      <div className='flex w-full min-w-0 flex-col' style={{ gap }}>
        {items.map((child, index) => (
          <div key={index} className='w-full min-w-0'>
            {child}
          </div>
        ))}
      </div>
    )
  }

  // Size columns from this grid, not the browser. A repeat is one React child that returns a
  // fragment of cards; wrapping that child in a div makes every card one stacked cell.
  if (!tracks && !bento && !explicitSpans.length) {
    return (
      <div className='@container w-full min-w-0'>
        <div
          className={cn('grid w-full min-w-0 [&>*]:min-w-0', equalColumnClass(cols), align)}
          style={{ gap, ...(height ? { height } : {}) }}
        >
          {items}
        </div>
      </div>
    )
  }

  const pattern = bento ? (BENTO_PATTERN[clamp(cols, 2, 4)] ?? BENTO_PATTERN[3]) : null
  const resolvedTracks = (tracks ?? Array.from({ length: cols }, () => '1fr')).map((track) =>
    track.startsWith('minmax(') ? track : `minmax(0, ${track})`
  )
  const gridStyle = {
    gap,
    '--a2ui-cols': resolvedTracks.join(' '),
    ...(autoRows ? { '--a2ui-rows': autoRows } : {}),
    ...(height ? { height, gridAutoRows: 'minmax(0, 1fr)' } : {}),
  } as CSSProperties

  // Container-query breakpoints so a 2-col form inside a narrow sidebar automatically collapses to 1 column.
  const tier = cols >= 5 ? 'xl' : cols >= 3 || isSidebar ? 'lg' : 'md'
  const gridColsClass =
    tier === 'xl'
      ? '@[920px]:[grid-template-columns:var(--a2ui-cols)]'
      : tier === 'lg'
        ? '@[680px]:[grid-template-columns:var(--a2ui-cols)]'
        : '@[440px]:[grid-template-columns:var(--a2ui-cols)]'
  const autoRowsClass = autoRows
    ? tier === 'xl'
      ? '@[920px]:[grid-auto-rows:var(--a2ui-rows)]'
      : tier === 'lg'
        ? '@[680px]:[grid-auto-rows:var(--a2ui-rows)]'
        : '@[440px]:[grid-auto-rows:var(--a2ui-rows)]'
    : ''
  const denseClass =
    bento || explicitSpans.length
      ? tier === 'xl'
        ? '@[920px]:grid-flow-row-dense'
        : tier === 'lg'
          ? '@[680px]:grid-flow-row-dense'
          : '@[440px]:grid-flow-row-dense'
      : ''
  const cellSpanClass =
    tier === 'xl'
      ? '@[920px]:[grid-column:var(--a2ui-col)] @[920px]:[grid-row:var(--a2ui-row)]'
      : tier === 'lg'
        ? '@[680px]:[grid-column:var(--a2ui-col)] @[680px]:[grid-row:var(--a2ui-row)]'
        : '@[440px]:[grid-column:var(--a2ui-col)] @[440px]:[grid-row:var(--a2ui-row)]'

  return (
    <div className='@container min-w-0'>
      <div
        className={cn('grid min-w-0 grid-cols-1', gridColsClass, autoRowsClass, denseClass, align)}
        style={gridStyle}
      >
        {items.map((child, index) => {
          const span = spanOf(explicitSpans[index]) ??
            (pattern ? pattern[index % pattern.length] : null) ?? { col: 1, row: 1 }
          const col = clamp(span.col, 1, cols)
          const row = clamp(span.row, 1, 6)
          const cellStyle = {
            '--a2ui-col': `span ${col} / span ${col}`,
            '--a2ui-row': `span ${row} / span ${row}`,
          } as CSSProperties
          return (
            <div
              key={index}
              className={cn(
                'flex min-w-0 flex-col',
                cellSpanClass,
                stretch ? '[&>*]:min-h-0 [&>*]:flex-1' : '',
                height ? 'h-full min-h-0' : ''
              )}
              style={cellStyle}
            >
              {child}
            </div>
          )
        })}
      </div>
    </div>
  )
}
