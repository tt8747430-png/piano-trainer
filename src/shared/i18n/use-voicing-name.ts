import { useCallback } from 'react'
import { voicingName, type Voicing, type VoicingWords } from '@/shared/lib/music'
import { useLocale } from './use-locale'

export function useVoicingName(): (voicing: Voicing, words?: VoicingWords) => string {
  const locale = useLocale()
  return useCallback((voicing, words) => voicingName(voicing, locale, words), [locale])
}
