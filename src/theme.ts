import { useState } from 'react'

const KEY = 'colima.theme'

// The saved choice wins; otherwise follow the system
function isDark() {
  const saved = localStorage.getItem(KEY)
  return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
}

export function applyTheme(dark = isDark()) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function useTheme() {
  const [dark, setDark] = useState(isDark)
  const toggle = () => {
    localStorage.setItem(KEY, dark ? 'light' : 'dark')
    applyTheme(!dark)
    setDark(!dark)
  }
  return [dark, toggle] as const
}
