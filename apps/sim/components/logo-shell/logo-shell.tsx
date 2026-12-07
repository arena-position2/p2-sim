import type { ReactNode } from 'react'
import { LogoPage } from '@sim/emcn'
import Image from 'next/image'
import { DesktopTitleBarLane } from '@/app/_shell/desktop-title-bar'
import arenaLogo from '@/app/(interfaces)/chat/components/message/components/ArenaLogo.svg'

/**
 * Logo-only page frame shared by status pages and public interfaces. The Arena
 * mark has no dark/light variants, so the header always renders that one asset.
 * Interfaces default to light tokens; status pages inherit the active theme.
 * The home link uses document navigation across the separately served website.
 *
 * Children decide their own layout: pass `center` for a single centered column
 * (404 message, simple gates); omit it for full-width content (the live chat
 * overlay, which covers this frame entirely). An optional `footer`
 * slot renders pinned at the bottom.
 */
interface LogoShellProps {
  children: ReactNode
  /** Center content in the viewport (for short messages / forms). Default: full-width. */
  center?: boolean
  /** Optional footer rendered after the content (e.g. a support footer). */
  footer?: ReactNode
  /** Status pages follow the active theme; public interfaces retain their light appearance. */
  theme?: 'light' | 'inherit'
}

export function LogoShell({ children, center = false, footer, theme = 'light' }: LogoShellProps) {
  return (
    <LogoPage
      className='desktop-title-bar-page'
      titleBar={<DesktopTitleBarLane />}
      center={center}
      theme={theme}
      footer={footer}
      logo={
        <a href='/' aria-label='Arena home' className='flex h-[30px] items-center'>
          <Image src={arenaLogo} alt='Arena' width={30} height={30} priority />
        </a>
      }
    >
      {children}
    </LogoPage>
  )
}
