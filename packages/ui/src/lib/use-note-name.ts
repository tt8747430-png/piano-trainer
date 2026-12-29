import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { SpelledNote } from '@piano/music'
import { useNoteSpelling } from './note-spelling'
import { useLocale } from './use-locale'

export function useNoteName(): (note: SpelledNote) => string {
  const { t } = useTranslation(['music', 'common'])
  const spell = useNoteSpelling()
  const saysSyllables = useLocale() === 'ru'
  return useCallback(
    (note) => {
      if (!saysSyllables) return spell(note)
      const letter = t(`common:note.syllables.${note.letter}`)
      if (note.accidental < -1) return t('music:key.tonicDoubleFlat', { letter })
      if (note.accidental > 1) return t('music:key.tonicDoubleSharp', { letter })
      if (note.accidental < 0) return t('music:key.tonicFlat', { letter })
      if (note.accidental > 0) return t('music:key.tonicSharp', { letter })
      return letter
    },
    [t, spell, saysSyllables],
  )
}
