'use client'

import type { CSSProperties, ReactNode } from 'react'
import '@/app/app-builder/aurora.css'
import { type ThemeOverride, themeVars } from '@/lib/app-builder/revise'

/**
 * Aurora tokens only exist under `[data-aurora-listing]`.
 * Light tokens are the default. Dark tokens apply when the account theme puts `dark` on `<html>`
 * (`sim-theme`: light, dark, or system). This frame does not force either one.
 */
export function AuroraSpecFrame({
  theme,
  children,
  className,
}: {
  theme?: ThemeOverride
  children: ReactNode
  className?: string
}) {
  return (
    <div
      data-aurora-listing=''
      className={`flex h-full min-h-full w-full flex-col bg-[var(--aurora-bg)] text-[var(--aurora-text)] ${className ?? ''}`}
      style={themeVars(theme ?? {}) as CSSProperties}
    >
      <div className='aurora-detail min-h-0 flex-1 overflow-y-auto p-6'>{children}</div>
    </div>
  )
}
