/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { ensureArenaScaffoldFiles } from '@/lib/development/arena/scaffold'

const layout = `export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html><body>{children}</body></html>
}
`

describe('ensureArenaScaffoldFiles', () => {
  it('rewrites a missing emailId to access-denied and stores a valid id', () => {
    const files = ensureArenaScaffoldFiles([
      { path: 'app/layout.tsx', content: layout },
      { path: 'app/globals.css', content: '@tailwind base;\n' },
    ])
    const middleware = files.find((file) => file.path === 'middleware.ts')?.content ?? ''
    const constants =
      files.find((file) => file.path === 'lib/arena-email-constants.ts')?.content ?? ''
    const denied = files.find((file) => file.path === 'app/access-denied/page.tsx')?.content ?? ''

    expect(middleware).toContain("deniedUrl.pathname = '/access-denied'")
    expect(middleware).toContain('if (!emailId)')
    expect(middleware).toContain("sameSite: 'none'")
    expect(constants).toContain("export const ARENA_EMAIL_COOKIE_NAME = 'arena_email_id'")
    expect(constants).toContain("export const ARENA_ACCESS_DENIED_MESSAGE = 'Do not have access'")
    expect(denied).toContain('{ARENA_ACCESS_DENIED_MESSAGE}')
  })
})
