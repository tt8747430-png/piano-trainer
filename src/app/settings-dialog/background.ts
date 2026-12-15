import { redirect, type ParsedLocation } from '@tanstack/react-router'
import { LAPTOP } from '@/shared/lib'

declare module '@tanstack/history' {
  interface HistoryState {
    settings?: string
  }
}

let background = '/'

export function rememberBackground(href: string): void {
  background = href
}

export function backgroundHref(): string {
  return background
}

export const opensAsDialog = {
  beforeLoad: ({ location }: { location: ParsedLocation }) => {
    if (typeof window === 'undefined' || !window.matchMedia(LAPTOP).matches) return
    const path = location.pathname === '/settings' ? '/settings/general' : location.pathname
    throw redirect({ href: background, replace: true, state: { settings: path } })
  },
}
