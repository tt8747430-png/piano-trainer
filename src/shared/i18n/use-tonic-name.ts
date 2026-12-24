import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { SpelledNote } from '@/shared/lib/music'
import { useNoteSpelling } from './note-spelling'
import { useLocale } from './use-locale'

export function useTonicName(): (tonic: SpelledNote) => string {
  const { t } = useTranslation(['music', 'common'])
  const spell = useNoteSpelling()
  const saysSyllables = useLocale() === 'ru'
  return useCallback(
    (tonic) => {
      if (!saysSyllables) return spell(tonic)
      const letter = t(`common:note.syllables.${tonic.letter}`)
      if (tonic.accidental < 0) return t('music:key.tonicFlat', { letter })
      if (tonic.accidental > 0) return t('music:key.tonicSharp', { letter })
      return letter
    },
    [t, spell, saysSyllables],
  )
}
