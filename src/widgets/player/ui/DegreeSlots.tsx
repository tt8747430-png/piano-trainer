import { useTranslation } from 'react-i18next'
import type { Question } from '@/features/trainer'
import { useNoteSpelling } from '@/shared/i18n'
import { pitchClass, ROMAN_NUMERALS, type Midi } from '@/shared/lib/music'
import { cn } from '@piano/ui/lib'

export function DegreeSlots({
  question,
  played,
  answered,
}: {
  question: Extract<Question, { mode: 'key-degrees' }>
  played: readonly Midi[]
  answered: boolean
}) {
  const { t } = useTranslation(['quiz', 'common'])
  const spell = useNoteSpelling()
  return (
    <ol aria-label={t('quiz:degrees')} className="grid grid-cols-7 gap-2">
      {question.notes.map((tone, i) => {
        const key = played[i]
        const wrong = key !== undefined && pitchClass(key) !== tone.pitchClass
        const shown = key !== undefined || answered
        return (
          <li
            key={ROMAN_NUMERALS[i]}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center rounded-control border border-input',
              wrong ? 'border-destructive text-destructive' : shown ? 'bg-muted' : undefined,
            )}
          >
            <span className="text-xs text-muted-foreground">{ROMAN_NUMERALS[i]}</span>
            <span className="font-display text-lg font-semibold">
              {shown ? spell(tone.note) : ' '}
            </span>
            {wrong ? <span className="sr-only">{t('common:keyState.wrong')}</span> : null}
          </li>
        )
      })}
    </ol>
  )
}
