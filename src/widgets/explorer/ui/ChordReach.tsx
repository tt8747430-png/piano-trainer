import { useTranslation } from 'react-i18next'
import { handsReach, printedNote, type PlacedChord } from '@/shared/lib/music'
import { useListFormat } from '@/shared/i18n'

export function ChordReach({ placed }: { placed: PlacedChord }) {
  const { t } = useTranslation('practice')
  const list = useListFormat()
  const reach = handsReach({
    rh: placed.rh.map((key) => key.midi),
    lh: placed.lh.map((key) => key.midi),
  })
  if (reach.fits) return null
  const all = [...placed.lh, ...placed.rh]
  const notes = list(
    reach.move.map((midi) => {
      const key = all.find((each) => each.midi === midi)
      return key ? printedNote(key.tone.note) : ''
    }),
  )
  const to = reach.move.length === 0 ? 'none' : reach.hand === 'rh' ? 'lh' : 'rh'
  return (
    <p data-chord-reach className="px-1 text-subhead text-pretty text-muted-foreground">
      {t(`chords.reach.${reach.why}.${to}`, { notes })}
    </p>
  )
}
