'use client'

import { cn } from '@sim/emcn'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  isRec,
  list,
  pick,
  type Rec,
  text,
} from '../shared'

const BEAM_CSS = `
@keyframes a2ui-flow_connector-dash {
  from { stroke-dashoffset: 24; }
  to { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-a2ui-motion], [data-a2ui-motion] * { animation: none !important; }
}
`

function FlowNode({ node, accent, dark }: { node: unknown; accent: string; dark: boolean }) {
  if (isRec(node)) {
    const rec: Rec = node
    const role = text(rec.role)
    const name = pick(rec, 'name', 'label', 'title', 'id') || 'Node'
    const detail = pick(rec, 'detail', 'subtitle', 'description')

    return (
      <div
        className={cn(
          'flex min-w-0 flex-col rounded-xl border px-3.5 py-2.5',
          dark
            ? 'border-white/15 bg-white/5 text-white'
            : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
        )}
        style={{ borderLeftWidth: '3px', borderLeftColor: accent }}
      >
        {role ? (
          <span
            className='font-semibold text-[10px] uppercase tracking-[0.08em]'
            style={{ color: accent }}
          >
            {role}
          </span>
        ) : null}
        <span className='font-semibold text-[13.5px] leading-snug'>{name}</span>
        {detail ? (
          <span
            className={cn(
              'mt-0.5 text-[12px]',
              dark ? 'text-slate-300' : 'text-[var(--aurora-text2)]'
            )}
          >
            {detail}
          </span>
        ) : null}
      </div>
    )
  }

  const label = text(node) || 'Node'
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3.5 py-1.5 font-semibold text-[13px]',
        dark
          ? 'border-white/15 bg-white/10 text-white'
          : 'border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)]'
      )}
      style={{ boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${accent} 25%, transparent)` }}
    >
      {label}
    </span>
  )
}

function BeamArrow({ label, accent, dark }: { label: string; accent: string; dark: boolean }) {
  return (
    <div className='inline-flex items-center gap-1.5 px-0.5'>
      <svg
        aria-hidden
        width='36'
        height='14'
        viewBox='0 0 36 14'
        className='shrink-0 overflow-visible'
      >
        <line
          x1='0'
          y1='7'
          x2='28'
          y2='7'
          stroke={accent}
          strokeWidth='2'
          strokeDasharray='4 4'
          strokeLinecap='round'
          style={{ animation: 'a2ui-flow_connector-dash 1.1s linear infinite' }}
        />
        <polyline
          points='24,3 31,7 24,11'
          fill='none'
          stroke={accent}
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
      {label ? (
        <span
          className={cn(
            'whitespace-nowrap rounded-full px-2 py-0.5 font-medium text-[11px]',
            dark
              ? 'bg-white/10 text-slate-200'
              : 'bg-[var(--aurora-inset)] text-[var(--aurora-text2)]'
          )}
        >
          {label}
        </span>
      ) : null}
    </div>
  )
}

export default function FlowConnector({ props }: AtomProps<'flow_connector'>) {
  const accent = color(props.color)
  const dark = text(props.theme).toLowerCase() === 'dark'

  const rawNodes = Array.isArray(props.nodes) && props.nodes.length > 0 ? props.nodes : null
  const connectors = list(props.connectors).map((c) => text(c))

  const nodes: unknown[] = rawNodes
    ? rawNodes
    : [props.from, props.to].filter((v) => v !== undefined && v !== null && v !== '')

  const edgeLabels: string[] = rawNodes ? connectors : [text(props.label)]

  if (!nodes.length) {
    return (
      <AtomCard>
        <EmptyNote>No flow nodes provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      className={dark ? '!bg-[#0f172a] !border-white/10' : undefined}
      bodyClassName='flex flex-wrap items-center gap-y-3 gap-x-2'
    >
      <style href='a2ui-flow-connector' precedence='default'>
        {BEAM_CSS}
      </style>
      <div data-a2ui-motion className='flex flex-wrap items-center gap-x-2 gap-y-3'>
        {nodes.map((node, idx) => (
          <div key={idx} className='inline-flex items-center gap-2'>
            <FlowNode node={node} accent={accent} dark={dark} />
            {idx < nodes.length - 1 ? (
              <BeamArrow label={edgeLabels[idx] ?? ''} accent={accent} dark={dark} />
            ) : null}
          </div>
        ))}
      </div>
    </AtomCard>
  )
}
