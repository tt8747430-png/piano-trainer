import { useCallback } from 'react'
import { voicingName, type Voicing, type VoicingForm } from '@/shared/lib/music'
import { useLocale } from './use-locale'

export function useVoicingName(): (voicing: Voicing, form?: VoicingForm) => string {
  const locale = useLocale()
  return useCallback((voicing, form) => voicingName(voicing, locale, form), [locale])
}
