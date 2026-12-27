import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import type { NoteSpeller, SpelledNote } from '@/shared/lib/music'
import type { AskedNotes, WaitFeedback } from '../model/wait-feedback'

function lineOf(feedback: WaitFeedback, t: TFunction<'player'>, spell: NoteSpeller): string {
  const names = (notes: readonly SpelledNote[]) => notes.map(spell).join(' ')
  const asked = ([first, right]: AskedNotes) =>
    right ? t('eachHand', { left: names(first), right: names(right) }) : names(first)
  switch (feedback.kind) {
    case 'play':
      return t('playThese', { notes: asked(feedback.notes) })
    case 'not':
      return t('notThat', {
        note: spell(feedback.note),
        notes: asked(feedback.notes),
      })
    case 'octave':
      return t(feedback.way === 'lower' ? 'octaveLower' : 'octaveHigher', {
        notes: asked(feedback.notes),
      })
    case 'right':
      return t('right')
    case 'finished':
      return feedback.score === 100
        ? t('finishedClean')
        : t('finishedScore', { score: feedback.score })
  }
}

export function WaitLine({
  feedback,
  className,
}: {
  feedback: WaitFeedback | null
  className?: string
}) {
  const { t } = useTranslation('player')
  const spell = useNoteSpelling()
  return (
    <div
      className={cn('flex items-center', className ?? cn('justify-center', feedback && 'min-h-11'))}
    >
      <p
        aria-live="polite"
        className={cn(
          'text-lg font-semibold text-balance landscape-phone:text-base landscape-phone:leading-tight',
          (feedback?.kind === 'not' || feedback?.kind === 'octave') && 'text-destructive',
        )}
      >
        {feedback ? lineOf(feedback, t, spell) : null}
      </p>
    </div>
  )
}
