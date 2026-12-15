'use client'

import { Printer } from 'lucide-react'
import { type AtomProps, bool, color, text } from '../shared'

const ALIGN_MAP: Record<string, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
}

const SIZE_MAP: Record<string, string> = {
  sm: 'px-3.5 py-1.5 text-[12px]',
  md: 'px-5 py-2.5 text-[14px]',
  lg: 'px-6 py-3 text-[15px]',
}

export default function PrintButton({ props, emit }: AtomProps<'print_button'>) {
  const label = text(props.label, 'Print this page')
  const align = ALIGN_MAP[text(props.align, 'left').toLowerCase()] ?? ALIGN_MAP.left
  const size = SIZE_MAP[text(props.size, 'md').toLowerCase()] ?? SIZE_MAP.md
  const showIcon = bool(props.icon, true)
  const hasCustomAccent = Boolean(text(props.accent).trim())
  const accent = color(props.accent)

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      try {
        window.print()
      } catch {
        // Ignore print errors in sandboxed/headless environments
      }
    }
    emit('press')
  }

  return (
    <div className={`flex min-w-0 ${align}`}>
      <button
        type='button'
        onClick={handlePrint}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2 ${size}`}
        style={
          hasCustomAccent
            ? {
                background: accent,
                boxShadow: `0 4px 14px color-mix(in srgb, ${accent} 32%, transparent)`,
              }
            : {
                background: 'var(--aurora-grad-primary)',
                boxShadow: '0 4px 14px rgba(var(--aurora-glow), 0.28)',
              }
        }
      >
        {showIcon ? <Printer className='size-4 shrink-0' aria-hidden /> : null}
        <span>{label}</span>
      </button>
    </div>
  )
}
