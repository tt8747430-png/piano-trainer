import { useCallback } from 'react'
import { qualityName, type ChordQuality } from '@/shared/lib/music'
import { useLocale } from './use-locale'

export function useQualityName(): (quality: ChordQuality) => string {
  const locale = useLocale()
  return useCallback((quality) => qualityName(quality, locale), [locale])
}
