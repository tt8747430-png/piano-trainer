import { useNoteSpelling } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { shapeNotes, type Shape } from '@piano/music'

const TONE = {
  root: 'root',
  '3rd': '3',
  '5th': '5',
  '7th': '7',
  '9th': '9',
  '11th': '11',
  '13th': '13',
} as const

export function NoteTiles({ shape }: { shape: Shape }) {
  const { t } = useTranslation('practice')
  const spell = useNoteSpelling()
  const notes = shapeNotes(shape)
  if (notes.length === 0)
    return (
      <p className="flex min-h-14 items-center justify-center rounded-control p-2 text-center text-sm text-muted-foreground ring-[1.5px] ring-border ring-inset">
        {t('voicings.capture.empty')}
      </p>
    )
  return (
    <ul
      aria-label={t('voicings.capture.notes')}
      className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1"
    >
      {notes.map((each) => (
        <li
          key={each.key}
          className="flex min-h-14 flex-col items-center justify-center rounded-control bg-card py-1 ring-1 ring-border"
        >
          <span className="text-xl/tight font-semibold">{spell(each.note)}</span>
          <span className="text-xs text-muted-foreground">
            {t(`chordFinder.tone.${TONE[each.role]}`)}
          </span>
        </li>
      ))}
    </ul>
  )
}
