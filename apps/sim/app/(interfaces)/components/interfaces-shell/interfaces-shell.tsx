'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { DesktopTitleBarLane } from '@/app/_shell/desktop-title-bar'
import { SupportFooter } from '@/app/(auth)/components'
import { LogoShell } from '@/app/(landing)/components/logo-shell'

/**
 * Chrome for the `(interfaces)` route group (chat + resume) — the lightweight,
 * logo-only frame their entry/gate screens wear (chat email / password auth, the
 * embedded SSO gate, the "chat unavailable" message, and the resume gate).
 *
 * Generated GUI apps (`/gui-apps`) skip LogoShell: AppHeader is the only top bar.
 * Chat and resume still use LogoShell because their live UI covers this frame
 * with a full-screen overlay.
 */
interface InterfacesShellProps {
  children: ReactNode
}

function isGuiAppsPath(pathname: string): boolean {
  return pathname === '/gui-apps' || pathname.startsWith('/gui-apps/')
}

export function InterfacesShell({ children }: InterfacesShellProps) {
  const pathname = usePathname() ?? ''
  if (isGuiAppsPath(pathname)) {
    return (
      <div className='light desktop-title-bar-page relative flex flex-col bg-(--bg) text-(--text-primary)'>
        <DesktopTitleBarLane />
        <main className='flex flex-1 flex-col'>{children}</main>
      </div>
    )
  }

  return <LogoShell footer={<SupportFooter position='static' />}>{children}</LogoShell>
}
