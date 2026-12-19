import { useLocation, useNavigate, useRouter } from '@tanstack/react-router'
import { useRef } from 'react'

export type SettingsWindowPage = 'settings' | 'publish' | 'export' | 'playlist' | 'newPlaylist'

export const OPEN_SETTINGS = { settingsPage: 'settings' } as const

export const OPEN_PUBLISH = { settingsPage: 'publish' } as const

declare module '@tanstack/history' {
  interface HistoryState {
    settingsPage?: SettingsWindowPage
  }
}

export interface SettingsWindowOpen {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

export interface SettingsWindowState extends SettingsWindowOpen {
  readonly page: SettingsWindowPage
  readonly onPage: (page: SettingsWindowPage) => void
}

export function useSettingsWindow(): SettingsWindowState & {
  readonly openAt: (page: SettingsWindowPage) => void
} {
  const shown = useLocation({ select: (location) => location.state.settingsPage ?? null })
  const navigate = useNavigate()
  const { history } = useRouter()
  const under = useRef<number | null>(null)
  const at = () => history.location.state.__TSR_index
  const show = (page: SettingsWindowPage | undefined, replace = false) =>
    void navigate({
      to: '.',
      search: true,
      replace,
      state: (entry) => ({ ...entry, settingsPage: page }),
    })
  const trail = useRef<SettingsWindowPage[]>([])
  const openAt = (page: SettingsWindowPage) => {
    if (shown === null) {
      under.current = at()
      trail.current = []
    }
    trail.current.push(page)
    show(page)
  }
  const onPage = (page: SettingsWindowPage) => {
    if (under.current === null) return show(page, true)
    trail.current = trail.current.slice(0, at() - under.current)
    const behind = trail.current.lastIndexOf(page)
    if (behind >= 0 && behind < trail.current.length - 1) {
      history.go(behind - (trail.current.length - 1))
      trail.current = trail.current.slice(0, behind + 1)
      return
    }
    trail.current.push(page)
    show(page)
  }
  const onOpenChange = (open: boolean) => {
    if (open) return shown === null ? openAt('settings') : undefined
    const steps = under.current === null ? 0 : at() - under.current
    under.current = null
    if (steps > 0) history.go(-steps)
    else show(undefined, true)
  }
  return { open: shown !== null, onOpenChange, page: shown ?? 'settings', onPage, openAt }
}
