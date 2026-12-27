import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { handOnFocus, screenTitle } from './hand-on-focus'

export function useSelectMode(on: boolean, leave: () => void): void {
  const { t } = useTranslation('common')
  const was = useRef(on)
  useEffect(() => {
    if (was.current === on) return
    was.current = on
    handOnFocus(screenTitle)
  }, [on])
  useShortcuts(
    t('shortcuts.screen'),
    [{ label: t('shortcuts.leaveSelect'), combo: { key: 'Escape' }, run: leave }],
    { enabled: on },
  )
}
