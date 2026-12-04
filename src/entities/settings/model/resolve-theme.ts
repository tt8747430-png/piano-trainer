import type { Theme } from './types'

type PaintedTheme = 'light' | 'dark'

export function resolveTheme(theme: Theme, prefersDark: boolean): PaintedTheme {
  if (theme !== 'system') return theme
  return prefersDark ? 'dark' : 'light'
}
