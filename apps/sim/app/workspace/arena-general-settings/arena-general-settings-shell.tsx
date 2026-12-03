'use client'

import type { ReactNode } from 'react'
import { SettingsHeaderProvider, SettingsHeaderShell } from '@/components/settings/settings-header'
import { SettingsSectionProvider } from '@/components/settings/settings-panel'
import { useSettingsBrowserNavigation } from '@/components/settings/use-settings-browser-navigation'
import { ArenaThemeSync } from '@/app/workspace/[workspaceId]/providers/arena-theme-sync'
import { usePersistArenaQueryTheme } from '@/hooks/use-persist-arena-query-theme'

interface ArenaGeneralSettingsShellProps {
  children: ReactNode
}

/**
 * Account-plane chrome for Arena General settings. Same header + panel shell as
 * workspace settings, without a workspace id in the route.
 *
 * This page is a sibling of `[workspaceId]`, so it does not inherit that
 * layout's theme listener. The iframe must subscribe itself or an Arena theme
 * PATCH never updates the embedded document.
 */
export function ArenaGeneralSettingsShell({ children }: ArenaGeneralSettingsShellProps) {
  useSettingsBrowserNavigation()
  usePersistArenaQueryTheme()

  return (
    <div className='flex h-screen w-full overflow-hidden bg-[var(--bg)]'>
      <ArenaThemeSync />
      <SettingsHeaderProvider>
        <SettingsHeaderShell>
          <SettingsSectionProvider section='general' meta={{ label: '', description: '' }}>
            {children}
          </SettingsSectionProvider>
        </SettingsHeaderShell>
      </SettingsHeaderProvider>
    </div>
  )
}
