'use client'

import { Moon, Sun } from 'lucide-react'
import { type AtomProps, color, rec, text, useAtomValue } from '../shared'

export default function ThemeToggle({ props, bindings, emit }: AtomProps<'theme_toggle'>) {
  const raw = rec(props)
  const initialMode = text(props.initial, 'light').toLowerCase() === 'dark' ? 'dark' : 'light'
  const propValue =
    raw.value !== undefined
      ? text(raw.value).toLowerCase() === 'dark'
        ? 'dark'
        : 'light'
      : undefined
  const [mode, setMode] = useAtomValue<string>(propValue, bindings?.value, initialMode)

  const isDark = mode === 'dark'
  const labelDark = text(props.label_dark, '🌙')
  const labelLight = text(props.label_light, '☀️')
  const darkSurface = color(props.dark_bg, '#0f172a')

  const handleToggle = () => {
    const next = isDark ? 'light' : 'dark'
    setMode(next)
    emit('change')
  }

  return (
    <div className='inline-flex items-center'>
      <button
        type='button'
        role='switch'
        aria-checked={isDark}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={handleToggle}
        className='inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[var(--aurora-line)] px-3.5 py-2 font-medium text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        style={
          isDark
            ? { background: darkSurface, color: '#f1f5f9', borderColor: 'rgba(255,255,255,0.16)' }
            : { background: 'var(--aurora-glass2)', color: 'var(--aurora-text)' }
        }
      >
        <span
          aria-hidden
          className='inline-flex size-6 items-center justify-center rounded-full'
          style={{
            background: isDark ? 'rgba(255,255,255,0.12)' : 'var(--aurora-selected)',
            color: isDark ? '#fde68a' : 'var(--aurora-accent)',
          }}
        >
          {isDark ? <Moon className='size-3.5' /> : <Sun className='size-3.5' />}
        </span>
        <span>{isDark ? labelLight : labelDark}</span>
        <span className='text-[12px] opacity-75'>{isDark ? 'Dark' : 'Light'}</span>
      </button>
    </div>
  )
}
