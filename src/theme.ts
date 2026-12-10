import { useState } from 'react'

const KEY = 'polyglot.theme'
export type Theme = 'blue' | 'black' | 'wine'
export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'black' || saved === 'wine' || saved === 'blue') return saved
    return saved === 'dark' ? 'black' : 'blue'
  } catch {
    return 'blue'
  }
}
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme === 'blue' ? 'light' : 'dark'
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
