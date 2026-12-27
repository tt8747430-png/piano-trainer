import { KeyLetters, NoteSpelling } from '@piano/ui/lib'
import { OctaveShift } from '@piano/ui/music'
import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { noteSpeller, octaveShift } from '@piano/music'

export function NoteNames({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const { middleC, noteNaming } = useSettings(selectKeyboard)
  const [spell, letters] = useMemo(() => {
    const syllables = {
      C: t('note.syllables.C'),
      D: t('note.syllables.D'),
      E: t('note.syllables.E'),
      F: t('note.syllables.F'),
      G: t('note.syllables.G'),
      A: t('note.syllables.A'),
      B: t('note.syllables.B'),
    }
    return [
      noteSpeller(noteNaming, syllables),
      noteSpeller(noteNaming === 'syllables' ? 'letters' : noteNaming, syllables),
    ]
  }, [noteNaming, t])
  return (
    <OctaveShift value={octaveShift(middleC)}>
      <NoteSpelling value={spell}>
        <KeyLetters value={letters}>{children}</KeyLetters>
      </NoteSpelling>
    </OctaveShift>
  )
}
