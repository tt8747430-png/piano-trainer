import { useCallback } from 'react'
import { qualityName, type ChordQuality } from '@piano/music'
import { useLocale } from '@piano/ui/lib'

export function useQualityName(): (quality: ChordQuality) => string {
  const locale = useLocale()
  return useCallback((quality) => qualityName(quality, locale), [locale])
}
