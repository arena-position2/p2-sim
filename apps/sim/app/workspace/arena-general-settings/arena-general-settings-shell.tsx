'use client'

import type { ReactNode } from 'react'
import { SettingsHeaderProvider, SettingsHeaderShell } from '@/components/settings/settings-header'
import { SettingsSectionProvider } from '@/components/settings/settings-panel'
import { useSettingsBrowserNavigation } from '@/components/settings/use-settings-browser-navigation'
import { ArenaThemeSync } from '@/app/workspace/[workspaceId]/providers/arena-theme-sync'
import { usePersistArenaQueryTheme } from '@/hooks/use-persist-arena-query-theme'

interface ArenaGeneralSettingsMeta {
  label: string
  description: string
  docsLink?: string
}

interface ArenaGeneralSettingsShellProps {
  children: ReactNode
  meta: ArenaGeneralSettingsMeta
}

/**
 * Account-plane chrome for Arena General settings. Same header + panel shell as
 * workspace settings, without a workspace id in the route.
 *
 * This page is a sibling of `[workspaceId]`, so it does not inherit that
 * layout's theme listener. The iframe must subscribe itself or an Arena theme
 * PATCH never updates the embedded document.
 */
export function ArenaGeneralSettingsShell({ children, meta }: ArenaGeneralSettingsShellProps) {
  useSettingsBrowserNavigation()
  usePersistArenaQueryTheme()

  return (
    <div className='flex h-screen w-full flex-col overflow-hidden bg-[var(--bg)]'>
      <ArenaThemeSync />
      <div className='min-h-0 w-full flex-1'>
        <SettingsHeaderProvider>
          <SettingsHeaderShell
            meta={{ title: meta.label, description: meta.description, docsLink: meta.docsLink }}
          >
            <SettingsSectionProvider plane='account' section='general' meta={meta}>
              {children}
            </SettingsSectionProvider>
          </SettingsHeaderShell>
        </SettingsHeaderProvider>
      </div>
    </div>
  )
}
