'use client'

import { ExternalLink } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  Pill,
  pick,
  Rich,
  rec,
  records,
  safeUrl,
  TONE,
  text,
} from '../shared'

type LayerStatus = 'present' | 'absent' | 'partial'

function normalizeStatus(value: unknown): LayerStatus {
  const s = text(value).trim().toLowerCase()
  if (s === 'absent' || s === 'missing' || s === 'none') return 'absent'
  if (s === 'partial' || s === 'limited') return 'partial'
  return 'present'
}

function LayerCell({
  cell,
  columnLabel,
  stretch,
  spanCount,
}: {
  cell: Record<string, unknown>
  columnLabel?: string
  stretch: boolean
  spanCount: number
}) {
  const status = normalizeStatus(cell.status)
  const field = text(cell.field)
  const note = text(cell.note)

  const frameClass =
    status === 'absent'
      ? `border-dashed ${TONE.error.border} bg-transparent`
      : status === 'partial'
        ? `${TONE.warning.border} ${TONE.warning.bg}`
        : `${TONE.success.border} bg-[var(--aurora-glass2)]`

  return (
    <div
      className={`min-w-0 rounded-lg border p-2.5 ${frameClass}`}
      style={stretch ? { gridColumn: `span ${spanCount} / span ${spanCount}` } : undefined}
    >
      <div className='mb-1 flex flex-wrap items-center justify-between gap-1.5'>
        {columnLabel ? (
          <span className='font-mono font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
            {columnLabel}
          </span>
        ) : (
          <span />
        )}
        {status !== 'present' ? (
          <Pill tone={status === 'absent' ? 'error' : 'warning'}>{status}</Pill>
        ) : null}
      </div>
      {field ? (
        <div
          className={`font-mono font-semibold text-[12px] leading-snug ${
            status === 'absent'
              ? 'text-[var(--aurora-text3)] line-through decoration-current/40'
              : 'text-[var(--aurora-text)]'
          }`}
        >
          {field}
        </div>
      ) : null}
      {note ? (
        <Rich
          value={note}
          className={`mt-1 text-[12px] leading-relaxed ${
            status === 'absent' ? 'text-[var(--aurora-text3)] italic' : 'text-[var(--aurora-text2)]'
          }`}
        />
      ) : null}
    </div>
  )
}

function AxisCaption({ label }: { label: string }) {
  return (
    <div className='flex items-center gap-2 py-1 font-mono font-semibold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.1em]'>
      <span aria-hidden className='inline-block h-px w-4 bg-[var(--aurora-line2)]' />
      <span>{label}</span>
    </div>
  )
}

