'use client'

import { usePersistArenaQueryTheme } from '@/hooks/use-persist-arena-query-theme'

/**
 * Eagerly warms the settings cache on workspace entry and writes Arena
 * `?theme=` into the account settings replica when present.
 */
export function SettingsLoader() {
  usePersistArenaQueryTheme()
  return null
}
