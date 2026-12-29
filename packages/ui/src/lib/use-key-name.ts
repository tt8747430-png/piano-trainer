import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { scaleNameAfterRoot, type Key } from '@piano/music'
import { useLocale } from './use-locale'
import { useNoteName } from './use-note-name'

export function useKeyName(): (key: Key) => string {
  const { t } = useTranslation('music')
  const locale = useLocale()
  const nameNote = useNoteName()
  return useCallback(
    (key) => {
      if (key.open) return t('key.open')
      const tonic = nameNote(key.tonic)
      return key.mode
        ? t('scaleOn', { root: tonic, scale: scaleNameAfterRoot(key.mode, locale) })
        : t(key.minor ? 'key.minor' : 'key.major', { tonic })
    },
    [t, locale, nameNote],
  )
}
