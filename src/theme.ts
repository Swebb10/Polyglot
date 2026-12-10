import { useState } from 'react'

const KEY = 'polyglot.theme'
export type Theme = 'light' | 'sunset' | 'blue' | 'black' | 'cyberpunk' | 'fjord'
export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (
      saved === 'light' ||
      saved === 'sunset' ||
      saved === 'blue' ||
      saved === 'black' ||
      saved === 'cyberpunk' ||
      saved === 'fjord'
    )
      return saved
    if (saved === 'dark') return 'sunset'
    if (saved === 'wine') return 'cyberpunk'
    return 'light'
  } catch {
    return 'light'
  }
}
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme =
    theme === 'light' || theme === 'blue' ? 'light' : 'dark'
}
export function useTheme() {
  const [theme, setTheme] = useState(readTheme)
  const [themeError, setThemeError] = useState('')
  function choose(next: Theme) {
    applyTheme(next)
    setTheme(next)
    try {
      localStorage.setItem(KEY, next)
      setThemeError('')
    } catch {
      setThemeError('El tema cambió, pero no pudo guardarse en este navegador.')
    }
  }
  return { theme, choose, themeError }
}
