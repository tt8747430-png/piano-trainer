import { redirect, type ParsedLocation } from '@tanstack/react-router'
import { LAPTOP } from '@piano/ui/lib'
import { settingsPageAt } from '@/widgets/settings-screen'

declare module '@tanstack/history' {
  interface HistoryState {
    settings?: string
    settingsOver?: number
  }
}

interface Background {
  readonly href: string
  readonly index?: number | undefined
}

let background: Background = { href: '/' }

export function rememberBackground(behind: Background): void {
  background = behind
}

export function backgroundBehind(): Background {
  return background
}

export const overBackground = (path: string) => ({
  href: background.href,
  replace: true,
  state: {
    settings: path,
    ...(background.index !== undefined && { settingsOver: background.index }),
  },
})

export const opensAsDialog = {
  beforeLoad: ({ location }: { location: ParsedLocation }) => {
    if (typeof window === 'undefined' || !window.matchMedia(LAPTOP).matches) return
    const path = settingsPageAt(location.pathname)
    throw redirect(overBackground(path))
  },
}
