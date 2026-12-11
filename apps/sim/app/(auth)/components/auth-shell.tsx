import { type ReactNode, Suspense } from 'react'
import { AuthRoot, AuthShellView } from '@sim/auth-ui'
import { DesktopTitleBarController } from '@/app/_shell/desktop-title-bar'
import { AuthNavigation } from '@/app/(auth)/components/auth-navigation'
import { SupportFooter } from '@/app/(auth)/components/support-footer'
import { getBrandConfig } from '@/ee/whitelabeling'

interface AuthShellProps {
  children: ReactNode
  footer?: ReactNode
  registrationDisabled?: boolean
}

/**
 * Application adapter for identity and native chrome; visual rules belong to Auth.
 *
 * Arena seam (re-apply on auth-shell / auth-ui sync): pass Arena (or whitelabel)
 * mark into {@link AuthShellView} so login, signup, and `/invite` show Arena —
 * not the package default Sim AuthWordmark. Prefer the square `logoUrl` for the
 * 40px auth header box; invite layout reuses this shell.
 */
export function AuthShell({ children, footer, registrationDisabled = false }: AuthShellProps) {
  const brand = getBrandConfig()
  // Square mark fits the auth-ui `.wordmark` 40px box better than the wide dashboard wordmark.
  const markSrc = brand.logoUrl || brand.faviconUrl || brand.wordmarkUrl || brand.logoUrlBlacktext

  return (
    <AuthRoot>
      <AuthShellView
        homeHref='/'
        // Arena: match LogoShell / auth-shell.test — keep on sync.
        homeAriaLabel='Arena home'
        wordmark={
          markSrc ? <img src={markSrc} alt={brand.name} width={40} height={24} /> : undefined
        }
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
