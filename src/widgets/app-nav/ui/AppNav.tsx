import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LAPTOP, setFocusMode, useFocusMode, useMediaQuery, useShortcuts } from '@piano/ui/lib'
import { OPEN_PLAINLY, useSearchPalette } from '@/shared/lib'
import { PLACES, PROFILE, SEARCH_KEY, SETTINGS, SIDEBAR_KEY } from './places'
import { Sidebar } from './Sidebar'
import type { SidebarState } from '../model/use-sidebar'
import { TabBar } from './TabBar'

export function AppNav({
  sidebar: { folded, onFold },
  keep = false,
}: {
  sidebar: SidebarState
  keep?: boolean
}) {
  const { t } = useTranslation('common')
  const focus = useFocusMode()
  const laptop = useMediaQuery(LAPTOP)
  const navigate = useNavigate()
  const palette = useSearchPalette()
  useShortcuts(
    t('shortcuts.app'),
    [
      ...[...PLACES, PROFILE, SETTINGS].map(({ to, search, label, key }) => ({
        label: t(label),
        combo: key,
        run: () => void navigate({ to, search, state: OPEN_PLAINLY }),
      })),
      { label: t('nav.search'), combo: SEARCH_KEY, run: () => palette.open() },
      {
        label: t('shortcuts.sidebar'),
        combo: SIDEBAR_KEY,
        run: () => (focus ? setFocusMode(false) : onFold(!folded)),
      },
      ...(focus
        ? [{ label: t('nav.exitFocus'), combo: { key: 'Escape' }, run: () => setFocusMode(false) }]
        : []),
    ],
    { scope: 'app' },
  )
  if (!laptop) return <TabBar keep={keep} />
  return focus ? null : <Sidebar folded={folded} onFold={onFold} />
}
