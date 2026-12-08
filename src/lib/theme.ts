export type Theme = 'dark' | 'light'
const KEY = 'theme'

export function getTheme(): Theme {
  return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  localStorage.setItem(KEY, theme)
  document.documentElement.classList.toggle('light', theme === 'light')
  document.documentElement.classList.toggle('dark', theme === 'dark')
  const color = theme === 'light' ? '#f6f7fb' : '#0b0f17'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}
