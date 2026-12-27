import { useTranslation } from 'react-i18next'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { useFocusKept } from './use-focus-kept'

export function useSelectMode(on: boolean, leave: () => void): void {
  const { t } = useTranslation('common')
  useFocusKept(on)
  useShortcuts(
    t('shortcuts.screen'),
    [{ label: t('shortcuts.leaveSelect'), combo: { key: 'Escape' }, run: leave }],
    { enabled: on },
  )
}
