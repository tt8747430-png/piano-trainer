import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { Key } from '@/shared/lib/music'
import { useNoteSpelling } from './note-spelling'

export function useKeyName(): (key: Key) => string {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  return useCallback(
    (key) =>
      key.open
        ? t('key.open')
        : t(key.minor ? 'key.minor' : 'key.major', { tonic: spell(key.tonic) }),
    [t, spell],
  )
}
