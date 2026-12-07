/**
 * Theme synchronization utilities for managing theme across next-themes and database
 */

export type ThemeSetting = 'light' | 'dark' | 'system'

export function parseThemeSetting(value: string | null | undefined): ThemeSetting | null {
  if (value === 'light' || value === 'dark' || value === 'system') return value
  return null
}

/** Arena (and SSO resume) pass the delivery theme as `?theme=`. */
export function readArenaThemeQuery(): ThemeSetting | null {
  if (typeof window === 'undefined') return null
  return parseThemeSetting(new URLSearchParams(window.location.search).get('theme'))
}

/**
 * Updates the theme by writing the account-synced `sim-theme` key and
 * dispatching a storage event so the document ThemeProvider applies it. User
 * settings load and save go through this path from the database.
 * @param theme - The desired theme ('system', 'light', or 'dark')
 */
export function syncThemeToNextThemes(theme: ThemeSetting) {
  if (typeof window === 'undefined') return

  const oldValue = localStorage.getItem('sim-theme')
  if (oldValue !== theme) {
    localStorage.setItem('sim-theme', theme)

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'sim-theme',
        newValue: theme,
        oldValue,
        storageArea: localStorage,
        url: window.location.href,
      })
    )
  }
}
