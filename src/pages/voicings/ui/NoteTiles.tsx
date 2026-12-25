import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { shapeNotes, type Shape } from '@/shared/lib/music'

export function NoteTiles({ shape }: { shape: Shape }) {
  const { t } = useTranslation(['practice', 'common'])
  const spell = useNoteSpelling()
  const notes = shapeNotes(shape)
  if (notes.length === 0)
    return (
      <p className="flex h-14 items-center justify-center rounded-control text-subhead text-muted-foreground ring-[1.5px] ring-border ring-inset">
        {t('voicings.capture.empty')}
      </p>
    )
  return (
    <ul aria-label={t('voicings.capture.notes')} className="grid grid-cols-5 gap-2">
      {notes.map((each) => (
        <li
          key={each.key}
          className="flex h-14 flex-col items-center justify-center rounded-control bg-card ring-1 ring-border"
        >
          <span className="text-xl/tight font-bold">{spell(each.note)}</span>
          <span className="text-xs text-muted-foreground">
            {each.role ? t(`common:role.${each.role}`).toLowerCase() : '·'}
          </span>
        </li>
      ))}
    </ul>
  )
}
