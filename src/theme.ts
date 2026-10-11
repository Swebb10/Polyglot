import { useState } from 'react'

const KEY = 'polyglot.theme'
type Theme = 'light' | 'dark'
export function readTheme(): Theme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}
export function useTheme() {
  const [theme, setTheme] = useState(readTheme)
  const [themeError, setThemeError] = useState('')
  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light'
    applyTheme(next)
    setTheme(next)
    try {
      localStorage.setItem(KEY, next)
      setThemeError('')
    } catch {
      setThemeError('El tema cambió, pero no pudo guardarse en este navegador.')
    }
  }
  return { theme, toggle, themeError }
}
