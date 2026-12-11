import { useCallback, useEffect, useState } from 'react'
import type { ThemeName } from '../styles/theme.ts'

export const THEME_STORAGE_KEY = 'theme'

function readStoredTheme(): ThemeName {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'dark' || value === 'light' ? value : 'light'
  } catch {
    return 'light'
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(readStoredTheme)

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Storage is unavailable (e.g. private mode): the choice is kept only in memory.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggleTheme }
}
