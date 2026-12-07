import { inter } from '@/app/_styles/fonts/inter/inter'
import '@/app/(interfaces)/chat/arena-tokens.css'
import { DeployedChatThemeSync } from '@/app/(interfaces)/chat/[identifier]/deployed-chat-theme-sync'
import { ARENA_QUERY_THEME_BOOT_SCRIPT } from '@/lib/core/utils/theme'

export default function DeployedChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`deployed-chat deployed-chat-root ${inter.variable}`}>
      <script dangerouslySetInnerHTML={{ __html: ARENA_QUERY_THEME_BOOT_SCRIPT }} />
      <DeployedChatThemeSync />
      {children}
    </div>
  )
}
