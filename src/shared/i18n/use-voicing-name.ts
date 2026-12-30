import { useCallback } from 'react'
import { voicingName, type Voicing, type VoicingForm } from '@piano/music'
import { shortWordsJoined, useLocale } from '@piano/ui/lib'

export function useVoicingName(): (voicing: Voicing, form?: VoicingForm) => string {
  const locale = useLocale()
  return useCallback(
    (voicing, form) => shortWordsJoined(voicingName(voicing, locale, form)),
    [locale],
  )
}
