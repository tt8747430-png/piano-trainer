import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { Key } from '@/shared/lib/music'
import { useTonicName } from './use-tonic-name'

export function useKeyName(): (key: Key) => string {
  const { t } = useTranslation('music')
  const nameTonic = useTonicName()
  return useCallback(
    (key) =>
      key.open
        ? t('key.open')
        : t(key.minor ? 'key.minor' : 'key.major', { tonic: nameTonic(key.tonic) }),
    [t, nameTonic],
  )
}
