import type { ShownKeys } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { PlayableProgression, ProgressionPlayRow } from '@/features/playback'
import { printedChord, type Chord, type PassingChords } from '@piano/music'

export function SuggestionCard({
  way,
  from,
  to,
  onShow,
}: {
  way: PassingChords
  from: Chord
  to: Chord
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('practice')
  const [first, second] = way.chords
  return (
    <li>
      <PlayableProgression
        chords={[from, ...way.chords, to].map((chord) => ({ chord }))}
        onShow={onShow}
      >
        <ProgressionPlayRow
          title={t('passingChords.into', {
            chords: way.chords.map(printedChord).join(' '),
            to: printedChord(to),
          })}
          detail={t(`passingChords.kind.${way.kind}.why`, {
            chord: first ? printedChord(first) : '',
            next: second ? printedChord(second) : '',
            to: printedChord(to),
          })}
        />
      </PlayableProgression>
    </li>
  )
}
