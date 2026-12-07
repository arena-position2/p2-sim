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
 * Runs before the chat bundle hydrates, including the route `loading.tsx` shell.
 * Reads `?theme=` and paints `html` so the loader matches Arena on first paint.
 */
export const ARENA_QUERY_THEME_BOOT_SCRIPT = `(function(){try{var theme=new URLSearchParams(location.search).get('theme');if(theme!=='light'&&theme!=='dark'&&theme!=='system')return;var resolved=theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);root.style.colorScheme=resolved;if(localStorage.getItem('sim-theme')!==theme)localStorage.setItem('sim-theme',theme);}catch(e){}})();`

/** Apply `?theme=` to the document immediately. No-op when the param is absent. */
export function applyArenaQueryTheme(): void {
  const theme = readArenaThemeQuery()
  if (!theme) return
  const resolved =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(resolved)
  root.style.colorScheme = resolved
  syncThemeToNextThemes(theme)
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
