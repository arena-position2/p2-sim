/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  parseThemeSetting,
  readArenaThemeQuery,
  syncThemeToNextThemes,
} from '@/lib/core/utils/theme'

describe('parseThemeSetting', () => {
  it('accepts light, dark, and system and rejects other values', () => {
    expect(parseThemeSetting('dark')).toBe('dark')
    expect(parseThemeSetting('light')).toBe('light')
    expect(parseThemeSetting('system')).toBe('system')
    expect(parseThemeSetting('DARK')).toBeNull()
    expect(parseThemeSetting(null)).toBeNull()
  })
})

describe('readArenaThemeQuery', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('reads theme from the current URL', () => {
    window.history.replaceState({}, '', '/chat/agent?theme=dark')
    expect(readArenaThemeQuery()).toBe('dark')
  })
})

describe('syncThemeToNextThemes', () => {
  afterEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('light', 'dark')
  })

  it('leaves document classes to the active theme provider', () => {
    localStorage.setItem('sim-theme', 'dark')
    document.documentElement.classList.add('light')
    const dispatchEvent = vi.spyOn(window, 'dispatchEvent')

    syncThemeToNextThemes('dark')

    expect(dispatchEvent).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('light')).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})
