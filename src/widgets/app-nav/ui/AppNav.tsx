import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectSidebar, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSidebar } from '@/features/preferences'
import { LAPTOP, useMediaQuery, setFocusMode, useFocusMode } from '@piano/ui/lib'
import { OPEN_PLAINLY, useSearchPalette } from '@/shared/lib'
import { useShortcuts } from '@piano/ui/lib'
import {
  LEARN,
  PRACTICE,
  PROFILE_KEY,
  SEARCH_KEY,
  SETTINGS_KEY,
  SIDEBAR_KEY,
  SONGS,
  EXPLORE_KEY,
  type Place,
} from './places'
import { Sidebar } from './Sidebar'
import { TabBar } from './TabBar'

export function AppNav({ keep = false }: { keep?: boolean }) {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const folded = useSettings(selectSidebar) === 'collapsed'
  const focus = useFocusMode()
  const laptop = useMediaQuery(LAPTOP)
  const navigate = useNavigate()
  const palette = useSearchPalette()
  const fold = (next: boolean) => setSidebar(store, next ? 'collapsed' : 'open')
  const openPlace = ({ to, label, key }: Place) => ({
    label: t(label),
    combo: key,
    run: () => void navigate({ to, state: OPEN_PLAINLY }),
  })
  useShortcuts(
    t('shortcuts.app'),
    [
      ...[LEARN, SONGS].map(openPlace),
      {
        label: t('nav.explore'),
        combo: EXPLORE_KEY,
        run: () =>
          void navigate({ to: '/songs', search: { view: 'explore' }, state: OPEN_PLAINLY }),
      },
      openPlace(PRACTICE),
      {
        label: t('nav.profile'),
        combo: PROFILE_KEY,
        run: () => void navigate({ to: '/profile', state: OPEN_PLAINLY }),
      },
      {
        label: t('nav.settings'),
        combo: SETTINGS_KEY,
        run: () => void navigate({ to: '/settings', state: OPEN_PLAINLY }),
      },
      { label: t('nav.search'), combo: SEARCH_KEY, run: () => palette.open() },
      {
        label: t('shortcuts.sidebar'),
        combo: SIDEBAR_KEY,
        run: () => (focus ? setFocusMode(false) : fold(!folded)),
      },
      ...(focus
        ? [{ label: t('nav.exitFocus'), combo: { key: 'Escape' }, run: () => setFocusMode(false) }]
        : []),
    ],
    { scope: 'app' },
  )
  if (!laptop) return <TabBar keep={keep} />
  return focus ? null : <Sidebar folded={folded} onFold={fold} />
}
