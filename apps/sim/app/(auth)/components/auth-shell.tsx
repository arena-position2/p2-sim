import { type ReactNode, Suspense } from 'react'
import { AuthRoot, AuthShellView } from '@sim/auth-ui'
import Image from 'next/image'
import { DesktopTitleBarController } from '@/app/_shell/desktop-title-bar'
import { AuthNavigation } from '@/app/(auth)/components/auth-navigation'
import { SupportFooter } from '@/app/(auth)/components/support-footer'
import arenaLogo from '@/app/(interfaces)/chat/components/message/components/ArenaLogo.svg'
import { getBrandConfig } from '@/ee/whitelabeling'

interface AuthShellProps {
  children: ReactNode
  footer?: ReactNode
  registrationDisabled?: boolean
}

/**
 * Application adapter for identity and native chrome; all visual rules belong to Auth.
 *
 * Arena branding (re-apply on auth-shell sync — invite + login share this shell):
 * passes Arena wordmark + `homeAriaLabel`. Upstream AuthShellView defaults
 * (restore if Arena branding is dropped):
 *   <AuthShellView homeHref='/' navigation={…} footer={…} titlebar={…}>
 *   — wordmark defaults to package AuthWordmark (Sim); aria-label defaults to Home.
 */
export function AuthShell({ children, footer, registrationDisabled = false }: AuthShellProps) {
  const brand = getBrandConfig()
  const brandName = brand.isWhitelabeled ? brand.name : 'Arena'

  return (
    <AuthRoot>
      <AuthShellView
        homeHref='/'
        homeAriaLabel={`${brandName} home`}
        wordmark={<Image src={arenaLogo} alt={brandName} width={40} height={24} priority />}
        navigation={
          <Suspense>
            <AuthNavigation registrationDisabled={registrationDisabled} />
          </Suspense>
        }
        footer={footer ?? <SupportFooter />}
        titlebar={
          <>
            <DesktopTitleBarController />
            <div data-auth-titlebar='' aria-hidden='true' />
          </>
        }
      >
        {children}
      </AuthShellView>
    </AuthRoot>
  )
}
