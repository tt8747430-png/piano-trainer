import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { type Key, printedNote } from '@/shared/lib/music'

export function useKeyName(): (key: Key) => string {
  const { t } = useTranslation('music')
  return useCallback(
    (key) =>
      key.open
        ? t('key.open')
        : t(key.minor ? 'key.minor' : 'key.major', { tonic: printedNote(key.tonic) }),
    [t],
  )
}
