import { useTranslation } from 'react-i18next'
import { useShortcuts } from '../lib/shortcuts/use-shortcuts'
import type { Combo } from '../lib/shortcuts/combo'

const PLAY_KEY: Combo = { key: 'Enter' }

export function usePlayKey(play: () => void, enabled = true): void {
  const { t } = useTranslation('common')
  useShortcuts(
    t('shortcuts.screen'),
    [{ label: t('shortcuts.play'), combo: PLAY_KEY, run: play }],
    { enabled },
  )
}
