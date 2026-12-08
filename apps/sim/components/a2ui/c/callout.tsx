'use client'

import { AlertOctagon, AlertTriangle, Info, Lightbulb } from 'lucide-react'
import { type AtomProps, color, Rich, rec, TONE, type Tone, text } from '../shared'
import { AtomIcon } from '../shared/icon'

const KIND_MAP: Record<string, { tone: Tone; Icon: typeof Info; role: 'note' | 'alert' }> = {
  info: { tone: 'info', Icon: Info, role: 'note' },
  warning: { tone: 'warning', Icon: AlertTriangle, role: 'alert' },
  tip: { tone: 'success', Icon: Lightbulb, role: 'note' },
  danger: { tone: 'error', Icon: AlertOctagon, role: 'alert' },
}

export default function Callout({ props }: AtomProps<'callout'>) {
  const raw = rec(props)
  const kind = text(props.kind, 'info').toLowerCase()
  const config = KIND_MAP[kind] ?? KIND_MAP.info
  const tone = TONE[config.tone]
  const title = text(props.title)
  const body = text(props.text)
  const customIcon = text(raw.icon)
  const customBorder = raw.color ? color(raw.color) : undefined

  if (!title && !body) return null

  const { Icon } = config

  return (
    <aside
      role={config.role}
      className={`min-w-0 rounded-r-xl border border-l-4 px-4 py-3.5 ${tone.bg} ${tone.border}`}
      style={{ borderLeftColor: customBorder ?? tone.solid }}
    >
      <div className='flex items-start gap-3'>
        <span
          className={`mt-0.5 shrink-0 ${tone.text}`}
          style={customBorder ? { color: customBorder } : undefined}
        >
          {customIcon ? (
            <AtomIcon name={customIcon} size={18} />
          ) : (
            <Icon className='size-[18px]' aria-hidden />
          )}
        </span>
        <div className='min-w-0 flex-1'>
          {title ? (
            <div
              className={`mb-1 font-semibold text-[14px] leading-snug ${tone.text}`}
              style={customBorder ? { color: customBorder } : undefined}
            >
              {title}
            </div>
          ) : null}
          {body ? (
            <Rich value={body} className='text-[13.5px] text-[var(--aurora-text)] leading-6' />
          ) : null}
        </div>
      </div>
    </aside>
  )
}
