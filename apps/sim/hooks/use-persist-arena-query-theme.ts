'use client'

import { useEffect, useRef } from 'react'
import { useSession } from '@/lib/auth/auth-client'
import { readArenaThemeQuery, syncThemeToNextThemes } from '@/lib/core/utils/theme'
import { useGeneralSettings, useUpdateGeneralSetting } from '@/hooks/queries/general-settings'

/**
 * Applies Arena `?theme=` into `settings.theme` so a later visit without the
 * query (bookmark, same-origin navigation) still matches Arena.
 */
export function usePersistArenaQueryTheme() {
  const queryTheme = readArenaThemeQuery()
  const { data: session } = useSession()
  const { data: settings } = useGeneralSettings()
  const updateSetting = useUpdateGeneralSetting()
  const started = useRef(false)

  useEffect(() => {
    if (!queryTheme) return
    syncThemeToNextThemes(queryTheme)
  }, [queryTheme])

  useEffect(() => {
    if (!queryTheme || !session?.user || !settings || started.current) return
    if (settings.theme === queryTheme) {
      started.current = true
      return
    }
    started.current = true
    void updateSetting.mutateAsync({ key: 'theme', value: queryTheme }).catch(() => {
      started.current = false
    })
  }, [queryTheme, session?.user, settings, updateSetting])
}
