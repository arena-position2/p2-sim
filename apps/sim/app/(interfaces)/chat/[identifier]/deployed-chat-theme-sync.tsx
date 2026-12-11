'use client'

import { ArenaThemeSync } from '@/app/workspace/[workspaceId]/providers/arena-theme-sync'
import { usePersistArenaQueryTheme } from '@/hooks/use-persist-arena-query-theme'

/**
 * Deployed chat does not inherit the workspace layout. Persist Arena `?theme=`
 * and subscribe to live Arena theme PATCH/SSE the same way the workspace does.
 */
export function DeployedChatThemeSync() {
  usePersistArenaQueryTheme()
  return <ArenaThemeSync />
}
