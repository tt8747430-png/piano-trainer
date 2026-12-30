import { useCallback } from 'react'
import { qualityName, type ChordQuality } from '@piano/music'
import { shortWordsJoined, useLocale } from '@piano/ui/lib'

export function useQualityName(): (quality: ChordQuality) => string {
  const locale = useLocale()
  return useCallback((quality) => shortWordsJoined(qualityName(quality, locale)), [locale])
}
