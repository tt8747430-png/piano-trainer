import { useTranslation } from 'react-i18next'
import { givenNotes, useDegreeName, type Question } from '@/features/trainer'
import { pitchClass, type Midi } from '@piano/music'
import { cn, useNoteSpelling } from '@piano/ui/lib'

const DEGREES = [1, 2, 3, 4, 5, 6, 7] as const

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
  const degreeName = useDegreeName()
  return (
    <ol aria-label={t('quiz:degrees')} className="grid grid-cols-7 gap-1 sm:gap-2">
      {DEGREES.map((degree, i) => {
        const tone = question.notes[i]
        if (!tone) return null
        const key = played[i]
        const wrong = key !== undefined && pitchClass(key) !== tone.pitchClass
        const shown = key !== undefined || answered
        const [note = tone.note] = wrong ? givenNotes(question, [key]) : []
        return (
          <li
            key={degree}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center rounded-control border border-input',
              wrong ? 'border-destructive text-destructive' : shown ? 'bg-muted' : undefined,
            )}
          >
            <span className="text-xs text-muted-foreground tabular-nums">
              {degreeName(String(degree))}
            </span>
            <span className="text-base font-semibold small-phone:text-sm sm:text-lg">
              {shown ? spell(note) : ' '}
            </span>
            {wrong ? <span className="sr-only">{t('common:keyState.wrong')}</span> : null}
          </li>
        )
      })}
    </ol>
  )
}
