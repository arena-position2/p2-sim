/** @vitest-environment node */
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { AuthShell } from '@/app/(auth)/components/auth-shell'

vi.mock('next/link', () => ({
  default: ({ children }: { children: ReactNode }) => (
    <a href='/' data-client-navigation>
      {children}
    </a>
  ),
}))
vi.mock('@/app/_shell/desktop-title-bar', () => ({ DesktopTitleBarController: () => null }))
vi.mock('@/ee/whitelabeling', () => ({
  getBrandConfig: () => ({
    name: 'Arena',
    isWhitelabeled: false,
    logoUrl: undefined,
    logoUrlBlacktext: undefined,
    wordmarkUrl: undefined,
  }),
}))
vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}))

it('returns home through a document link so route-specific theme defaults reinitialize', () => {
  const html = renderToStaticMarkup(<AuthShell>Sign in</AuthShell>)
  expect(html).toContain('href="/" aria-label="Arena home"')
  expect(html).not.toContain('data-client-navigation')
})