export default function LayerStack({ props, children, emit }: AtomProps<'layer_stack'>) {
  const title = text(props.title)
  const eyebrow = text(props.eyebrow)
  const dek = text(props.dek)
  const caption = text(props.caption)
  const order =
    text(props.order, 'bottom_up').toLowerCase() === 'top_down' ? 'top_down' : 'bottom_up'
  const topLabel = text(props.top_label)
  const baseLabel = text(props.base_label)
  const layers = records(props.layers)
  const columns = records(props.columns)
  const source = isRec(props.source) ? props.source : null
  const sourceUrl = source ? safeUrl(source.url) : undefined
  const sourceTitle = source ? pick(source, 'title', 'label', 'publication') : ''
  const sourceMeta = source
    ? [text(source.author), text(source.publication), text(source.published)]
        .filter(Boolean)
        .join(' · ')
    : ''

  if (!layers.length) {
    return (
      <AtomCard
        eyebrow={eyebrow || undefined}
        title={title || 'Layer stack'}
        subtitle={dek || undefined}
      >
        <EmptyNote>No layers defined.</EmptyNote>
        {children}
      </AtomCard>
    )
  }

  const prepared = layers.map((layer, index) => ({
    index,
    badge: text(layer.badge) || String(index + 1),
    name: pick(layer, 'name', 'title', 'label') || `Layer ${index + 1}`,
    status: normalizeStatus(layer.status),
    field: text(layer.field),
    note: text(layer.note),
    examples: list(layer.examples)
      .map((ex) => text(ex).trim())
      .filter(Boolean),
    cells: Array.isArray(layer.cells) ? records(layer.cells) : [],
  }))

  const maxCells = prepared.reduce((acc, item) => Math.max(acc, item.cells.length), 0)
  const ncols = Math.max(columns.length, maxCells, 1)
  const colLabels = Array.from({ length: ncols }, (_, idx) =>
    columns[idx] ? pick(columns[idx], 'label', 'title', 'name') : ''
  )
  const visual = order === 'bottom_up' ? [...prepared].reverse() : prepared

  const gridTemplate = `minmax(6.5rem, 9.5rem) repeat(${ncols}, minmax(0, 1fr))`

  return (
    <AtomCard
      eyebrow={eyebrow || undefined}
      title={title || undefined}
      subtitle={dek || undefined}
      footer={
        source && (sourceTitle || sourceMeta) ? (
          <div className='flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--aurora-text3)]'>
            <div className='min-w-0'>
              {sourceUrl && sourceUrl !== '#' ? (
                <a
                  href={sourceUrl}
                  target={/^https:/i.test(sourceUrl) ? '_blank' : undefined}
                  rel={/^https:/i.test(sourceUrl) ? 'noopener noreferrer' : undefined}
                  onClick={() => emit('press')}
                  className='inline-flex items-center gap-1 font-medium text-[var(--aurora-accent)] hover:underline'
                >
                  <span>{sourceTitle || 'Source'}</span>
                  <ExternalLink aria-hidden className='size-3' />
                </a>
              ) : (
                <span className='font-medium text-[var(--aurora-text2)]'>{sourceTitle}</span>
              )}
              {sourceMeta ? <span className='ml-2'>{sourceMeta}</span> : null}
            </div>
          </div>
        ) : undefined
      }
      bodyClassName='flex flex-col gap-3'
    >
      {caption ? (
        <Rich value={caption} className='text-[13px] text-[var(--aurora-text2)] leading-relaxed' />
      ) : null}

      <div className={ncols > 1 ? 'overflow-x-auto' : undefined}>
        <div style={ncols > 1 ? { minWidth: `${9 + ncols * 11}rem` } : undefined}>
          {columns.length > 0 ? (
            <div
              className='mb-2 grid items-end gap-3'
              style={{ gridTemplateColumns: gridTemplate }}
            >
              <div />
              {Array.from({ length: ncols }, (_, idx) => {
                const col = columns[idx] ?? rec(null)
                const colAccent = color(col.accent, 'var(--aurora-accent)')
                return (
                  <div
                    key={idx}
                    className='border-b-2 px-2 pb-1 font-bold font-mono text-[11px] uppercase tracking-[0.08em]'
                    style={{ color: colAccent, borderColor: colAccent }}
                  >
                    {colLabels[idx] || `Column ${idx + 1}`}
                  </div>
                )
              })}
            </div>
          ) : null}

          {topLabel ? <AxisCaption label={topLabel} /> : null}

          <div className='flex flex-col gap-2'>
            {visual.map((layer) => {
              const cells = layer.cells.length
                ? layer.cells
                : [{ field: layer.field, note: layer.note, status: layer.status }]
              const stretch = cells.length === 1 && ncols > 1
              const stripeColor =
                layer.status === 'absent'
                  ? TONE.error.solid
                  : layer.status === 'partial'
                    ? TONE.warning.solid
                    : TONE.success.solid

              return (
                <div
                  key={layer.index}
                  className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-3'
                  style={{ borderLeftWidth: 3, borderLeftColor: stripeColor }}
                >
                  <div
                    className='grid items-start gap-3'
                    style={{ gridTemplateColumns: gridTemplate }}
                  >
                    <div className='flex min-w-0 flex-col gap-0.5 pt-0.5'>
                      <span className='font-bold font-mono text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'>
                        {layer.badge}
                      </span>
                      <span className='break-words font-mono font-semibold text-[13px] text-[var(--aurora-text)] leading-snug'>
                        {layer.name}
                      </span>
                    </div>

                    {cells.map((cell, cIdx) => (
                      <LayerCell
                        key={cIdx}
                        cell={cell}
                        columnLabel={ncols > 1 && !stretch ? colLabels[cIdx] : undefined}
                        stretch={stretch}
                        spanCount={ncols}
                      />
                    ))}
                  </div>

                  {layer.examples.length ? (
                    <div className='mt-2.5 flex flex-wrap gap-1.5 border-[var(--aurora-line)] border-t pt-2'>
                      {layer.examples.map((ex, eIdx) => (
                        <span
                          key={eIdx}
                          className='rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-0.5 font-mono text-[11px] text-[var(--aurora-text2)]'
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>

          {baseLabel ? <AxisCaption label={baseLabel} /> : null}
        </div>
      </div>

      {children}
    </AtomCard>
  )
}
